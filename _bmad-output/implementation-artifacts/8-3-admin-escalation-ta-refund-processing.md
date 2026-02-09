# Story 8.3: Admin Escalation та Refund Processing

Status: ready-for-dev

## Story

As an **admin**,
I want to review escalated disputes with full evidence from both parties, make a resolution decision (refund or close), and have the system reliably process refunds with retry logic,
so that disputes are fairly resolved and buyers receive refunds without manual payment handling.

## Acceptance Criteria

1. **Escalated Disputes List** — Route `(admin)/disputes/page.tsx` displays escalated disputes sorted by SLA urgency (longest in escalation first). Columns: order #, dispute type badge, buyer name, seller name, time in escalation (human-readable), SLA status indicator.

2. **Admin Dispute Detail Page** — Route `(admin)/disputes/[disputeId]/page.tsx` shows a complete timeline: order details → buyer complaint + evidence photos → seller response + evidence photos (if any) → SLA status. Side-by-side evidence photo comparison between buyer and seller. Flag `seller_no_response` displayed prominently if present.

3. **Refund to Buyer (Full)** — Admin clicks "Повне повернення покупцю" → enters resolution note → confirms. System calls Monobank reverse for full order amount. Dispute status → `resolved`, `resolution_type` → `refund_full`, `resolved_by` → admin ID. Both parties notified: buyer email + seller Telegram.

4. **Refund to Buyer (Partial)** — Admin clicks "Часткове повернення покупцю" → enters amount (≤ order total) + resolution note → confirms. Monobank reverse for specified amount. Dispute resolved with `refund_partial`. Both parties notified.

5. **Close in Seller's Favor** — Admin clicks "Закрити на користь продавця" → enters resolution note → confirms. Dispute status → `closed`, `resolution_type` → `closed_seller`, `resolved_by` → admin ID. Both notified. Order status reverted from `dispute` to `completed`.

6. **Monobank Refund Retry Logic** — On Monobank reverse API failure: BullMQ job with exponential backoff retries up to 3 times (delays: 5min, 15min, 45min). After 3 failures: Sentry alert sent, dispute flagged with `refund_failed` status indicator visible to admin, admin notification "⚠️ Повернення коштів не вдалося для спору #{id}".

7. **Refund Record** — Every refund attempt creates a record in `refunds` table: `id`, `dispute_id`, `order_id`, `amount` (kopiykas), `status` (pending/success/failed), `monobank_ref`, `attempts`, `last_error`, `created_at`, `completed_at`.

8. **Resolution Notes Required** — All admin resolution actions require a resolution note (min 10 chars). Stored in `disputes.resolution`.

9. **Admin-Only Access** — All `(admin)/disputes/*` routes require admin role. tRPC procedures use `adminProcedure` middleware. Non-admin access → 403 redirect.

10. **Notification on Resolution** — Buyer receives email with resolution details and refund timeline ("Кошти будуть повернуті протягом 1-3 робочих днів"). Seller receives Telegram with resolution summary.

## Tasks / Subtasks

- [ ] **Task 1: Refunds Schema** (AC: #7)
  - [ ] Create `src/server/db/schema/refunds.ts`
  - [ ] Define `refundStatusEnum` pgEnum: `['pending', 'success', 'failed']`
  - [ ] Define `refunds` table:
    ```typescript
    export const refunds = pgTable("refunds", {
      id: uuid("id").defaultRandom().primaryKey(),
      disputeId: uuid("dispute_id")
        .notNull()
        .references(() => disputes.id),
      orderId: uuid("order_id")
        .notNull()
        .references(() => orders.id),
      amount: integer("amount").notNull(), // kopiykas
      status: refundStatusEnum("status").notNull().default("pending"),
      monobankRef: text("monobank_ref"),
      attempts: integer("attempts").notNull().default(0),
      lastError: text("last_error"),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      completedAt: timestamp("completed_at"),
    });
    ```
  - [ ] Define relations: refund → dispute, refund → order
  - [ ] Export from schema index
  - [ ] Generate and apply migration

- [ ] **Task 2: Escalated Disputes List Page** (AC: #1, #9)
  - [ ] Create `src/app/(admin)/disputes/page.tsx`
  - [ ] Page title: "Ескальовані спори"
  - [ ] tRPC query `admin.disputes.getEscalated`:
    ```typescript
    getEscalated: adminProcedure
      .input(
        z.object({
          cursor: z.string().uuid().optional(),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch disputes where status = 'escalated'
        // Join order, buyer user, seller user
        // Sort by created_at asc (longest in escalation first)
        // Include: refund_failed flag check
      });
    ```
  - [ ] Table columns:
    - Order # — link to admin order detail
    - Type — DisputeTypeBadge
    - Buyer — name
    - Seller — name
    - Time in escalation — `formatDistanceToNow(escalatedAt, { locale: uk })`
    - SLA indicator — red if `seller_no_response` flag
    - Refund status — warning badge if `refund_failed`
  - [ ] Empty state: "Немає ескальованих спорів" with checkmark
  - [ ] Also show filter tabs: "Ескальовані" / "Вирішені" / "Всі" for admin to review history

- [ ] **Task 3: Admin Dispute Detail Page** (AC: #2, #9)
  - [ ] Create `src/app/(admin)/disputes/[disputeId]/page.tsx`
  - [ ] tRPC query `admin.disputes.getById` — fetch full dispute with order, buyer, seller, refund records
  - [ ] Layout:
    - **Order Summary:** order number, date, product, amount, current status
    - **Dispute Timeline:** chronological events (created → seller response → escalation)
    - **Buyer Section:** complaint type badge, description, evidence photos (grid)
    - **Seller Section:** response text (or "Продавець не відповів" if `seller_no_response`), evidence photos
    - **Evidence Comparison:** side-by-side layout for buyer vs seller photos
    - **`seller_no_response` flag:** prominent amber banner "⚠️ Продавець не відповів у встановлений термін"
    - **Refund history:** if any refund attempts, show table of attempts with status
    - **Admin Actions:** resolution form (see Tasks 4–6)
  - [ ] If dispute already resolved/closed: show resolution info, hide actions

- [ ] **Task 4: Refund to Buyer — Full** (AC: #3, #8, #10)
  - [ ] In admin dispute detail: "Повне повернення покупцю" button
  - [ ] Opens dialog with:
    - Refund amount displayed: `formatUAH(order.totalAmount)`
    - Resolution note textarea (min 10 chars)
    - Confirm button: "Підтвердити повернення"
  - [ ] tRPC mutation `admin.disputes.resolveRefundFull`:
    ```typescript
    resolveRefundFull: adminProcedure
      .input(
        z.object({
          disputeId: z.string().uuid(),
          resolution: z.string().min(10).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Fetch dispute, verify status is 'escalated'
        // 2. Create refunds record (status pending, amount = order total)
        // 3. Enqueue BullMQ job 'process-refund' with refundId
        // 4. Update dispute: status 'resolved', resolution_type 'refund_full',
        //    resolution = input.resolution, resolved_by = admin.id,
        //    refund_amount = order.totalAmount
        // 5. Update order status to 'refunded'
        // 6. Emit notifications: buyer email + seller Telegram
      });
    ```

- [ ] **Task 5: Refund to Buyer — Partial** (AC: #4, #8, #10)
  - [ ] "Часткове повернення покупцю" button → dialog with:
    - Amount input (UAH, ≤ order total)
    - Resolution note textarea (min 10 chars)
    - Confirm button
  - [ ] tRPC mutation `admin.disputes.resolveRefundPartial`:
    ```typescript
    resolveRefundPartial: adminProcedure
      .input(
        z.object({
          disputeId: z.string().uuid(),
          amount: z.number().int().positive(),
          resolution: z.string().min(10).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify dispute escalated, amount <= order total
        // 2. Create refunds record (status pending, amount)
        // 3. Enqueue 'process-refund' job
        // 4. Update dispute: resolved, refund_partial, amount, resolution
        // 5. Notify both parties
      });
    ```

- [ ] **Task 6: Close in Seller's Favor** (AC: #5, #8, #10)
  - [ ] "Закрити на користь продавця" button → dialog with:
    - Resolution note textarea (min 10 chars)
    - Confirm button: "Закрити спір"
  - [ ] tRPC mutation `admin.disputes.closeForSeller`:
    ```typescript
    closeForSeller: adminProcedure
      .input(
        z.object({
          disputeId: z.string().uuid(),
          resolution: z.string().min(10).max(2000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify dispute escalated
        // 2. Update dispute: status 'closed', resolution_type 'closed_seller',
        //    resolution, resolved_by = admin.id
        // 3. Revert order status from 'dispute' to 'completed'
        // 4. Notify both: buyer email + seller Telegram
      });
    ```

- [ ] **Task 7: Monobank Refund BullMQ Job with Retry** (AC: #6, #7)
  - [ ] Create/extend `src/server/jobs/refund.worker.ts`
  - [ ] Job `process-refund`:

    ```typescript
    const refundWorker = new Worker(
      "refund",
      async (job) => {
        if (job.name === "process-refund") {
          const { refundId } = job.data;
          const refund = await db.query.refunds.findFirst({
            where: eq(refunds.id, refundId),
            with: { order: true },
          });
          if (!refund || refund.status === "success") return;

          // Increment attempts
          await db
            .update(refunds)
            .set({ attempts: refund.attempts + 1 })
            .where(eq(refunds.id, refundId));

          const result = await processMonobankRefund(
            refund.order.monobankInvoiceId,
            refund.amount
          );

          if (result.success) {
            await db
              .update(refunds)
              .set({
                status: "success",
                monobankRef: result.ref,
                completedAt: new Date(),
              })
              .where(eq(refunds.id, refundId));
          } else {
            await db
              .update(refunds)
              .set({
                lastError: result.error,
              })
              .where(eq(refunds.id, refundId));
            throw new Error(result.error); // triggers BullMQ retry
          }
        }
      },
      {
        connection: redis,
      }
    );
    ```

  - [ ] Queue configuration with exponential backoff:
    ```typescript
    await refundQueue.add(
      "process-refund",
      { refundId },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5 * 60 * 1000, // 5 minutes initial → 15m → 45m
        },
      }
    );
    ```
  - [ ] On final failure (3rd attempt fails): send Sentry alert + update refund status to `failed`
  - [ ] Failed event handler:
    ```typescript
    refundWorker.on("failed", async (job, err) => {
      if (job && job.attemptsMade >= 3) {
        const { refundId } = job.data;
        await db
          .update(refunds)
          .set({ status: "failed" })
          .where(eq(refunds.id, refundId));
        // Sentry alert
        Sentry.captureException(
          new Error(`Refund failed after 3 attempts: ${refundId}`),
          {
            extra: { refundId, error: err.message },
          }
        );
        // Admin notification
        await sendAdminTelegram(
          `⚠️ Повернення коштів не вдалося для спору. Refund ID: ${refundId}`
        );
      }
    });
    ```

- [ ] **Task 8: Admin Refund Retry Action** (AC: #6)
  - [ ] On admin dispute detail, if refund status is `failed`:
    - Show red banner: "⚠️ Автоматичне повернення коштів не вдалося"
    - Display error details from `refunds.last_error`
    - "Повторити повернення" button → creates new refund record + enqueues new `process-refund` job
  - [ ] tRPC mutation `admin.disputes.retryRefund`:
    ```typescript
    retryRefund: adminProcedure
      .input(z.object({ disputeId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Find failed refund for dispute
        // 2. Create new refunds record with same amount
        // 3. Enqueue new process-refund job
      });
    ```

- [ ] **Task 9: Evidence Comparison Component** (AC: #2)
  - [ ] Create `src/components/dispute/EvidenceComparison.tsx`
  - [ ] Props: `{ buyerEvidence: string[], sellerEvidence: string[] | null }`
  - [ ] Side-by-side layout:
    ```typescript
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h4 className="font-medium mb-2">Фото покупця</h4>
        <div className="grid grid-cols-2 gap-2">
          {buyerEvidence.map((url) => (
            <Dialog key={url}>
              <DialogTrigger asChild>
                <img src={url} className="rounded-lg cursor-pointer hover:opacity-80 aspect-square object-cover" />
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <img src={url} className="w-full" />
              </DialogContent>
            </Dialog>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-medium mb-2">Фото продавця</h4>
        {sellerEvidence ? (
          <div className="grid grid-cols-2 gap-2">
            {/* same pattern */}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">Продавець не надав фото</p>
        )}
      </div>
    </div>
    ```
  - [ ] Click on any photo opens full-size in shadcn Dialog

- [ ] **Task 10: Notification Templates** (AC: #10)
  - [ ] Buyer email on resolution:
    - Subject: "Рішення по спору #{disputeId} — Замовлення #{orderNumber}"
    - Body varies by resolution type:
      - `refund_full`: "Повне повернення {formatUAH(amount)}. Кошти будуть повернуті протягом 1-3 робочих днів."
      - `refund_partial`: "Часткове повернення {formatUAH(amount)}. Кошти будуть повернуті протягом 1-3 робочих днів."
      - `closed_seller`: "Спір закрито на користь продавця. Причина: {resolution}"
  - [ ] Seller Telegram on resolution:
    - `refund_full`: "💰 Спір #{id} вирішено. Покупцю повернуто {formatUAH(amount)}."
    - `refund_partial`: "💰 Спір #{id} вирішено. Часткове повернення {formatUAH(amount)}."
    - `closed_seller`: "✅ Спір #{id} закрито на вашу користь."

- [ ] **Task 11: Admin Disputes tRPC Router** (AC: #1, #2, #3, #4, #5, #9)
  - [ ] Create `src/server/api/routers/admin/disputes.ts`
  - [ ] Use `adminProcedure` middleware for all endpoints
  - [ ] Queries: `getEscalated`, `getById`, `getAll` (with filters)
  - [ ] Mutations: `resolveRefundFull`, `resolveRefundPartial`, `closeForSeller`, `retryRefund`
  - [ ] Register under `admin.disputes` namespace in root router

- [ ] **Task 12: Verification** (AC: all)
  - [ ] Escalated disputes list shows correct data sorted by escalation time
  - [ ] Admin detail page shows full timeline + side-by-side evidence
  - [ ] `seller_no_response` flag displayed when applicable
  - [ ] Full refund: Monobank called, dispute resolved, both notified
  - [ ] Partial refund: amount validated, Monobank called, both notified
  - [ ] Close for seller: order status reverted, both notified
  - [ ] Refund retry: 3 attempts with exponential backoff
  - [ ] After 3 failures: Sentry alert, admin flag, failed refund visible
  - [ ] Admin can manually retry failed refund
  - [ ] Resolution notes stored correctly
  - [ ] Non-admin access blocked (403)
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Dispute Timeline Rendering

```typescript
// Build timeline from dispute + order events
interface TimelineEvent {
  label: string;
  description?: string;
  timestamp: Date;
  actor: 'buyer' | 'seller' | 'admin' | 'system';
  icon: React.ReactNode;
}

function buildDisputeTimeline(dispute: DisputeDetail, order: OrderDetail): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  events.push({
    label: 'Замовлення оформлено',
    timestamp: order.createdAt,
    actor: 'buyer',
    icon: <ShoppingCart className="h-4 w-4" />,
  });

  if (order.deliveredAt) {
    events.push({
      label: 'Замовлення доставлено',
      timestamp: order.deliveredAt,
      actor: 'system',
      icon: <Package className="h-4 w-4" />,
    });
  }

  events.push({
    label: 'Спір відкрито',
    description: `Тип: ${disputeTypeLabels[dispute.type]}`,
    timestamp: dispute.createdAt,
    actor: 'buyer',
    icon: <AlertTriangle className="h-4 w-4" />,
  });

  if (dispute.sellerResponse) {
    events.push({
      label: 'Відповідь продавця',
      description: dispute.sellerResponse.slice(0, 100),
      timestamp: dispute.updatedAt, // approximate
      actor: 'seller',
      icon: <MessageSquare className="h-4 w-4" />,
    });
  }

  if (dispute.status === 'escalated') {
    events.push({
      label: 'Ескальовано до адміністрації',
      timestamp: dispute.updatedAt,
      actor: dispute.sellerResponse ? 'buyer' : 'system',
      icon: <ShieldAlert className="h-4 w-4" />,
    });
  }

  return events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
}
```

### Admin Resolution Dialog Pattern

```typescript
// Reusable resolution dialog
function ResolutionDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  amountInput,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: (resolution: string, amount?: number) => void;
  amountInput?: { max: number };
}) {
  const [resolution, setResolution] = useState('');
  const [amount, setAmount] = useState(amountInput?.max ?? 0);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>{title}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {amountInput && (
          <AmountInput value={amount} onChange={setAmount} max={amountInput.max} />
        )}
        <Textarea
          placeholder="Примітка до рішення (мінімум 10 символів)"
          value={resolution}
          onChange={(e) => setResolution(e.target.value)}
        />
        <DialogFooter>
          <Button
            onClick={() => onConfirm(resolution, amount)}
            disabled={resolution.length < 10}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Exponential Backoff Configuration

```typescript
// BullMQ exponential backoff for refund retries
// Attempt 1: immediate → fail → wait 5 minutes
// Attempt 2: retry → fail → wait 15 minutes (5 * 3)
// Attempt 3: retry → fail → mark as failed, Sentry alert

const REFUND_JOB_OPTIONS = {
  attempts: 3,
  backoff: {
    type: "exponential" as const,
    delay: 5 * 60 * 1000, // 5 minutes base
  },
  removeOnComplete: false, // keep for audit trail
  removeOnFail: false,
};
```

### Sentry Integration for Failed Refunds

```typescript
import * as Sentry from "@sentry/nextjs";

// After 3rd failure
Sentry.captureException(new Error(`Monobank refund failed after 3 attempts`), {
  tags: {
    type: "refund_failure",
    disputeId: refund.disputeId,
  },
  extra: {
    refundId: refund.id,
    orderId: refund.orderId,
    amount: refund.amount,
    lastError: refund.lastError,
    attempts: refund.attempts,
  },
});
```

### Anti-Patterns to Avoid

1. **Never process refund synchronously in the tRPC mutation** — Always enqueue a BullMQ job. The mutation should create the refund record and return immediately.
2. **Never retry indefinitely** — Cap at 3 attempts. After that, require manual admin intervention.
3. **Never resolve dispute without a resolution note** — Enforce min 10 chars server-side.
4. **Never allow admin to resolve already-resolved disputes** — Check status === 'escalated' before any action.
5. **Never show admin pages to non-admin users** — Use `adminProcedure` middleware on all tRPC endpoints and layout-level auth checks on route groups.
6. **Never send refund amount as UAH to Monobank** — Always kopiykas. Validate `Number.isInteger(amount)`.
7. **Never mark dispute as resolved before refund succeeds** — The dispute resolution is optimistic; if refund fails, the `refund_failed` flag alerts admin. Consider adding a `pending_refund` intermediate state if needed.

### Dependencies

- **New:** `@sentry/nextjs` (error tracking for failed refunds)
- **Existing:** shadcn/ui (Dialog, Table, Badge, Tabs, Textarea, Button), tRPC, Drizzle, BullMQ
- **Depends on:** Story 8.1 (disputes schema), Story 8.2 (Monobank refund service, dispute worker), Story 4.3 (Monobank API integration)

### Database Changes

```typescript
// New table: refunds (see Task 1)
// New enum: refund_status
```

### File Structure

```
src/server/db/schema/refunds.ts
src/app/(admin)/disputes/page.tsx
src/app/(admin)/disputes/[disputeId]/page.tsx
src/components/dispute/EvidenceComparison.tsx
src/server/api/routers/admin/disputes.ts
src/server/jobs/refund.worker.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
