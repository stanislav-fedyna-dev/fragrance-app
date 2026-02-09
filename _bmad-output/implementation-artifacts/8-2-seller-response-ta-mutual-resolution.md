# Story 8.2: Seller Response та Mutual Resolution

Status: ready-for-dev

## Story

As a **seller**,
I want to review a buyer's dispute with full evidence, and respond by accepting a refund, proposing a partial refund, or rejecting the claim with my own evidence,
so that disputes can be resolved quickly between parties without admin intervention.

## Acceptance Criteria

1. **Seller Dispute Detail Page** — Route `(seller)/disputes/[disputeId]/page.tsx` displays: order summary (number, date, product, amount), buyer complaint (type badge + description), buyer evidence photos (gallery), and a response form. Only accessible by the seller associated with the dispute.

2. **Accept Full Refund** — Button "Прийняти та повернути кошти" triggers: dispute status → `resolved`, `resolution_type` → `refund_full`, `refund_amount` → order total, Monobank reverse API call for the full order amount, event `dispute.resolved` emitted → buyer email notification. No seller rating penalty applied.

3. **Propose Partial Refund** — Seller enters a partial refund amount (≤ order total, in UAH with kopiykas input) + explanation text. Submit → dispute status `seller_response`, buyer notified via email. Buyer sees two actions: "Прийняти" (triggers refund for proposed amount, dispute resolved) or "Відхилити" (buyer can then escalate to admin).

4. **Reject with Evidence** — Seller writes response text (min 20 chars) + uploads up to 5 photos (same constraints as buyer: ≤5MB, jpeg/png). Submit → `seller_response` text and `seller_evidence` URLs saved, dispute status `seller_response`, buyer notified. Buyer sees: "Прийняти позицію продавця" (dispute closed in seller's favor) or "Ескалювати до адміністрації".

5. **Buyer Response to Seller** — On dispute detail page `(buyer)/orders/[orderId]/dispute/`, when status is `seller_response`: display seller's response + evidence. Show action buttons per scenario: accept refund / accept seller position / reject & escalate.

6. **Escalation by Buyer** — "Ескалювати до адміністрації" button sets dispute status → `escalated`. Event `dispute.escalated` emitted → admin Telegram notification: "⚠️ Спір #{id} ескальовано покупцем". Buyer sees status "Ескальовано — очікуйте рішення адміністрації".

7. **Auto-Escalation on SLA Breach** — BullMQ delayed job `dispute-sla-check` fires at `sla_deadline`. If dispute status is still `open` (seller did not respond within 48h): status → `escalated`, flag `seller_no_response` saved in dispute metadata. Telegram to admin: "⚠️ Спір #{id} ескальовано через відсутність відповіді". Telegram to seller: "⏰ Ваш час на відповідь по спору #{id} минув. Спір ескальовано до адміністрації."

8. **Monobank Reverse Integration** — Full/partial refund calls Monobank reverse API with original `invoiceId` and refund `amount` (kopiykas). On success: update dispute + create refund record. On failure: log error, retry via BullMQ (see Story 8.3 for retry logic).

9. **Email Notifications** — `dispute.resolved` → buyer email with resolution details. `dispute.seller_responded` → buyer email that seller has responded. Templates in Ukrainian.

10. **Seller Response Validation** — Partial refund amount must be > 0 and ≤ order total (kopiykas). Rejection response text min 20 chars. Photos validated same as buyer (jpeg/png, ≤5MB, max 5).

## Tasks / Subtasks

- [ ] **Task 1: Seller Dispute Detail Page** (AC: #1)
  - [ ] Create `src/app/(seller)/disputes/[disputeId]/page.tsx`
  - [ ] Fetch dispute via tRPC `dispute.getForSeller` — verify seller owns dispute
  - [ ] Layout sections:
    - Order summary card: order number, date, product name + image, total amount
    - Buyer complaint section: DisputeTypeBadge + description text
    - Buyer evidence gallery: photo grid with lightbox
    - Response form (see Task 2–4)
    - Dispute timeline (status history)
  - [ ] If dispute status ≠ `open`: show response form as read-only (seller already responded)
  - [ ] Page title: "Спір #{disputeId.slice(0,8)} — Замовлення #{orderNumber}"

- [ ] **Task 2: Accept Full Refund Action** (AC: #2, #8)
  - [ ] In seller dispute page: "Прийняти та повернути кошти" button with confirmation dialog
  - [ ] Confirmation: "Ви впевнені? Буде повернуто {formatUAH(totalAmount)} покупцю."
  - [ ] tRPC mutation `dispute.acceptFullRefund`:
    ```typescript
    acceptFullRefund: protectedProcedure
      .input(z.object({ disputeId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify seller owns dispute
        // 2. Verify dispute status is 'open'
        // 3. Update dispute: status 'resolved', resolution_type 'refund_full',
        //    refund_amount = order.total_amount, resolved_by = seller.id
        // 4. Call Monobank reverse API (full amount)
        // 5. Update order status to 'refunded'
        // 6. Emit 'dispute.resolved' → buyer email
        // 7. No rating penalty — do NOT affect seller rating
      });
    ```

- [ ] **Task 3: Propose Partial Refund Action** (AC: #3, #10)
  - [ ] Partial refund form section in seller dispute page:
    - Amount input: UAH format, converted to kopiykas on submit
    - Max validation: ≤ order total
    - Explanation textarea (min 20 chars)
    - Submit button: "Запропонувати часткове повернення"
  - [ ] tRPC mutation `dispute.proposePartialRefund`:
    ```typescript
    proposePartialRefund: protectedProcedure
      .input(
        z.object({
          disputeId: z.string().uuid(),
          amount: z.number().int().positive(), // kopiykas
          explanation: z.string().min(20).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify seller owns dispute, status is 'open'
        // 2. Verify amount <= order total
        // 3. Update dispute: status 'seller_response',
        //    seller_response = explanation, refund_amount = amount
        // 4. Emit 'dispute.seller_responded' → buyer email
      });
    ```
  - [ ] Zod validation:
    ```typescript
    const partialRefundSchema = z.object({
      amount: z.number().int().positive("Сума має бути більше 0"),
      explanation: z.string().min(20, "Мінімум 20 символів").max(2000),
    });
    ```

- [ ] **Task 4: Reject with Evidence Action** (AC: #4, #10)
  - [ ] Rejection form section:
    - Response textarea (min 20 chars, max 2000)
    - Photo upload zone (reuse from Story 8.1, up to 5, ≤5MB, jpeg/png)
    - Submit button: "Відхилити спір"
  - [ ] tRPC mutation `dispute.rejectWithEvidence`:
    ```typescript
    rejectWithEvidence: protectedProcedure
      .input(
        z.object({
          disputeId: z.string().uuid(),
          response: z.string().min(20).max(2000),
          evidenceUrls: z.array(z.string().url()).max(5),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify seller owns dispute, status is 'open'
        // 2. Update dispute: status 'seller_response',
        //    seller_response = response, seller_evidence = evidenceUrls
        // 3. Emit 'dispute.seller_responded' → buyer email
      });
    ```
  - [ ] Reuse presigned URL endpoint from Story 8.1 (`dispute.getUploadUrls`), with seller auth check

- [ ] **Task 5: Buyer Response Actions** (AC: #5, #6)
  - [ ] Modify `src/app/(buyer)/orders/[orderId]/dispute/page.tsx`
  - [ ] When status is `seller_response`, display:
    - Seller response text
    - Seller evidence photos (if any)
    - Proposed refund amount (if partial refund)
  - [ ] Action buttons per response type:
    - **Partial refund proposed:**
      - "Прийняти повернення {formatUAH(amount)}" → `dispute.acceptPartialRefund` → Monobank reverse → resolved
      - "Відхилити та ескалювати" → `dispute.escalate`
    - **Rejection with evidence:**
      - "Прийняти позицію продавця" → `dispute.acceptSellerPosition` → dispute closed (closed_seller)
      - "Ескалювати до адміністрації" → `dispute.escalate`
  - [ ] After escalation: show status text "Ескальовано — очікуйте рішення адміністрації"

- [ ] **Task 6: Buyer Response tRPC Mutations** (AC: #5, #6, #8)
  - [ ] `dispute.acceptPartialRefund`:
    ```typescript
    acceptPartialRefund: protectedProcedure
      .input(z.object({ disputeId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify buyer owns dispute, status is 'seller_response'
        // 2. Verify refund_amount is set
        // 3. Call Monobank reverse for refund_amount
        // 4. Update dispute: status 'resolved', resolution_type 'refund_partial'
        // 5. Emit 'dispute.resolved' → both parties notified
      });
    ```
  - [ ] `dispute.acceptSellerPosition`:
    ```typescript
    acceptSellerPosition: protectedProcedure
      .input(z.object({ disputeId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify buyer owns dispute, status is 'seller_response'
        // 2. Update dispute: status 'closed', resolution_type 'closed_seller'
        // 3. Update order status back to previous (completed)
        // 4. Emit 'dispute.closed' → seller notified
      });
    ```
  - [ ] `dispute.escalate`:
    ```typescript
    escalate: protectedProcedure
      .input(z.object({ disputeId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify buyer owns dispute, status is 'seller_response'
        // 2. Update dispute: status 'escalated'
        // 3. Emit 'dispute.escalated' → admin Telegram
      });
    ```

- [ ] **Task 7: Auto-Escalation BullMQ Job** (AC: #7)
  - [ ] Schedule delayed job `dispute-sla-check` when dispute is created (delay = 48h)
  - [ ] In dispute creation (Story 8.1 `dispute.create`): add BullMQ job
    ```typescript
    await disputeQueue.add(
      "dispute-sla-check",
      { disputeId },
      {
        delay: 48 * 60 * 60 * 1000, // 48 hours
        jobId: `sla-${disputeId}`, // prevent duplicates
      }
    );
    ```
  - [ ] Worker `src/server/jobs/dispute.worker.ts`:
    ```typescript
    const disputeWorker = new Worker(
      "dispute",
      async (job) => {
        if (job.name === "dispute-sla-check") {
          const dispute = await db.query.disputes.findFirst({
            where: eq(disputes.id, job.data.disputeId),
          });
          if (!dispute || dispute.status !== "open") return; // already handled
          // Auto-escalate
          await db
            .update(disputes)
            .set({ status: "escalated", updatedAt: new Date() })
            .where(eq(disputes.id, dispute.id));
          // Store seller_no_response flag
          // Send Telegram to admin
          // Send Telegram to seller
        }
      },
      { connection: redis }
    );
    ```
  - [ ] Remove SLA job if seller responds before deadline:
    ```typescript
    await disputeQueue.remove(`sla-${disputeId}`);
    ```

- [ ] **Task 8: Monobank Reverse API Integration** (AC: #8)
  - [ ] Create `src/server/services/monobank-refund.ts`
  - [ ] Function `processRefund(invoiceId: string, amount: number)`:
    ```typescript
    export async function processMonobankRefund(
      invoiceId: string,
      amount: number // kopiykas
    ): Promise<{ success: boolean; error?: string }> {
      const response = await fetch(
        "https://api.monobank.ua/api/merchant/invoice/cancel",
        {
          method: "POST",
          headers: {
            "X-Token": env.MONOBANK_TOKEN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            invoiceId,
            extRef: crypto.randomUUID(),
            amount, // partial refund amount in kopiykas
          }),
        }
      );
      if (!response.ok) {
        const error = await response.text();
        return { success: false, error };
      }
      return { success: true };
    }
    ```
  - [ ] On refund failure: throw TRPCError, let calling code handle retry (Story 8.3)
  - [ ] For full refund: omit `amount` field (Monobank cancels full invoice)

- [ ] **Task 9: Email Notification Templates** (AC: #9)
  - [ ] `dispute.resolved` email to buyer:
    - Subject: "Спір по замовленню #{orderNumber} вирішено"
    - Body: resolution type, refund amount (if applicable), "Кошти будуть повернуті протягом 1-3 робочих днів"
  - [ ] `dispute.seller_responded` email to buyer:
    - Subject: "Продавець відповів на ваш спір"
    - Body: summary of response, CTA to view dispute detail
  - [ ] Use existing email sending infrastructure (from registration/order stories)

- [ ] **Task 10: DisputeTypeBadge & DisputeStatusBadge Components** (AC: #1)
  - [ ] Create `src/components/dispute/DisputeTypeBadge.tsx`
    - Props: `{ type: DisputeType }`
    - Colors: counterfeit → red, damaged → orange, wrong_item → yellow, not_as_described → blue
    - Labels from `disputeTypeLabels`
  - [ ] Create `src/components/dispute/DisputeStatusBadge.tsx`
    - Props: `{ status: DisputeStatus }`
    - Colors: open → amber, seller_response → blue, escalated → red, resolved → green, closed → muted
    - Labels from `disputeStatusLabels`

- [ ] **Task 11: Seller Disputes List Page** (AC: #1)
  - [ ] Create `src/app/(seller)/disputes/page.tsx`
  - [ ] Page title: "Спори"
  - [ ] tRPC query `dispute.getSellerDisputes` — all disputes for seller, sorted by createdAt desc
  - [ ] Table/list: order number, dispute type badge, status badge, SLA remaining, created date
  - [ ] Click → navigate to `(seller)/disputes/[disputeId]/`
  - [ ] Empty state: "У вас немає спорів" with checkmark illustration

- [ ] **Task 12: Verification** (AC: all)
  - [ ] Seller can view dispute with buyer evidence
  - [ ] Accept full refund: Monobank reverse called, dispute resolved, buyer notified
  - [ ] Propose partial refund: amount validated, buyer sees accept/reject
  - [ ] Reject with evidence: response + photos saved, buyer sees accept/escalate
  - [ ] Buyer can accept partial refund → Monobank reverse → resolved
  - [ ] Buyer can accept seller position → dispute closed
  - [ ] Buyer can escalate → status escalated, admin Telegram sent
  - [ ] Auto-escalation fires after 48h SLA breach with `seller_no_response` flag
  - [ ] SLA job removed when seller responds in time
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Response Form UX

The seller dispute page should present three clear action paths. Use shadcn Tabs or Accordion to organize:

```typescript
// Tab layout for seller response options
<Tabs defaultValue="accept">
  <TabsList className="grid w-full grid-cols-3">
    <TabsTrigger value="accept">Прийняти</TabsTrigger>
    <TabsTrigger value="partial">Часткове повернення</TabsTrigger>
    <TabsTrigger value="reject">Відхилити</TabsTrigger>
  </TabsList>
  <TabsContent value="accept">
    {/* Full refund accept button with confirmation */}
  </TabsContent>
  <TabsContent value="partial">
    {/* Partial refund form: amount + explanation */}
  </TabsContent>
  <TabsContent value="reject">
    {/* Rejection form: response text + photo upload */}
  </TabsContent>
</Tabs>
```

### Amount Input Helper

```typescript
// UAH input that stores kopiykas
function AmountInput({ value, onChange, max }: {
  value: number; // kopiykas
  onChange: (kopiykas: number) => void;
  max: number; // kopiykas
}) {
  const uahValue = (value / 100).toFixed(2);
  const maxUah = (max / 100).toFixed(2);

  return (
    <div>
      <Label>Сума повернення (грн)</Label>
      <Input
        type="number"
        step="0.01"
        min="0.01"
        max={maxUah}
        value={uahValue}
        onChange={(e) => onChange(Math.round(parseFloat(e.target.value) * 100))}
      />
      <p className="text-xs text-muted-foreground mt-1">
        Максимум: {formatUAH(max)}
      </p>
    </div>
  );
}
```

### BullMQ Job Removal Pattern

```typescript
// When seller responds, cancel the SLA auto-escalation job
async function cancelSlaJob(disputeId: string) {
  const job = await disputeQueue.getJob(`sla-${disputeId}`);
  if (job) {
    await job.remove();
  }
}
```

### Monobank Reverse API Notes

- Endpoint: `POST https://api.monobank.ua/api/merchant/invoice/cancel`
- For full refund: send `{ invoiceId }` without `amount`
- For partial refund: send `{ invoiceId, amount }` where amount is in kopiykas
- Response 200 = success. Non-200 = failure.
- `extRef` is optional external reference for idempotency

### Dispute State Machine

```
open ──→ seller_response ──→ resolved (refund_full / refund_partial)
  │            │
  │            ├──→ closed (closed_seller — buyer accepts)
  │            │
  │            └──→ escalated (buyer rejects)
  │
  ├──→ resolved (seller accepts full refund directly)
  │
  └──→ escalated (48h SLA breach, auto)
```

### Anti-Patterns to Avoid

1. **Never allow seller to respond to non-open disputes** — Check status === 'open' server-side before any seller action.
2. **Never process refund without Monobank call** — Even if dispute is resolved, the actual money transfer must go through Monobank reverse API.
3. **Never allow partial refund > order total** — Validate `amount <= order.totalAmount` server-side.
4. **Never skip SLA job cancellation** — When seller responds, always remove the delayed SLA check job to prevent false auto-escalation.
5. **Never send refund amount in UAH to Monobank** — API expects kopiykas. Always validate integer type.
6. **Never allow seller to see other sellers' disputes** — Always filter by `sellerId = ctx.session.user.id`.
7. **Never apply rating penalty on voluntary full refund accept** — Story explicitly states no penalty.

### Dependencies

- **New:** none
- **Existing:** shadcn/ui (Tabs, Dialog, Textarea, Input, Button, Badge), tRPC, Drizzle, BullMQ, Zod
- **Depends on:** Story 8.1 (disputes schema, dispute creation, evidence upload), Story 4.3 (Monobank integration, invoiceId), Story 5.2 (seller order management patterns)

### File Structure

```
src/app/(seller)/disputes/page.tsx
src/app/(seller)/disputes/[disputeId]/page.tsx
src/components/dispute/DisputeTypeBadge.tsx
src/components/dispute/DisputeStatusBadge.tsx
src/server/api/routers/dispute.ts (extend)
src/server/services/monobank-refund.ts
src/server/jobs/dispute.worker.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
