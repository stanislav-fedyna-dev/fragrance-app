# Story 5.4: Order Lifecycle SLA та Auto-Actions

Status: ready-for-dev

## Story

As the **system**,
I want to enforce order lifecycle SLAs with automatic actions (cancel, notify, auto-confirm) and a strict state machine for order transitions,
so that orders are processed timely, buyers and sellers are held accountable, and the system remains in a consistent state.

## Acceptance Criteria

1. **Confirm SLA (24h)** — If order remains in `pending_confirmation` for 24 hours, BullMQ `check-confirm-sla` job fires: auto-cancels order, initiates Monobank refund, restores stock, creates `order_events` record with type `auto_cancelled` and data `{ reason: 'Автоматично скасовано: продавець не підтвердив протягом 24 годин' }`.

2. **Ship SLA (48h)** — If order remains in `confirmed` for 48 hours without shipping, BullMQ `check-ship-sla` job fires: admin notified (event emitted), buyer sees message "Продавець затримує відправку" on order detail page.

3. **Auto-Confirm Delivery (72h)** — If order remains in `delivered` for 72 hours without buyer confirmation, BullMQ `auto-confirm-delivery` job fires: order status → `completed`, creates `order_events` record `{ type: 'auto_completed', data: { reason: 'Автоматично підтверджено отримання через 72 години' } }`.

4. **Order State Machine** — Only valid transitions allowed. Invalid transitions throw an error. Valid transitions:
   - `pending_payment` → `pending_confirmation` (payment success)
   - `pending_confirmation` → `confirmed` (seller confirms)
   - `pending_confirmation` → `rejected` (seller rejects)
   - `pending_confirmation` → `cancelled` (auto-cancel 24h / buyer cancel)
   - `confirmed` → `shipped` (seller ships)
   - `confirmed` → `cancelled` (admin cancel)
   - `shipped` → `in_transit` (НП tracking update)
   - `in_transit` → `delivered` (НП tracking update)
   - `delivered` → `completed` (buyer confirms / auto 72h)
   - Any active status → `dispute` (dispute opened)

5. **Buyer Cancel** — Buyer can cancel an order within 1 hour of `pending_confirmation` status. After 1 hour, cancel button is hidden. On cancel: refund via Monobank, stock restored, `order_events` record with `{ type: 'buyer_cancelled' }`.

6. **Event Sourcing Lite** — Every state transition writes an `order_events` record with type, data (JSONB), and timestamp. Every transition emits a typed event via the internal event bus.

7. **BullMQ Queues & Workers** — Three queues: `orders` (SLA checks, auto-actions), `delivery` (tracking polls), `inventory` (stock operations). Each queue has a dedicated worker file. Bull Board admin UI available at an admin route.

8. **Bull Board Admin** — Bull Board dashboard mounted at `(admin)/queues/page.tsx` showing all queues, jobs, statuses. Protected by admin role middleware.

## Tasks / Subtasks

- [ ] **Task 1: Order State Machine** (AC: #4)
  - [ ] Create `src/server/services/orderStateMachine.ts`
  - [ ] Define valid transitions map:

    ```typescript
    const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
      pending_payment: ["pending_confirmation"],
      pending_confirmation: ["confirmed", "rejected", "cancelled"],
      confirmed: ["shipped", "cancelled"],
      shipped: ["in_transit"],
      in_transit: ["delivered"],
      delivered: ["completed"],
      completed: [],
      rejected: [],
      cancelled: [],
    };

    // Dispute can be opened from any active status
    const ACTIVE_STATUSES: OrderStatus[] = [
      "pending_confirmation",
      "confirmed",
      "shipped",
      "in_transit",
      "delivered",
    ];
    ```

  - [ ] Implement `transitionOrder(orderId, fromStatus, toStatus, eventData, tx)`:

    ```typescript
    export async function transitionOrder(
      orderId: string,
      toStatus: OrderStatus,
      eventType: string,
      eventData: Record<string, unknown>,
      tx: DrizzleTransaction
    ) {
      // 1. Fetch current order status with FOR UPDATE lock
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update");

      if (!order) throw new Error("Order not found");

      // 2. Validate transition
      const allowed = VALID_TRANSITIONS[order.status] ?? [];
      const isDispute =
        toStatus === "dispute" && ACTIVE_STATUSES.includes(order.status);

      if (!allowed.includes(toStatus) && !isDispute) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Invalid transition: ${order.status} → ${toStatus}`,
        });
      }

      // 3. Update order status
      await tx
        .update(orders)
        .set({
          status: toStatus,
          updatedAt: new Date(),
        })
        .where(eq(orders.id, orderId));

      // 4. Create order_events record
      await tx.insert(orderEvents).values({
        orderId,
        type: eventType,
        data: eventData,
      });

      return order;
    }
    ```

  - [ ] All order transitions must go through this function (no direct status updates)

- [ ] **Task 2: Confirm SLA Job (24h Auto-Cancel)** (AC: #1, #6)
  - [ ] Schedule `check-confirm-sla` job when order enters `pending_confirmation`:
    ```typescript
    await ordersQueue.add(
      "check-confirm-sla",
      { orderId },
      {
        delay: 24 * 60 * 60 * 1000, // 24 hours
        jobId: `confirm-sla-${orderId}`,
        removeOnComplete: true,
        removeOnFail: { count: 5 },
      }
    );
    ```
  - [ ] Worker handler in `src/server/jobs/orders.worker.ts`:

    ```typescript
    if (job.name === "check-confirm-sla") {
      const { orderId } = job.data;
      await db.transaction(async (tx) => {
        const [order] = await tx
          .select()
          .from(orders)
          .where(
            and(
              eq(orders.id, orderId),
              eq(orders.status, "pending_confirmation")
            )
          )
          .for("update");

        if (!order) return; // Already confirmed/rejected/cancelled

        // Auto-cancel
        await transitionOrder(
          orderId,
          "cancelled",
          "auto_cancelled",
          {
            reason:
              "Автоматично скасовано: продавець не підтвердив протягом 24 годин",
          },
          tx
        );

        // Refund
        const payment = await tx.query.payments.findFirst({
          where: eq(payments.orderId, orderId),
        });
        if (payment) {
          await refundInvoice(payment.monobankInvoiceId);
          await tx.insert(paymentEvents).values({
            paymentId: payment.id,
            type: "refund_auto_cancel",
            data: { reason: "Seller did not confirm within 24h" },
          });
        }

        // Restore stock
        for (const item of order.items) {
          await restoreStock(item.listingId, item.quantity, tx);
        }
      });

      // Emit event (outside transaction)
      eventBus.emit("order.cancelled", { orderId, reason: "auto_cancel_24h" });
    }
    ```

  - [ ] Cancel job if order is confirmed/rejected before 24h:
    ```typescript
    await ordersQueue.remove(`confirm-sla-${orderId}`);
    ```

- [ ] **Task 3: Ship SLA Job (48h Warning)** (AC: #2)
  - [ ] `check-ship-sla` already scheduled in Story 5.2 (confirm flow)
  - [ ] Worker handler:

    ```typescript
    if (job.name === "check-ship-sla") {
      const { orderId, sellerId } = job.data;
      const [order] = await db
        .select()
        .from(orders)
        .where(
          and(
            eq(orders.id, orderId),
            eq(orders.status, "confirmed") // Only if still confirmed
          )
        );

      if (!order) return; // Already shipped or cancelled

      // Create order_events record
      await db.insert(orderEvents).values({
        orderId,
        type: "ship_sla_breached",
        data: { message: "Seller has not shipped within 48 hours" },
      });

      // Emit event for admin notification
      eventBus.emit("order.ship_sla_breached", { orderId, sellerId });
    }
    ```

  - [ ] In buyer order detail page: if `order_events` contains `ship_sla_breached` → show warning: "Продавець затримує відправку" (amber alert)
  - [ ] Cancel job when order is shipped (Story 5.3 handles this)

- [ ] **Task 4: Auto-Confirm Delivery (72h)** (AC: #3, #6)
  - [ ] Schedule `auto-confirm-delivery` when order transitions to `delivered`:
    ```typescript
    await ordersQueue.add(
      "auto-confirm-delivery",
      { orderId },
      {
        delay: 72 * 60 * 60 * 1000, // 72 hours
        jobId: `auto-confirm-${orderId}`,
        removeOnComplete: true,
      }
    );
    ```
  - [ ] Worker handler:
    ```typescript
    if (job.name === "auto-confirm-delivery") {
      const { orderId } = job.data;
      await db.transaction(async (tx) => {
        await transitionOrder(
          orderId,
          "completed",
          "auto_completed",
          {
            reason: "Автоматично підтверджено отримання через 72 години",
          },
          tx
        );
      });
      eventBus.emit("order.completed", { orderId, auto: true });
    }
    ```
  - [ ] Cancel job if buyer manually confirms receipt:
    ```typescript
    await ordersQueue.remove(`auto-confirm-${orderId}`);
    ```
  - [ ] Schedule this job in the delivery worker when НП tracking shows `delivered`

- [ ] **Task 5: Buyer Cancel Feature** (AC: #5)
  - [ ] Add `order.buyerCancel` tRPC mutation:

    ```typescript
    buyerCancel: protectedProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        return await ctx.db.transaction(async (tx) => {
          const [order] = await tx
            .select()
            .from(orders)
            .where(
              and(
                eq(orders.id, input.orderId),
                eq(orders.buyerId, ctx.session.user.id),
                eq(orders.status, "pending_confirmation")
              )
            )
            .for("update");

          if (!order) throw new TRPCError({ code: "NOT_FOUND" });

          // Check 1-hour window
          const hoursSinceCreation =
            (Date.now() - order.createdAt.getTime()) / (1000 * 60 * 60);
          if (hoursSinceCreation > 1) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "Скасування можливе лише протягом 1 години після оплати",
            });
          }

          // Cancel order
          await transitionOrder(
            input.orderId,
            "cancelled",
            "buyer_cancelled",
            {
              buyerId: ctx.session.user.id,
            },
            tx
          );

          // Refund
          const payment = await tx.query.payments.findFirst({
            where: eq(payments.orderId, input.orderId),
          });
          if (payment) {
            await refundInvoice(payment.monobankInvoiceId);
            await tx.insert(paymentEvents).values({
              paymentId: payment.id,
              type: "refund_buyer_cancel",
              data: { buyerId: ctx.session.user.id },
            });
          }

          // Restore stock
          const items = await tx.query.orderItems.findMany({
            where: eq(orderItems.orderId, input.orderId),
          });
          for (const item of items) {
            await restoreStock(item.listingId, item.quantity, tx);
          }

          // Cancel SLA jobs
          await ordersQueue.remove(`confirm-sla-${input.orderId}`);
        });

        eventBus.emit("order.cancelled", {
          orderId: input.orderId,
          reason: "buyer_cancel",
        });
      });
    ```

  - [ ] In buyer order detail: show "Скасувати замовлення" button only if:
    - `status === 'pending_confirmation'`
    - `createdAt` < 1 hour ago
  - [ ] Button variant: destructive outline
  - [ ] Confirmation dialog: "Скасувати замовлення?", "Вам буде повернено кошти.", "Так, скасувати" / "Ні"

- [ ] **Task 6: BullMQ Queue Setup & Workers** (AC: #7)
  - [ ] Update `src/server/jobs/queues.ts`:

    ```typescript
    import { Queue } from "bullmq";
    import { redis } from "~/server/lib/redis";

    export const ordersQueue = new Queue("orders", {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      },
    });

    export const deliveryQueue = new Queue("delivery", {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      },
    });

    export const inventoryQueue = new Queue("inventory", {
      connection: redis,
      defaultJobOptions: {
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      },
    });
    ```

  - [ ] Create `src/server/jobs/orders.worker.ts`:

    ```typescript
    import { Worker } from "bullmq";
    import { redis } from "~/server/lib/redis";

    export const ordersWorker = new Worker(
      "orders",
      async (job) => {
        switch (job.name) {
          case "check-confirm-sla":
            await handleConfirmSLA(job.data);
            break;
          case "check-ship-sla":
            await handleShipSLA(job.data);
            break;
          case "auto-confirm-delivery":
            await handleAutoConfirmDelivery(job.data);
            break;
          default:
            console.warn(`Unknown job: ${job.name}`);
        }
      },
      {
        connection: redis,
        concurrency: 5,
      }
    );
    ```

  - [ ] Create `src/server/jobs/delivery.worker.ts` (extend from Story 5.1):
    - Handle `poll-np-tracking` (repeatable, every 2h)
    - On НП status `delivered`: transition order, schedule auto-confirm
  - [ ] Create `src/server/jobs/inventory.worker.ts` (extend from Story 4.3):
    - Handle `release-stock-reservation`

- [ ] **Task 7: Buyer Confirm Receipt** (AC: #3)
  - [ ] Add `order.confirmReceipt` tRPC mutation:

    ```typescript
    confirmReceipt: protectedProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        await ctx.db.transaction(async (tx) => {
          const [order] = await tx
            .select()
            .from(orders)
            .where(
              and(
                eq(orders.id, input.orderId),
                eq(orders.buyerId, ctx.session.user.id),
                eq(orders.status, "delivered")
              )
            )
            .for("update");

          if (!order) throw new TRPCError({ code: "NOT_FOUND" });

          await transitionOrder(
            input.orderId,
            "completed",
            "buyer_confirmed",
            {
              buyerId: ctx.session.user.id,
            },
            tx
          );
        });

        // Cancel auto-confirm job
        await ordersQueue.remove(`auto-confirm-${input.orderId}`);

        eventBus.emit("order.completed", {
          orderId: input.orderId,
          auto: false,
        });
      });
    ```

  - [ ] In buyer order detail: show "Підтвердити отримання" button when `status === 'delivered'`
  - [ ] Button variant: primary (green)
  - [ ] After confirm: status badge updates to "Отримано" (muted)

- [ ] **Task 8: Ship SLA Warning in Buyer UI** (AC: #2)
  - [ ] In `src/app/(buyer)/orders/[orderId]/page.tsx`:
    - Check if `order_events` contains event with type `ship_sla_breached`
    - If yes: show amber alert bar: "⚠️ Продавець затримує відправку. Ми повідомили адміністрацію."
  - [ ] Style: amber background, warning icon, text in muted-foreground

- [ ] **Task 9: Bull Board Admin UI** (AC: #8)
  - [ ] Install Bull Board:
    ```bash
    pnpm add @bull-board/api @bull-board/nextjs
    ```
  - [ ] Create `src/app/(admin)/queues/page.tsx`:

    ```typescript
    // Or use Next.js API route approach
    import { createBullBoard } from "@bull-board/api";
    import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
    import { NextAdapter } from "@bull-board/nextjs";
    import {
      ordersQueue,
      deliveryQueue,
      inventoryQueue,
    } from "~/server/jobs/queues";

    const { serverAdapter } = createBullBoard({
      queues: [
        new BullMQAdapter(ordersQueue),
        new BullMQAdapter(deliveryQueue),
        new BullMQAdapter(inventoryQueue),
      ],
      serverAdapter: new NextAdapter("/admin/queues"),
    });
    ```

  - [ ] Protect with admin role middleware
  - [ ] Accessible at `/admin/queues`

- [ ] **Task 10: Event Bus Extensions** (AC: #6)
  - [ ] Extend event types in `src/server/events/types.ts`:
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
      "order.completed": { orderId: string; auto: boolean };
      "order.rejected": { orderId: string; sellerId: string };
      "order.ship_sla_breached": { orderId: string; sellerId: string };
      "order.seller_reminded": { orderId: string; buyerId: string };
    }
    ```
  - [ ] Register listeners for future notification stories (placeholder):

    ```typescript
    // src/server/events/listeners.ts
    import { eventBus } from "./bus";

    export function registerEventListeners() {
      eventBus.on("order.created", async (data) => {
        // TODO: Send notification to seller (Story N.x)
        console.log("[event] order.created", data.orderId);
      });

      eventBus.on("order.cancelled", async (data) => {
        // TODO: Send notification to buyer/seller
        console.log("[event] order.cancelled", data.orderId);
      });

      // ... other listeners
    }
    ```

  - [ ] Call `registerEventListeners()` on app startup

- [ ] **Task 11: Refactor Existing Code to Use State Machine** (AC: #4, #6)
  - [ ] Update Story 4.3 webhook handler: use `transitionOrder()` instead of direct status update
  - [ ] Update Story 5.2 confirm/reject: use `transitionOrder()`
  - [ ] Update Story 5.3 ship: use `transitionOrder()`
  - [ ] Update Story 5.1 tracking worker: use `transitionOrder()` for `in_transit` and `delivered`
  - [ ] Ensure all transitions are atomic (within Drizzle transactions)

- [ ] **Task 12: Verification** (AC: all)
  - [ ] 24h confirm SLA: order auto-cancelled, refund initiated, stock restored
  - [ ] 48h ship SLA: admin notified, buyer sees warning
  - [ ] 72h delivery auto-confirm: order completed automatically
  - [ ] State machine: invalid transitions rejected with error
  - [ ] Buyer cancel: works within 1 hour, blocked after
  - [ ] Buyer confirm receipt: manual confirmation works
  - [ ] All transitions create order_events records
  - [ ] All transitions emit typed events
  - [ ] Bull Board accessible at admin route
  - [ ] All BullMQ workers running without errors
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Order State Machine Diagram

```
                    ┌──────────────┐
                    │pending_payment│
                    └──────┬───────┘
                           │ payment success
                    ┌──────▼────────────┐
              ┌─────│pending_confirmation│─────┐
              │     └──────┬────────────┘     │
         seller rejects    │ seller confirms   │ 24h timeout / buyer cancel
              │     ┌──────▼───────┐          │
              │     │  confirmed   │          │
              │     └──────┬───────┘          │
              │            │ seller ships      │
              │     ┌──────▼───────┐          │
              │     │   shipped    │          │
              │     └──────┬───────┘          │
              │            │ НП tracking       │
              │     ┌──────▼───────┐          │
              │     │  in_transit  │          │
              │     └──────┬───────┘          │
              │            │ НП delivered      │
              │     ┌──────▼───────┐          │
              │     │  delivered   │          │
              │     └──────┬───────┘          │
              │            │ buyer confirm     │
              │            │ / 72h auto        │
              │     ┌──────▼───────┐          │
              │     │  completed   │          │
              │     └──────────────┘          │
              │                               │
        ┌─────▼────┐                  ┌───────▼──────┐
        │ rejected  │                  │  cancelled   │
        └──────────┘                  └──────────────┘

        Any active status ──→ dispute
```

### SLA Timing Summary

| Trigger                     | From Status            | Delay | Action                               |
| --------------------------- | ---------------------- | ----- | ------------------------------------ |
| `check-confirm-sla`         | `pending_confirmation` | 24h   | Auto-cancel + refund + stock restore |
| `check-ship-sla`            | `confirmed`            | 48h   | Admin notify + buyer warning         |
| `auto-confirm-delivery`     | `delivered`            | 72h   | Auto-complete order                  |
| `release-stock-reservation` | `pending_payment`      | 15min | Release reserved stock               |

### Job Cancellation Matrix

| When                   | Cancel Job                |
| ---------------------- | ------------------------- |
| Order confirmed        | `confirm-sla-{orderId}`   |
| Order rejected         | `confirm-sla-{orderId}`   |
| Buyer cancels          | `confirm-sla-{orderId}`   |
| Order shipped          | `ship-sla-{orderId}`      |
| Buyer confirms receipt | `auto-confirm-{orderId}`  |
| Payment succeeds       | `stock-release-{orderId}` |

### Worker Startup

Workers should be started as a separate process or in a custom server:

```typescript
// scripts/workers.ts
import { ordersWorker } from "~/server/jobs/orders.worker";
import { deliveryWorker } from "~/server/jobs/delivery.worker";
import { inventoryWorker } from "~/server/jobs/inventory.worker";
import { registerEventListeners } from "~/server/events/listeners";

// Register event listeners
registerEventListeners();

console.log("Workers started:");
console.log("  - orders worker");
console.log("  - delivery worker");
console.log("  - inventory worker");

// Graceful shutdown
process.on("SIGTERM", async () => {
  await ordersWorker.close();
  await deliveryWorker.close();
  await inventoryWorker.close();
  process.exit(0);
});
```

```json
// package.json
{
  "scripts": {
    "workers": "tsx scripts/workers.ts"
  }
}
```

### Anti-Patterns to Avoid

1. **Never update order status directly** — Always use `transitionOrder()` state machine function.
2. **Never forget to cancel SLA jobs** — Every state transition should check and cancel relevant pending jobs.
3. **Never run SLA actions without re-checking current status** — Job handler must verify the order is still in the expected status (it may have been resolved between scheduling and execution).
4. **Never run refund outside a transaction** — Refund initiation should be atomic with status update and stock restore.
5. **Never emit events inside transactions** — Emit after transaction commits to avoid emitting for rolled-back operations.
6. **Never allow buyer cancel after 1 hour** — Hard limit, checked server-side with precise timestamp comparison.
7. **Never schedule duplicate SLA jobs** — Use deterministic `jobId` (e.g., `confirm-sla-${orderId}`) to prevent duplicates.
8. **Never skip the FOR UPDATE lock** — State transitions must lock the order row to prevent race conditions.

### Dependencies

- **New:** `@bull-board/api`, `@bull-board/nextjs` (Bull Board admin UI)
- **Existing:** BullMQ, Drizzle, tRPC, ioredis, Monobank client
- **Depends on:** Story 4.3 (orders/payments schemas, Monobank refund, stock service, event bus), Story 5.1 (tracking worker), Story 5.2 (confirm/reject flows), Story 5.3 (ship flow)

### File Structure

```
src/server/services/orderStateMachine.ts   — state machine + transitionOrder
src/server/jobs/queues.ts                  — queue definitions (update)
src/server/jobs/orders.worker.ts           — orders queue worker
src/server/jobs/delivery.worker.ts         — delivery queue worker (update)
src/server/jobs/inventory.worker.ts        — inventory queue worker (update)
src/server/events/types.ts                 — extended event types
src/server/events/listeners.ts             — event listener registration
src/server/api/routers/order.ts            — buyerCancel, confirmReceipt mutations
src/app/(admin)/queues/page.tsx            — Bull Board admin UI
scripts/workers.ts                         — worker startup script
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
