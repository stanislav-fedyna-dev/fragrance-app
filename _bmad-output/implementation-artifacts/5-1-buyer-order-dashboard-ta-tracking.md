# Story 5.1: Buyer Order Dashboard та Tracking

Status: ready-for-dev

## Story

As a **buyer**,
I want to view all my orders with current statuses and track shipments with Nova Poshta tracking information inline,
so that I can stay informed about my purchases without leaving the app.

## Acceptance Criteria

1. **Orders List Page** — Route `(buyer)/orders/page.tsx` displays a list of OrderCard components. Each card shows: order number, product image (thumbnail) + name, seller name, order date, status badge, total amount in UAH. Sorted by date descending (newest first).

2. **OrderCard Component** — Compact card with: left — product image (48x48 rounded), center — product name (truncated), seller name (muted), order date formatted "dd.MM.yyyy", right — OrderStatusBadge + total amount. Clickable, navigates to order detail.

3. **Order Detail Page** — Route `(buyer)/orders/[orderId]/page.tsx` shows full order details: product info (image, name, volume, quantity, price), seller info, delivery address (city + НП department), OrderTimeline with timestamps, ТТН number (if shipped), Nova Poshta tracking info (if available), total breakdown (items + delivery + total).

4. **OrderTimeline Component** — Vertical timeline showing order lifecycle steps with timestamps. Steps: "Оплачено" → "Очікує підтвердження" → "Підтверджено" → "Відправлено" → "В дорозі" → "Доставлено" → "Отримано". Only completed steps have timestamps; future steps are grayed out.

5. **TrackingInfo Component** — Displays Nova Poshta tracking data: current parcel location, estimated delivery date, destination НП department address. Data refreshed via BullMQ `poll-np-tracking` cron job (not real-time polling from client).

6. **OrderStatusBadge Component** — Color-coded status badges:
   - "Очікує підтвердження" — amber background
   - "Підтверджено" — blue background
   - "Відправлено" — green background
   - "В дорозі" — green background
   - "Доставлено" — emerald background
   - "Отримано" — muted/gray background
   - "Скасовано" — red background
   - "Спір" — red background

7. **Seller Reminder** — If order has been in `pending_confirmation` status for more than 12 hours, a "Нагадати продавцю" button appears on the order detail page. Button triggers a single reminder action (one-time, prevents spam). After clicking: button becomes disabled with text "Нагадування надіслано".

8. **Empty State** — When buyer has no orders, show illustration + "У вас ще немає замовлень" + "Перейти до каталогу" CTA button linking to listings.

9. **Loading States** — Skeleton loaders for OrderCard list (3 skeleton cards) and order detail page while data fetches.

10. **Tracking Refresh** — Nova Poshta tracking data is polled by BullMQ cron job `poll-np-tracking` every 2 hours for active shipments (status: shipped, in_transit). Results cached in `orders.tracking_data` JSONB column.

## Tasks / Subtasks

- [ ] **Task 1: OrderStatusBadge Component** (AC: #6)
  - [ ] Create `src/components/order/OrderStatusBadge.tsx`
  - [ ] Props: `{ status: OrderStatus }`
  - [ ] Status-to-label mapping (Ukrainian):
    ```typescript
    const statusLabels: Record<OrderStatus, string> = {
      pending_payment: "Очікує оплати",
      pending_confirmation: "Очікує підтвердження",
      confirmed: "Підтверджено",
      shipped: "Відправлено",
      in_transit: "В дорозі",
      delivered: "Доставлено",
      completed: "Отримано",
      cancelled: "Скасовано",
      rejected: "Відхилено",
      dispute: "Спір",
    };
    ```
  - [ ] Status-to-color mapping using shadcn Badge variants + custom colors:
    - pending_confirmation → `bg-amber-100 text-amber-800`
    - confirmed → `bg-blue-100 text-blue-800`
    - shipped, in_transit → `bg-green-100 text-green-800`
    - delivered → `bg-emerald-100 text-emerald-800`
    - completed → `bg-muted text-muted-foreground`
    - cancelled, rejected, dispute → `bg-red-100 text-red-800`
  - [ ] Use shadcn Badge component as base

- [ ] **Task 2: OrderCard Component** (AC: #2)
  - [ ] Create `src/components/order/OrderCard.tsx`
  - [ ] Props: `{ order: OrderSummary }` where OrderSummary includes: id, orderNumber, productImage, productName, sellerName, createdAt, status, totalAmount
  - [ ] Layout: flex row — image left (48x48, rounded, object-cover), info center (name truncated, seller muted, date), status + amount right
  - [ ] Wrap in `<Link href={/orders/${order.id}}>` for navigation
  - [ ] Date format: `dd.MM.yyyy` via `date-fns/format`
  - [ ] Amount via `formatUAH(order.totalAmount)`
  - [ ] Hover state: subtle background change

- [ ] **Task 3: Orders List Page** (AC: #1, #8, #9)
  - [ ] Create `src/app/(buyer)/orders/page.tsx`
  - [ ] Page title: "Мої замовлення"
  - [ ] Fetch orders via tRPC: `order.getMyOrders` (buyer's orders, sorted by createdAt desc)
  - [ ] Render list of OrderCard components
  - [ ] Empty state: illustration + "У вас ще немає замовлень" + Button "Перейти до каталогу" → `/`
  - [ ] Loading state: 3 Skeleton cards (matching OrderCard dimensions)
  - [ ] Pagination: infinite scroll or "Завантажити ще" button (cursor-based)

- [ ] **Task 4: OrderTimeline Component** (AC: #4)
  - [ ] Create `src/components/order/OrderTimeline.tsx`
  - [ ] Props: `{ events: OrderEvent[], currentStatus: OrderStatus }`
  - [ ] Vertical timeline with connected dots/lines
  - [ ] Each step: dot (filled if completed, hollow if pending), label, timestamp (if completed)
  - [ ] Timeline steps derived from `order_events` records
  - [ ] Step labels (Ukrainian):
    - `order_created` → "Замовлення оплачено"
    - `order_confirmed` → "Продавець підтвердив"
    - `order_shipped` → "Відправлено" + ТТН number
    - `order_in_transit` → "В дорозі"
    - `order_delivered` → "Доставлено у відділення"
    - `order_completed` → "Отримано"
  - [ ] Current step highlighted (larger dot, bold text)
  - [ ] Future steps: gray, no timestamp, dashed line connector

- [ ] **Task 5: TrackingInfo Component** (AC: #5, #10)
  - [ ] Create `src/components/order/TrackingInfo.tsx`
  - [ ] Props: `{ trackingData: NPTrackingData | null, ttn: string | null }`
  - [ ] If no TTN: don't render
  - [ ] If TTN but no tracking data yet: show "Відстеження поки недоступне" muted text
  - [ ] Display when data available:
    - Current location: "Місцезнаходження: {city}, {department}"
    - Status: mapped НП status to Ukrainian
    - Estimated delivery: "Орієнтовна доставка: {date}"
    - Department address: "Адреса відділення: {address}"
  - [ ] Card-style container with shipping truck icon

- [ ] **Task 6: Order Detail Page** (AC: #3, #7)
  - [ ] Create `src/app/(buyer)/orders/[orderId]/page.tsx`
  - [ ] Fetch order via tRPC: `order.getById` (with events, payment, tracking)
  - [ ] Verify order belongs to authenticated buyer (server-side)
  - [ ] Layout sections:
    - Back link: "← Мої замовлення"
    - Order header: "Замовлення #{orderNumber}" + OrderStatusBadge + date
    - Product section: image, name, volume, qty × price, subtotal
    - Delivery section: "Доставка", city + НП department, delivery cost
    - Total: "Всього: {formatUAH(totalAmount)}"
    - OrderTimeline
    - TrackingInfo (if shipped)
    - Seller Reminder button (if applicable, see Task 7)
  - [ ] Loading: full-page skeleton
  - [ ] Not found: redirect to orders list with toast "Замовлення не знайдено"

- [ ] **Task 7: Seller Reminder Feature** (AC: #7)
  - [ ] Add `reminder_sent_at` nullable timestamp column to `orders` table (migration)
  - [ ] In order detail page: if `status === 'pending_confirmation'` AND `createdAt` < 12 hours ago AND `reminderSentAt` is null → show "Нагадати продавцю" button
  - [ ] tRPC mutation: `order.remindSeller`:
    - Validate: order belongs to buyer, status is pending_confirmation, 12+ hours elapsed, no prior reminder
    - Set `reminder_sent_at = now()`
    - Create `order_events` record: `{ type: 'seller_reminded', data: { buyerId } }`
    - Emit `order.seller_reminded` event (triggers notification in future story)
  - [ ] After click: button shows "Нагадування надіслано" (disabled, muted)
  - [ ] Optimistic update via tRPC mutation

- [ ] **Task 8: tRPC Order Router** (AC: #1, #3, #7)
  - [ ] Create `src/server/api/routers/order.ts`
  - [ ] `order.getMyOrders` — query, returns buyer's orders with first product image, seller name, sorted desc
    ```typescript
    getMyOrders: protectedProcedure
      .input(
        z.object({
          cursor: z.string().uuid().optional(),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch orders where buyer_id = ctx.session.user.id
        // Join first order_item + listing for image/name
        // Join seller user for name
        // Cursor-based pagination on created_at
      });
    ```
  - [ ] `order.getById` — query, returns full order with items, events, payment, tracking
  - [ ] `order.remindSeller` — mutation (see Task 7)
  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 9: BullMQ Tracking Poll Job** (AC: #10)
  - [ ] Add `tracking_data` JSONB column to `orders` table (migration)
  - [ ] Add `ttn` text column to `orders` table if not present
  - [ ] Create BullMQ repeatable job `poll-np-tracking` in `delivery` queue:

    ```typescript
    // src/server/jobs/delivery.worker.ts
    import { Worker } from "bullmq";

    const deliveryWorker = new Worker(
      "delivery",
      async (job) => {
        if (job.name === "poll-np-tracking") {
          // 1. Fetch all orders with status shipped/in_transit and ttn
          // 2. For each: call Nova Poshta tracking API
          // 3. Update orders.tracking_data with response
          // 4. If NP status = delivered → update order status to delivered
          //    + create order_events record + emit event
        }
      },
      { connection: redis }
    );
    ```

  - [ ] Schedule: every 2 hours (`repeat: { every: 2 * 60 * 60 * 1000 }`)
  - [ ] Skip orders already in delivered/completed/cancelled status
  - [ ] Auto-transition: if NP reports delivered → update order status

- [ ] **Task 10: Verification** (AC: all)
  - [ ] Orders list: shows buyer's orders sorted by date desc
  - [ ] Empty state: displayed when no orders
  - [ ] Order detail: shows all sections, timeline, tracking
  - [ ] Status badges: correct colors for all statuses
  - [ ] Seller reminder: appears after 12h, one-time only
  - [ ] Tracking info: displays NP data when available
  - [ ] Loading skeletons render properly
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Order Type Definitions

```typescript
// src/types/order.ts
export interface OrderSummary {
  id: string;
  orderNumber: string;
  productImage: string | null;
  productName: string;
  sellerName: string;
  createdAt: Date;
  status: OrderStatus;
  totalAmount: number; // kopiykas
}

export interface OrderDetail extends OrderSummary {
  items: OrderItemDetail[];
  deliveryCity: string;
  deliveryDepartment: string;
  deliveryCost: number; // kopiykas
  events: OrderEvent[];
  ttn: string | null;
  trackingData: NPTrackingData | null;
  reminderSentAt: Date | null;
  payment: {
    status: PaymentStatus;
    amount: number;
  };
}

export interface OrderItemDetail {
  id: string;
  listingId: string;
  productName: string;
  productImage: string | null;
  volumeMl: number;
  quantity: number;
  priceAtPurchase: number; // kopiykas
}

export interface OrderEvent {
  id: string;
  type: string;
  data: Record<string, unknown>;
  createdAt: Date;
}

export interface NPTrackingData {
  currentCity: string;
  currentDepartment: string;
  status: string;
  statusDescription: string;
  estimatedDeliveryDate: string;
  departmentAddress: string;
}
```

### Date Formatting

```typescript
import { format } from "date-fns";
import { uk } from "date-fns/locale";

// Order date: "09.02.2026"
format(order.createdAt, "dd.MM.yyyy");

// Timeline timestamp: "9 лют 2026, 14:30"
format(event.createdAt, "d MMM yyyy, HH:mm", { locale: uk });

// Estimated delivery: "11–13 лютого"
// Calculate 3-5 business days from ship date
```

### OrderTimeline Styling

```typescript
// Vertical timeline with Tailwind
// Each step: flex row with dot + line + content
<div className="relative pl-8">
  {steps.map((step, i) => (
    <div key={step.type} className="relative pb-8 last:pb-0">
      {/* Vertical line */}
      {i < steps.length - 1 && (
        <div className={cn(
          "absolute left-[11px] top-6 h-full w-0.5",
          step.completed ? "bg-green-500" : "bg-muted border-dashed"
        )} />
      )}
      {/* Dot */}
      <div className={cn(
        "absolute left-0 top-1 h-6 w-6 rounded-full border-2 flex items-center justify-center",
        step.completed ? "bg-green-500 border-green-500" : "bg-white border-muted",
        step.current && "ring-4 ring-green-100"
      )}>
        {step.completed && <CheckIcon className="h-3 w-3 text-white" />}
      </div>
      {/* Content */}
      <div>
        <p className={cn("font-medium", !step.completed && "text-muted-foreground")}>
          {step.label}
        </p>
        {step.timestamp && (
          <p className="text-sm text-muted-foreground">
            {format(step.timestamp, 'd MMM yyyy, HH:mm', { locale: uk })}
          </p>
        )}
      </div>
    </div>
  ))}
</div>
```

### Cursor-Based Pagination

```typescript
// tRPC query with cursor pagination
const orders = await tx.query.orders.findMany({
  where: and(
    eq(orders.buyerId, ctx.session.user.id),
    input.cursor ? lt(orders.createdAt, input.cursor) : undefined
  ),
  orderBy: [desc(orders.createdAt)],
  limit: input.limit + 1, // fetch one extra to determine hasMore
  with: {
    items: { limit: 1, with: { listing: true } },
  },
});

const hasMore = orders.length > input.limit;
if (hasMore) orders.pop();

return {
  orders: orders.map(mapToOrderSummary),
  nextCursor: hasMore ? orders[orders.length - 1]?.createdAt : undefined,
};
```

### Anti-Patterns to Avoid

1. **Never poll tracking from the client** — Use BullMQ cron job to poll NP and cache in DB. Client reads cached data.
2. **Never show raw NP status codes** — Map all statuses to Ukrainian human-readable labels.
3. **Never allow multiple reminders** — One reminder per order, checked both client and server side.
4. **Never expose other buyers' orders** — Always filter by `buyer_id = session.user.id` server-side.
5. **Never fetch all orders at once** — Use cursor-based pagination.
6. **Never format dates in English** — Use `date-fns` with `uk` locale.

### Dependencies

- **New:** `date-fns` (date formatting)
- **Existing:** shadcn/ui (Badge, Card, Skeleton, Button), tRPC, Drizzle, BullMQ
- **Depends on:** Story 4.3 (orders/payments schemas), Story 4.4 (checkout flow), Story 3.x (Nova Poshta tracking API)

### Database Changes

```typescript
// Add to orders table
ttn: text('ttn'),
trackingData: jsonb('tracking_data').$type<NPTrackingData>(),
reminderSentAt: timestamp('reminder_sent_at'),
```

### File Structure

```
src/components/order/OrderStatusBadge.tsx
src/components/order/OrderCard.tsx
src/components/order/OrderTimeline.tsx
src/components/order/TrackingInfo.tsx
src/app/(buyer)/orders/page.tsx
src/app/(buyer)/orders/[orderId]/page.tsx
src/server/api/routers/order.ts
src/server/jobs/delivery.worker.ts
src/types/order.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
