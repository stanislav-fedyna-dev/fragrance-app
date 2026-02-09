# Story 4.3: Monobank Payment Integration

Status: ready-for-dev

## Story

As a **buyer**,
I want to pay for my fragrance purchase via Monobank Acquiring (Apple Pay, Google Pay, or card),
so that I can complete a secure, fast payment and have my order created with stock reserved.

## Acceptance Criteria

1. **Orders Schema** — Drizzle schema `src/server/db/schema/orders.ts` defines `orders` table with columns: id (uuid PK), buyer_id (FK users), seller_id (FK users), listing_id (FK listings), status (enum), delivery_city (text), delivery_department (text), delivery_cost (integer, kopiykas), total_amount (integer, kopiykas), created_at, updated_at. All monetary values are integers representing kopiykas.

2. **Order Items Schema** — `order_items` table: id (uuid PK), order_id (FK orders), listing_id (FK listings), quantity (integer), price_at_purchase (integer, kopiykas), volume_ml (integer). Supports multi-item orders.

3. **Order Events Schema** — `order_events` table: id (uuid PK), order_id (FK orders), type (text), data (jsonb), created_at. Every state transition writes an event record (event sourcing lite).

4. **Payments Schema** — Drizzle schema `src/server/db/schema/payments.ts` defines `payments` table: id (uuid PK), order_id (FK orders), monobank_invoice_id (text unique), amount (integer, kopiykas), status (enum: pending, success, failure, refunded), created_at. `payment_events` table: id (uuid PK), payment_id (FK payments), type (text), data (jsonb), created_at.

5. **Stock Locking** — Clicking "Оплатити" triggers a Drizzle transaction with `SELECT ... FOR UPDATE` on the listing row to lock stock. If insufficient stock, user sees "На жаль, товар закінчився". Stock is reserved (not decremented) until payment succeeds.

6. **Stock Release Job** — BullMQ delayed job `release-stock-reservation` scheduled for 15 minutes after stock lock. If payment does not succeed within 15 minutes, stock reservation is released and payment session invalidated.

7. **Monobank Invoice** — After stock lock, a Monobank invoice is created via their API with an idempotency key (order UUID). Invoice amount matches `total_amount` in kopiykas. Response contains `pageUrl` for redirect and `invoiceId` stored in `payments`.

8. **Apple Pay / Google Pay Primary** — Payment UI shows Apple Pay or Google Pay as the primary payment method (detected via browser capability). Secondary option: "Оплатити карткою" for manual card entry.

9. **3DS Redirect** — 3D Secure is handled via Monobank's redirect flow. After 3DS, user returns to the app's success/failure page. Flow is WebView-compatible (no popups).

10. **Webhook Handler** — Route `src/app/api/webhooks/monobank/route.ts` handles Monobank callbacks. Validates X-Sign header signature. On success: updates payment status → creates payment_event → creates order with status `pending_confirmation` → decrements stock (atomic) → cancels `release-stock-reservation` job → emits `order.created` event via internal event bus.

11. **Payment Failure Handling** — On payment failure, user sees "Банк відхилив транзакцію. Спробуйте іншу картку". If Apple Pay fails, UI falls back to "Оплатити карткою" button. Stock reservation remains until the 15-min job releases it.

12. **PCI Compliance** — No card data is stored or transmitted through the app. All card handling is done by Monobank. App only stores `monobank_invoice_id` and payment status.

13. **Event Records** — Every payment status change creates a `payment_events` record. Every order status change creates an `order_events` record. Events include timestamp, type, and full data payload in JSONB.

## Tasks / Subtasks

- [ ] **Task 1: Orders Drizzle Schema** (AC: #1, #2, #3)
  - [ ] Create `src/server/db/schema/orders.ts`
  - [ ] Define `orderStatusEnum` pgEnum: `pending_payment`, `pending_confirmation`, `confirmed`, `shipped`, `in_transit`, `delivered`, `completed`, `rejected`, `cancelled`
  - [ ] Define `orders` table with all columns, FK constraints, indexes on `buyer_id`, `seller_id`, `status`
  - [ ] Define `order_items` table with FK to orders and listings
  - [ ] Define `order_events` table with FK to orders, index on `order_id`
  - [ ] Export all tables and types from schema barrel `src/server/db/schema/index.ts`
  - [ ] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit migrate` to verify

- [ ] **Task 2: Payments Drizzle Schema** (AC: #4, #13)
  - [ ] Create `src/server/db/schema/payments.ts`
  - [ ] Define `paymentStatusEnum` pgEnum: `pending`, `success`, `failure`, `refunded`
  - [ ] Define `payments` table with FK to orders, unique index on `monobank_invoice_id`
  - [ ] Define `payment_events` table with FK to payments, index on `payment_id`
  - [ ] Export from schema barrel
  - [ ] Run migration, verify tables created

- [ ] **Task 3: Monobank API Client** (AC: #7, #12)
  - [ ] Create `src/server/lib/monobank.ts`
  - [ ] Implement `createInvoice({ amount, orderId, redirectUrl, webhookUrl })` — POST to `https://api.monobank.ua/api/merchant/invoice/create` with X-Token header
  - [ ] Implement `getInvoiceStatus(invoiceId)` — GET invoice status
  - [ ] Implement `refundInvoice(invoiceId, amount?)` — POST refund endpoint
  - [ ] Implement `verifyWebhookSignature(body, xSignHeader)` — ECDSA signature verification using Monobank's public key
  - [ ] Add idempotency key support (pass `orderId` as reference)
  - [ ] Add Zod schemas for all API request/response types
  - [ ] Add retry logic with exponential backoff (max 3 retries)
  - [ ] Never log or store raw card data

- [ ] **Task 4: Stock Locking Service** (AC: #5, #6)
  - [ ] Create `src/server/services/inventory.ts`
  - [ ] Implement `lockStock(listingId, quantity, tx)` — within Drizzle transaction, `SELECT ... FOR UPDATE` on listing row, check `stock >= quantity`, set `reserved_stock += quantity`
  - [ ] Implement `releaseStock(listingId, quantity)` — decrement `reserved_stock`
  - [ ] Implement `decrementStock(listingId, quantity, tx)` — atomic decrement `stock` and `reserved_stock` after payment success
  - [ ] Add `reserved_stock` column to listings schema if not present (integer default 0)
  - [ ] Add BullMQ job `release-stock-reservation` in queue `inventory`:

    ```typescript
    // src/server/jobs/inventory.worker.ts
    import { Worker } from "bullmq";
    import { redis } from "~/server/lib/redis";

    const inventoryWorker = new Worker(
      "inventory",
      async (job) => {
        if (job.name === "release-stock-reservation") {
          const { listingId, quantity, orderId } = job.data;
          await releaseStock(listingId, quantity);
          // Mark payment session as expired if still pending
        }
      },
      { connection: redis }
    );
    ```

  - [ ] Job delay: 15 minutes (`delay: 15 * 60 * 1000`)
  - [ ] Job must be cancellable by jobId (stored in payment record)

- [ ] **Task 5: Payment Initiation tRPC Procedure** (AC: #5, #6, #7, #8)
  - [ ] Create `src/server/api/routers/payment.ts`
  - [ ] Implement `payment.createCheckout` mutation:
    ```typescript
    createCheckout: protectedProcedure
      .input(
        z.object({
          listingId: z.string().uuid(),
          quantity: z.number().int().positive(),
          deliveryCity: z.string().min(1),
          deliveryDepartment: z.string().min(1),
          deliveryCost: z.number().int().nonnegative(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.db.transaction(async (tx) => {
          // 1. Lock stock
          await lockStock(input.listingId, input.quantity, tx);
          // 2. Calculate total (price * qty + delivery)
          // 3. Create order with status pending_payment
          // 4. Create payment record
          // 5. Create Monobank invoice
          // 6. Schedule release-stock-reservation job
          // 7. Create order_events + payment_events
          // 8. Return { paymentUrl, orderId }
        });
      });
    ```
  - [ ] Idempotency: use orderId as Monobank reference to prevent duplicate invoices
  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 6: Monobank Webhook Handler** (AC: #10, #13)
  - [ ] Create `src/app/api/webhooks/monobank/route.ts`
  - [ ] Implement POST handler:

    ```typescript
    import { NextRequest, NextResponse } from "next/server";
    import { verifyWebhookSignature } from "~/server/lib/monobank";

    export async function POST(req: NextRequest) {
      const body = await req.text();
      const signature = req.headers.get("x-sign");

      if (!verifyWebhookSignature(body, signature)) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }

      const data = JSON.parse(body);
      // Process based on status...
    }
    ```

  - [ ] On `success` status:
    - [ ] Update `payments.status` to `success`
    - [ ] Create `payment_events` record: `{ type: 'payment_success', data: webhookPayload }`
    - [ ] Update `orders.status` to `pending_confirmation`
    - [ ] Decrement stock atomically via `decrementStock()`
    - [ ] Cancel `release-stock-reservation` BullMQ job by jobId
    - [ ] Create `order_events` record: `{ type: 'order_created', data: { ... } }`
    - [ ] Emit `order.created` event via typed event bus
  - [ ] On `failure`/`expired` status:
    - [ ] Update `payments.status` to `failure`
    - [ ] Create `payment_events` record
    - [ ] Do NOT release stock (15-min job handles it)
  - [ ] Return 200 OK to Monobank (always, to prevent retries on processing errors — log errors internally)
  - [ ] Make handler idempotent (check if payment already processed)

- [ ] **Task 7: Payment UI Components** (AC: #8, #9, #11)
  - [ ] Create `src/components/checkout/PaymentMethodSelector.tsx`:
    - Detect Apple Pay via `window.ApplePaySession`
    - Detect Google Pay via Google Pay API `isReadyToPay`
    - Show primary: Apple Pay / Google Pay button (native styling)
    - Show secondary: "Оплатити карткою" text button
  - [ ] Create `src/components/checkout/PayButton.tsx`:
    - Loading state with spinner during payment creation
    - Disabled state while processing
    - Error display below button
  - [ ] Payment failure toast: "Банк відхилив транзакцію. Спробуйте іншу картку"
  - [ ] Apple Pay failure → auto-show "Оплатити карткою" as fallback
  - [ ] 3DS redirect: after Monobank invoice created, redirect to `pageUrl` from response
  - [ ] Return URL configured to `/checkout/success?orderId={orderId}` or `/checkout/failure?orderId={orderId}`

- [ ] **Task 8: Internal Event Bus Integration** (AC: #10, #13)
  - [ ] Define event types in `src/server/events/types.ts`:

    ```typescript
    export interface OrderEvents {
      "order.created": {
        orderId: string;
        buyerId: string;
        sellerId: string;
        amount: number;
      };
      "order.confirmed": { orderId: string; sellerId: string };
      "order.shipped": { orderId: string; ttn: string };
      "order.cancelled": { orderId: string; reason: string };
    }

    export interface PaymentEvents {
      "payment.success": { paymentId: string; orderId: string; amount: number };
      "payment.failed": { paymentId: string; orderId: string; reason: string };
      "payment.refunded": {
        paymentId: string;
        orderId: string;
        amount: number;
      };
    }
    ```

  - [ ] Create typed EventEmitter in `src/server/events/bus.ts`:

    ```typescript
    import { EventEmitter } from "events";
    import type { OrderEvents, PaymentEvents } from "./types";

    type AppEvents = OrderEvents & PaymentEvents;

    class TypedEventBus {
      private emitter = new EventEmitter();

      emit<K extends keyof AppEvents>(event: K, data: AppEvents[K]) {
        this.emitter.emit(event, data);
      }

      on<K extends keyof AppEvents>(
        event: K,
        handler: (data: AppEvents[K]) => void
      ) {
        this.emitter.on(event, handler);
      }
    }

    export const eventBus = new TypedEventBus();
    ```

  - [ ] Wire `order.created` event to trigger seller notification (future story, just emit for now)

- [ ] **Task 9: Migration & Verification** (AC: all)
  - [ ] Run `pnpm drizzle-kit generate` — verify migration files
  - [ ] Run `pnpm drizzle-kit migrate` — verify tables exist
  - [ ] Test stock locking: concurrent requests should not oversell
  - [ ] Test webhook: valid signature → order created; invalid → 401
  - [ ] Test payment flow end-to-end with Monobank test credentials
  - [ ] Verify `pnpm build` passes
  - [ ] Verify `pnpm lint` passes

## Dev Notes

### Monetary Values Convention

All monetary values are stored as **integers in kopiykas** (1 UAH = 100 kopiykas). This avoids floating-point precision issues.

```typescript
// CORRECT
const priceInKopiykas = 125000; // 1250.00 UAH

// WRONG — never use floats for money
const price = 1250.0;
```

Display formatting helper:

```typescript
// src/lib/format.ts
export function formatUAH(kopiykas: number): string {
  return `${(kopiykas / 100).toFixed(2)} ₴`;
}
```

### Monobank Acquiring API

**Base URL:** `https://api.monobank.ua/api/merchant`

**Create Invoice:**

```typescript
// POST /invoice/create
// Header: X-Token: {MONOBANK_TOKEN}
const requestBody = {
  amount: 125000, // kopiykas
  ccy: 980, // UAH ISO 4217
  merchantPaymInfo: {
    reference: orderId, // idempotency key
    destination: `Замовлення #${orderNumber}`,
    basketOrder: [
      {
        name: "Chanel No 5 EDP 50ml",
        qty: 1,
        sum: 115000,
        unit: "шт.",
      },
    ],
  },
  redirectUrl: `${APP_URL}/checkout/success?orderId=${orderId}`,
  webHookUrl: `${APP_URL}/api/webhooks/monobank`,
  validity: 900, // 15 min, matches stock reservation
  paymentType: "debit", // or 'hold' for two-stage
};

// Response: { invoiceId: string, pageUrl: string }
```

**Webhook Signature Verification (ECDSA):**

```typescript
import { createVerify } from "crypto";

// Monobank public key — fetch once from GET /api/merchant/pubkey
const MONOBANK_PUB_KEY = process.env.MONOBANK_PUB_KEY;

export function verifyWebhookSignature(
  body: string,
  xSign: string | null
): boolean {
  if (!xSign || !MONOBANK_PUB_KEY) return false;
  const verify = createVerify("SHA256");
  verify.update(body);
  return verify.verify(
    `-----BEGIN PUBLIC KEY-----\n${MONOBANK_PUB_KEY}\n-----END PUBLIC KEY-----`,
    xSign,
    "base64"
  );
}
```

### Stock Locking Pattern (SELECT FOR UPDATE)

```typescript
// src/server/services/inventory.ts
import { eq, sql } from "drizzle-orm";
import { listings } from "~/server/db/schema";

export async function lockStock(
  listingId: string,
  quantity: number,
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0]
) {
  // Lock the row — blocks concurrent transactions
  const [listing] = await tx
    .select()
    .from(listings)
    .where(eq(listings.id, listingId))
    .for("update");

  if (!listing)
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Оголошення не знайдено",
    });

  const available = listing.stock - listing.reservedStock;
  if (available < quantity) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "На жаль, товар закінчився",
    });
  }

  await tx
    .update(listings)
    .set({ reservedStock: sql`${listings.reservedStock} + ${quantity}` })
    .where(eq(listings.id, listingId));
}
```

### BullMQ Job Setup

```typescript
// src/server/jobs/queues.ts
import { Queue } from "bullmq";
import { redis } from "~/server/lib/redis";

export const inventoryQueue = new Queue("inventory", { connection: redis });
export const ordersQueue = new Queue("orders", { connection: redis });
export const deliveryQueue = new Queue("delivery", { connection: redis });

// Schedule stock release
await inventoryQueue.add(
  "release-stock-reservation",
  { listingId, quantity, orderId },
  {
    delay: 15 * 60 * 1000, // 15 minutes
    jobId: `stock-release-${orderId}`, // for cancellation
    removeOnComplete: true,
    removeOnFail: { count: 5 },
  }
);

// Cancel job when payment succeeds
await inventoryQueue.remove(`stock-release-${orderId}`);
```

### Webhook Idempotency

The webhook handler must be idempotent — Monobank may send the same webhook multiple times:

```typescript
// Check if already processed
const existingPayment = await db.query.payments.findFirst({
  where: eq(payments.monobankInvoiceId, invoiceId),
});

if (existingPayment?.status === "success") {
  // Already processed, return 200 OK
  return NextResponse.json({ ok: true });
}
```

### Anti-Patterns to Avoid

1. **Never store card data** — No PAN, CVV, expiry. Monobank handles PCI DSS compliance.
2. **Never use floating-point for money** — Always kopiykas as integers.
3. **Never decrement stock before payment confirmation** — Use reservation pattern (reserved_stock).
4. **Never trust client-side price** — Always recalculate total server-side from listing price at time of purchase.
5. **Never ignore webhook signature** — Always verify X-Sign header before processing.
6. **Never return non-200 for valid webhooks** — Even if processing fails internally, return 200 and log the error. Monobank retries on non-200.
7. **Never skip the transaction** — Stock lock + order creation + payment creation must be atomic.

### Environment Variables Required

```env
MONOBANK_TOKEN=uYour_Monobank_Merchant_Token
MONOBANK_PUB_KEY=base64_encoded_ecdsa_public_key
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Dependencies

- **Existing:** drizzle-orm, bullmq, ioredis, zod, tRPC
- **New:** none (crypto is Node.js built-in)
- **Depends on:** Story 1.1 (project scaffold), Story 2.x (listings schema with stock), Story 3.x (Nova Poshta for delivery cost)

### Database Indexes

```typescript
// orders
index('orders_buyer_id_idx').on(orders.buyerId),
index('orders_seller_id_idx').on(orders.sellerId),
index('orders_status_idx').on(orders.status),
index('orders_created_at_idx').on(orders.createdAt),

// payments
uniqueIndex('payments_monobank_invoice_id_idx').on(payments.monobankInvoiceId),
index('payments_order_id_idx').on(payments.orderId),

// order_events
index('order_events_order_id_idx').on(orderEvents.orderId),

// payment_events
index('payment_events_payment_id_idx').on(paymentEvents.paymentId),
```

### File Structure

```
src/server/db/schema/orders.ts      — orders, order_items, order_events tables
src/server/db/schema/payments.ts     — payments, payment_events tables
src/server/lib/monobank.ts           — Monobank API client
src/server/services/inventory.ts     — stock locking/releasing
src/server/services/payment.ts       — payment orchestration
src/server/jobs/queues.ts            — BullMQ queue definitions
src/server/jobs/inventory.worker.ts  — inventory queue worker
src/server/events/types.ts           — event type definitions
src/server/events/bus.ts             — typed event bus
src/server/api/routers/payment.ts    — tRPC payment procedures
src/app/api/webhooks/monobank/route.ts — webhook handler
src/components/checkout/PaymentMethodSelector.tsx
src/components/checkout/PayButton.tsx
src/lib/format.ts                    — formatting helpers
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
