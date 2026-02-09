# Story 5.2: Seller Order Management

Status: ready-for-dev

## Story

As a **seller**,
I want to view incoming orders, confirm or reject them, and see my sales statistics,
so that I can manage my fragrance business efficiently and respond to buyers promptly.

## Acceptance Criteria

1. **Seller Orders List** — Route `(seller)/orders/page.tsx` displays an OrderRow table with columns: #ID, product name + buyer name + НП department, status badge, amount (UAH), date. "Нові" orders (pending_confirmation) highlighted and pinned to top.

2. **OrderRow Table** — Responsive table (table on desktop, stacked cards on mobile). Columns: order number, product info (image thumb + name + buyer name + НП address truncated), OrderStatusBadge, amount formatted from kopiykas, date formatted "dd.MM.yyyy". Clickable rows navigate to order detail.

3. **New Orders Highlight** — Orders with status `pending_confirmation` have a left amber border and "Нове" label. They appear at the top of the list, sorted by creation date ascending (oldest first to encourage prompt action). Other orders sorted by date descending.

4. **Seller Order Detail** — Route `(seller)/orders/[orderId]/page.tsx` shows full order info: product details, buyer's НП delivery address (city + department + full address), order timeline, OrderActionBar with action buttons.

5. **OrderActionBar — Confirm** — Primary button "Підтвердити замовлення" (green). On click: order status → `confirmed`, creates `order_events` record `{ type: 'order_confirmed' }`, emits `order.confirmed` event, schedules BullMQ `check-ship-sla` delayed job (48 hours). Buyer notified (future story).

6. **OrderActionBar — Reject** — Destructive button "Відхилити замовлення" (red) with confirmation dialog. On confirm: order status → `rejected`, auto-refund initiated via Monobank API, stock restored (reserved_stock decremented, stock incremented), creates `order_events` record, emits `order.rejected` event. Buyer notified (future story).

7. **Reject Confirmation Dialog** — AlertDialog: "Відхилити замовлення?", body: "Покупцю буде автоматично повернено кошти. Цю дію неможливо скасувати.", buttons: "Скасувати" (secondary) / "Відхилити" (destructive).

8. **Sales Stats Dashboard** — Route `(seller)/dashboard/page.tsx` includes SalesStats component showing: total revenue (UAH), total orders count, period selector (7 днів / 30 днів / 90 днів). Stats recalculated on period change.

9. **Loading & Empty States** — Skeleton loaders for orders table. Empty state: "У вас ще немає замовлень" with illustration. Dashboard empty state: "Поки немає продажів".

## Tasks / Subtasks

- [ ] **Task 1: OrderRow Component** (AC: #2, #3)
  - [ ] Create `src/components/seller/OrderRow.tsx`
  - [ ] Props: `{ order: SellerOrderSummary }`
  - [ ] Desktop: table row with columns — #ID, product info, status badge, amount, date
  - [ ] Mobile: stacked card layout with same info
  - [ ] Product info cell: 40x40 thumbnail + product name (truncated) + buyer name (muted) + НП dept (muted, truncated)
  - [ ] New order highlight: left-4 border-amber-400 + "Нове" badge on status column
  - [ ] Clickable: navigate to `(seller)/orders/${order.id}`
  - [ ] Date format: `dd.MM.yyyy`
  - [ ] Amount: `formatUAH(order.totalAmount)`

- [ ] **Task 2: Seller Orders List Page** (AC: #1, #3, #9)
  - [ ] Create `src/app/(seller)/orders/page.tsx`
  - [ ] Page title: "Замовлення"
  - [ ] Fetch via tRPC: `sellerOrder.getMyOrders`
  - [ ] Sort: pending_confirmation orders first (asc by createdAt), then rest desc by createdAt
  - [ ] Desktop: render as HTML table with header row
  - [ ] Mobile: render as stacked cards
  - [ ] Use `useMediaQuery` to switch layout
  - [ ] Add tabs/filter: "Всі", "Нові", "Підтверджені", "Відправлені", "Завершені" using shadcn Tabs
  - [ ] Loading: skeleton table rows (5 rows)
  - [ ] Empty: illustration + "У вас ще немає замовлень"
  - [ ] Pagination: cursor-based, "Завантажити ще" button

- [ ] **Task 3: Seller Order Detail Page** (AC: #4)
  - [ ] Create `src/app/(seller)/orders/[orderId]/page.tsx`
  - [ ] Fetch via tRPC: `sellerOrder.getById`
  - [ ] Verify order belongs to authenticated seller (server-side)
  - [ ] Layout sections:
    - Back link: "← Замовлення"
    - Header: "Замовлення #{orderNumber}" + OrderStatusBadge + date
    - Product details: image, name, volume, qty × price
    - Buyer delivery info: "Доставка", city, НП department number + full address
    - Order total: items subtotal + delivery cost + total
    - OrderTimeline (reuse from Story 5.1)
    - OrderActionBar (if actionable)
  - [ ] Loading: full-page skeleton
  - [ ] Not found: redirect with toast "Замовлення не знайдено"

- [ ] **Task 4: OrderActionBar Component** (AC: #5, #6, #7)
  - [ ] Create `src/components/seller/OrderActionBar.tsx`
  - [ ] Props: `{ order: SellerOrderDetail, onConfirm, onReject }`
  - [ ] Show only when `status === 'pending_confirmation'`
  - [ ] Confirm button:
    - Label: "Підтвердити замовлення"
    - Variant: default (green/primary)
    - Loading state during mutation
    - On success: toast "Замовлення підтверджено" + refresh page data
  - [ ] Reject button:
    - Label: "Відхилити замовлення"
    - Variant: destructive
    - Opens AlertDialog before action
  - [ ] Reject AlertDialog:
    - Title: "Відхилити замовлення?"
    - Description: "Покупцю буде автоматично повернено кошти. Цю дію неможливо скасувати."
    - Cancel: "Скасувати"
    - Confirm: "Відхилити" (destructive)
    - Loading state on confirm button
  - [ ] For `confirmed` status: show info "Очікує відправки. Відправте протягом 48 годин."
  - [ ] For `shipped`+: no action bar, read-only

- [ ] **Task 5: Seller Order tRPC Router** (AC: #1, #4, #5, #6)
  - [ ] Create `src/server/api/routers/sellerOrder.ts`
  - [ ] `sellerOrder.getMyOrders` — query, seller's orders with buyer info:
    ```typescript
    getMyOrders: protectedProcedure
      .input(
        z.object({
          cursor: z.string().uuid().optional(),
          limit: z.number().int().min(1).max(50).default(20),
          status: z.enum([...orderStatuses]).optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        // Verify user is seller
        // Fetch orders where seller_id = ctx.session.user.id
        // If status filter: apply where clause
        // Sort: pending_confirmation first (asc), then rest (desc)
      });
    ```
  - [ ] `sellerOrder.getById` — query, full order with buyer delivery info
  - [ ] `sellerOrder.confirm` — mutation:
    ```typescript
    confirm: protectedProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Verify order belongs to seller, status = pending_confirmation
        // 2. Update order status to confirmed
        // 3. Create order_events: { type: 'order_confirmed', data: { sellerId } }
        // 4. Schedule check-ship-sla BullMQ job (48h delay)
        // 5. Emit order.confirmed event
        // 6. Return updated order
      });
    ```
  - [ ] `sellerOrder.reject` — mutation:
    ```typescript
    reject: protectedProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        return await ctx.db.transaction(async (tx) => {
          // 1. Verify order belongs to seller, status = pending_confirmation
          // 2. Update order status to rejected
          // 3. Initiate Monobank refund
          // 4. Restore stock: decrement reserved_stock, increment stock
          // 5. Create order_events: { type: 'order_rejected' }
          // 6. Create payment_events: { type: 'refund_initiated' }
          // 7. Emit order.rejected event
        });
      });
    ```
  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 6: Stock Restoration on Reject** (AC: #6)
  - [ ] Add `restoreStock(listingId, quantity, tx)` to `src/server/services/inventory.ts`:
    ```typescript
    export async function restoreStock(
      listingId: string,
      quantity: number,
      tx: DrizzleTransaction
    ) {
      await tx
        .update(listings)
        .set({
          stock: sql`${listings.stock} + ${quantity}`,
          reservedStock: sql`${listings.reservedStock} - ${quantity}`,
        })
        .where(eq(listings.id, listingId));
    }
    ```
  - [ ] Called within reject transaction after Monobank refund initiation

- [ ] **Task 7: BullMQ Ship SLA Job** (AC: #5)
  - [ ] In `sellerOrder.confirm` mutation: schedule delayed job:
    ```typescript
    await ordersQueue.add(
      "check-ship-sla",
      { orderId, sellerId: ctx.session.user.id },
      {
        delay: 48 * 60 * 60 * 1000, // 48 hours
        jobId: `ship-sla-${orderId}`,
        removeOnComplete: true,
      }
    );
    ```
  - [ ] Worker logic (Story 5.4 implements full handler): placeholder that logs warning
  - [ ] Job cancelled when order is shipped (Story 5.3)

- [ ] **Task 8: SalesStats Component** (AC: #8)
  - [ ] Create `src/components/seller/SalesStats.tsx`
  - [ ] Props: `{ sellerId: string }`
  - [ ] Period selector: tabs/select with "7 днів", "30 днів", "90 днів"
  - [ ] Display cards:
    - "Загальний дохід" — total revenue formatted UAH (sum of completed order amounts)
    - "Кількість замовлень" — count of orders in period
    - "Середній чек" — average order amount (total / count)
  - [ ] Fetch via tRPC: `sellerOrder.getSalesStats`
  - [ ] Loading: skeleton cards
  - [ ] Empty: "Поки немає продажів за обраний період"

- [ ] **Task 9: Sales Stats tRPC Procedure** (AC: #8)
  - [ ] Add `sellerOrder.getSalesStats` query:

    ```typescript
    getSalesStats: protectedProcedure
      .input(
        z.object({
          periodDays: z.enum(["7", "30", "90"]),
        })
      )
      .query(async ({ ctx, input }) => {
        const since = subDays(new Date(), Number(input.periodDays));
        const result = await ctx.db
          .select({
            totalRevenue: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`,
            orderCount: sql<number>`COUNT(*)::int`,
          })
          .from(orders)
          .where(
            and(
              eq(orders.sellerId, ctx.session.user.id),
              gte(orders.createdAt, since),
              inArray(orders.status, ["completed", "delivered"])
            )
          );

        return {
          totalRevenue: result[0]?.totalRevenue ?? 0,
          orderCount: result[0]?.orderCount ?? 0,
          averageOrder: result[0]?.orderCount
            ? Math.round(result[0].totalRevenue / result[0].orderCount)
            : 0,
        };
      });
    ```

- [ ] **Task 10: Seller Dashboard Page** (AC: #8)
  - [ ] Create or update `src/app/(seller)/dashboard/page.tsx`
  - [ ] Include SalesStats component at top
  - [ ] Below stats: recent orders preview (latest 5) with "Всі замовлення →" link
  - [ ] Quick action cards: "Нові замовлення ({count})" linking to filtered orders view

- [ ] **Task 11: Verification** (AC: all)
  - [ ] Orders list: shows seller's orders with correct sorting
  - [ ] New orders: highlighted with amber border, pinned to top
  - [ ] Order detail: shows buyer delivery info, action buttons
  - [ ] Confirm: status updates, event created, SLA job scheduled
  - [ ] Reject: confirmation dialog, refund initiated, stock restored
  - [ ] Sales stats: correct calculations for each period
  - [ ] Tab filtering works
  - [ ] Mobile layout: stacked cards
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Seller Order Types

```typescript
// src/types/seller-order.ts
export interface SellerOrderSummary {
  id: string;
  orderNumber: string;
  productImage: string | null;
  productName: string;
  buyerName: string;
  npDepartment: string; // "Відділення №5, вул. Хрещатик, 1"
  status: OrderStatus;
  totalAmount: number; // kopiykas
  createdAt: Date;
  isNew: boolean; // status === 'pending_confirmation'
}

export interface SellerOrderDetail extends SellerOrderSummary {
  items: OrderItemDetail[];
  buyerDeliveryCity: string;
  buyerDeliveryDepartment: string;
  buyerDeliveryAddress: string; // full НП address
  deliveryCost: number; // kopiykas
  events: OrderEvent[];
  ttn: string | null;
  payment: {
    id: string;
    monobankInvoiceId: string;
    status: PaymentStatus;
    amount: number;
  };
}

export interface SalesStats {
  totalRevenue: number; // kopiykas
  orderCount: number;
  averageOrder: number; // kopiykas
}
```

### Responsive Table / Card Pattern

```typescript
// src/components/seller/OrdersTable.tsx
'use client';

import { useMediaQuery } from '~/hooks/useMediaQuery';

export function OrdersTable({ orders }: { orders: SellerOrderSummary[] }) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-muted-foreground">
            <th className="pb-3 font-medium">№</th>
            <th className="pb-3 font-medium">Замовлення</th>
            <th className="pb-3 font-medium">Статус</th>
            <th className="pb-3 font-medium text-right">Сума</th>
            <th className="pb-3 font-medium text-right">Дата</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} layout="table" />
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <OrderRow key={order.id} order={order} layout="card" />
      ))}
    </div>
  );
}
```

### Refund via Monobank

```typescript
// Called within reject mutation
import { refundInvoice } from "~/server/lib/monobank";

// Full refund
await refundInvoice(payment.monobankInvoiceId);

// Monobank refund API:
// POST https://api.monobank.ua/api/merchant/invoice/cancel
// Body: { invoiceId, extRef?, amount? }
// Full refund if amount omitted
```

### Order Sorting Logic

```typescript
// SQL ordering: pending_confirmation first (ASC), then rest (DESC)
const result = await ctx.db
  .select()
  .from(orders)
  .where(eq(orders.sellerId, ctx.session.user.id))
  .orderBy(
    // pending_confirmation first
    sql`CASE WHEN ${orders.status} = 'pending_confirmation' THEN 0 ELSE 1 END`,
    // pending_confirmation: oldest first (act sooner)
    // others: newest first
    sql`CASE WHEN ${orders.status} = 'pending_confirmation'
        THEN EXTRACT(EPOCH FROM ${orders.createdAt})
        ELSE -EXTRACT(EPOCH FROM ${orders.createdAt})
    END`
  );
```

### Anti-Patterns to Avoid

1. **Never expose buyer's personal data beyond delivery info** — Only show name + НП delivery address. No email, phone, or other PII.
2. **Never allow confirm/reject without server-side ownership verification** — Always check `seller_id === session.user.id`.
3. **Never skip the confirmation dialog on reject** — Reject is destructive and triggers a refund. Always confirm.
4. **Never initiate refund without updating order status atomically** — Refund + status update + stock restore must be in one transaction.
5. **Never calculate revenue from pending/cancelled orders** — Only count `completed` and `delivered` orders in stats.
6. **Never use offset-based pagination** — Use cursor-based for consistent results when new orders arrive.

### Dependencies

- **New:** none
- **Existing:** shadcn/ui (Table, Tabs, Card, AlertDialog, Badge, Skeleton, Button), tRPC, Drizzle, BullMQ, date-fns
- **Depends on:** Story 4.3 (orders/payments schemas, Monobank refund), Story 5.1 (OrderStatusBadge, OrderTimeline components)

### File Structure

```
src/components/seller/OrderRow.tsx
src/components/seller/OrdersTable.tsx
src/components/seller/OrderActionBar.tsx
src/components/seller/SalesStats.tsx
src/app/(seller)/orders/page.tsx
src/app/(seller)/orders/[orderId]/page.tsx
src/app/(seller)/dashboard/page.tsx
src/server/api/routers/sellerOrder.ts
src/server/services/inventory.ts          — restoreStock addition
src/types/seller-order.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
