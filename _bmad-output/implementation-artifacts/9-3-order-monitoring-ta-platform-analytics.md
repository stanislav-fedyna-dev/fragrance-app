# Story 9.3: Order Monitoring та Platform Analytics

Status: ready-for-dev

## Story

As an **admin**,
I want to monitor all orders with advanced filters and SLA tracking, view platform analytics with charts, and export data as CSV,
so that I can identify operational issues quickly and make data-driven decisions about the marketplace.

## Acceptance Criteria

1. **Admin Orders List** — Route `(admin)/orders/page.tsx` displays all platform orders with columns: #id, date, buyer name, seller name, amount (UAH), status badge, SLA indicator. SLA violations highlighted in red.

2. **Order Filters** — Filters: status (multi-select), date range, seller (search), buyer (search), amount range (min/max), SLA status (all/on-track/approaching/violated). All filters combinable. Clear all button.

3. **Admin Order Detail** — Route `(admin)/orders/[orderId]/page.tsx` shows: full order timeline (all events), payment details (Monobank invoice status, amount, payment date), delivery tracking (ТТН, Nova Poshta status), communication log (if any).

4. **Analytics Dashboard** — Route `(admin)/analytics/page.tsx` with date range selector (default: last 30 days). Charts rendered using recharts library.

5. **GMV Chart** — Line chart showing GMV over time with daily/weekly/monthly granularity toggle. Y-axis in UAH, X-axis dates.

6. **Order Volume Chart** — Bar chart showing order count per day/week/month. Color-coded by status.

7. **Category Distribution** — Pie chart showing order distribution by fragrance category.

8. **Top Sellers Table** — Table of top 10 sellers by GMV in selected period. Columns: rank, seller name, orders count, GMV (UAH).

9. **Conversion Funnel** — Placeholder component for future implementation: "Воронка конверсії — Coming Soon" with muted styling.

10. **Dispute Rate Trend** — Line chart showing dispute rate (disputes / orders \* 100) over time.

11. **CSV Export** — "Експорт CSV" button available on every table and chart. Downloads a CSV file with filtered data. Filename format: `{report_name}_{date_from}_{date_to}.csv`.

12. **SLA Dashboard** — Section at top of orders page: orders approaching deadline (next 6h), past SLA (violations), avg confirmation time, avg shipping time. One-click filter: clicking a metric filters the orders list accordingly.

## Tasks / Subtasks

- [ ] **Task 1: Install recharts** (AC: #4)
  - [ ] `pnpm add recharts`
  - [ ] Verify recharts works with Next.js 15 RSC — recharts components must be used in Client Components ('use client')
  - [ ] Create wrapper components that are marked 'use client'

- [ ] **Task 2: Admin Orders List Page** (AC: #1, #2, #12)
  - [ ] Create `src/app/(admin)/orders/page.tsx`
  - [ ] Page title: "Моніторинг замовлень"
  - [ ] SLA Dashboard section at top (see Task 8)
  - [ ] Filters bar:
    ```typescript
    // Filter state
    interface OrderFilters {
      statuses: OrderStatus[]; // multi-select
      dateFrom?: Date;
      dateTo?: Date;
      sellerSearch?: string;
      buyerSearch?: string;
      amountMin?: number; // kopiykas
      amountMax?: number; // kopiykas
      slaStatus?: "all" | "on_track" | "approaching" | "violated";
    }
    ```
  - [ ] Status multi-select: shadcn MultiSelect or checkbox group with Ukrainian status labels
  - [ ] Date range: shadcn DatePicker range
  - [ ] Seller/buyer search: Input with debounce
  - [ ] Amount range: two inputs (UAH), converted to kopiykas
  - [ ] SLA status: Select (Всі / В нормі / Наближається / Порушено)
  - [ ] "Очистити фільтри" button resets all
  - [ ] tRPC query `admin.orders.getList`:
    ```typescript
    getList: adminProcedure
      .input(
        z.object({
          statuses: z.array(z.string()).optional(),
          dateFrom: z.date().optional(),
          dateTo: z.date().optional(),
          sellerSearch: z.string().optional(),
          buyerSearch: z.string().optional(),
          amountMin: z.number().int().optional(),
          amountMax: z.number().int().optional(),
          slaStatus: z
            .enum(["all", "on_track", "approaching", "violated"])
            .default("all"),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(100).default(20),
          sortBy: z.enum(["date", "amount", "status"]).default("date"),
          sortOrder: z.enum(["asc", "desc"]).default("desc"),
        })
      )
      .query(async ({ ctx, input }) => {
        // Build dynamic where clause
        // SLA status filter:
        //   on_track: sla_deadline > now() + 6h
        //   approaching: sla_deadline between now() and now() + 6h
        //   violated: sla_deadline < now() AND status in pending states
        // Join buyer, seller users
        // Return { orders, totalCount, totalPages }
      });
    ```
  - [ ] Table with sortable columns (click header to sort)
  - [ ] SLA indicator per row:
    - Green dot: on track
    - Yellow dot: approaching (< 6h remaining)
    - Red dot + red row bg: violated
  - [ ] Pagination: page numbers + prev/next

- [ ] **Task 3: Admin Order Detail Page** (AC: #3)
  - [ ] Create `src/app/(admin)/orders/[orderId]/page.tsx`
  - [ ] tRPC query `admin.orders.getById`:
    ```typescript
    getById: adminProcedure
      .input(z.object({ orderId: z.string().uuid() }))
      .query(async ({ ctx, input }) => {
        // Fetch order with:
        // - All order_events (full timeline)
        // - Payment details (monobank invoice status)
        // - Items with listing details
        // - Delivery info (TTN, tracking, NP status)
        // - Buyer + seller info
        // - Dispute info (if any)
      });
    ```
  - [ ] Layout sections:
    - **Замовлення #{orderNumber}** — status badge + date
    - **Хронологія** — full timeline of all order_events with timestamps, reuse OrderTimeline pattern from Story 5.1 extended with admin-specific events
    - **Деталі оплати** — Monobank invoice ID, payment status, amount, payment date, refund info if any
    - **Доставка** — TTN number, Nova Poshta tracking status, destination department
    - **Товари** — items table with product, qty, price
    - **Учасники** — buyer info (link to admin user page), seller info (link)
    - **Спір** — dispute summary if exists (link to admin dispute page)

- [ ] **Task 4: Analytics Dashboard Page** (AC: #4)
  - [ ] Create `src/app/(admin)/analytics/page.tsx`
  - [ ] Page title: "Аналітика платформи"
  - [ ] Date range selector at top: shadcn DatePicker range, default last 30 days
  - [ ] Quick presets: "7 днів", "30 днів", "90 днів", "Рік"
  - [ ] Granularity toggle: "День" / "Тиждень" / "Місяць"
  - [ ] Grid layout for charts: 2 columns on desktop, 1 on mobile
  - [ ] All charts and tables rendered as client components with 'use client'

- [ ] **Task 5: GMV Chart** (AC: #5)
  - [ ] Create `src/components/admin/charts/GmvChart.tsx` ('use client')
  - [ ] tRPC query `admin.analytics.getGmvData`:
    ```typescript
    getGmvData: adminProcedure
      .input(
        z.object({
          dateFrom: z.date(),
          dateTo: z.date(),
          granularity: z.enum(["daily", "weekly", "monthly"]),
        })
      )
      .query(async ({ ctx, input }) => {
        // SQL: SELECT date_trunc(granularity, created_at) as period,
        //        SUM(total_amount) as gmv
        //      FROM orders
        //      WHERE status IN ('completed', 'delivered', 'shipped')
        //        AND created_at BETWEEN dateFrom AND dateTo
        //      GROUP BY period ORDER BY period
        // Return array of { period: string, gmv: number }
      });
    ```
  - [ ] recharts LineChart:

    ```typescript
    'use client';
    import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

    export function GmvChart({ data }: { data: { period: string; gmv: number }[] }) {
      return (
        <Card>
          <CardHeader>
            <CardTitle>GMV</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis tickFormatter={(v) => formatUAH(v)} />
                <Tooltip formatter={(v: number) => formatUAH(v)} />
                <Line type="monotone" dataKey="gmv" stroke="hsl(var(--primary))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      );
    }
    ```

- [ ] **Task 6: Order Volume Chart** (AC: #6)
  - [ ] Create `src/components/admin/charts/OrderVolumeChart.tsx` ('use client')
  - [ ] tRPC query `admin.analytics.getOrderVolume`:
    ```typescript
    getOrderVolume: adminProcedure
      .input(
        z.object({
          dateFrom: z.date(),
          dateTo: z.date(),
          granularity: z.enum(["daily", "weekly", "monthly"]),
        })
      )
      .query(async ({ ctx, input }) => {
        // SELECT date_trunc(...) as period, COUNT(*) as count
        // GROUP BY period ORDER BY period
      });
    ```
  - [ ] recharts BarChart with bars colored by status group

- [ ] **Task 7: Category Distribution Chart** (AC: #7)
  - [ ] Create `src/components/admin/charts/CategoryChart.tsx` ('use client')
  - [ ] tRPC query `admin.analytics.getCategoryDistribution`:
    ```typescript
    getCategoryDistribution: adminProcedure
      .input(
        z.object({
          dateFrom: z.date(),
          dateTo: z.date(),
        })
      )
      .query(async ({ ctx, input }) => {
        // Join orders → order_items → listings → master_fragrances → categories
        // GROUP BY category, COUNT(*)
      });
    ```
  - [ ] recharts PieChart:

    ```typescript
    import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from 'recharts';

    const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))',
                     'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

    export function CategoryChart({ data }: { data: { name: string; value: number }[] }) {
      return (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%"
                 outerRadius={100} label>
              {data.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );
    }
    ```

- [ ] **Task 8: Top Sellers Table** (AC: #8)
  - [ ] Create `src/components/admin/charts/TopSellersTable.tsx`
  - [ ] tRPC query `admin.analytics.getTopSellers`:
    ```typescript
    getTopSellers: adminProcedure
      .input(
        z.object({
          dateFrom: z.date(),
          dateTo: z.date(),
          limit: z.number().int().min(1).max(20).default(10),
        })
      )
      .query(async ({ ctx, input }) => {
        // SELECT seller_id, u.name,
        //   COUNT(*) as order_count,
        //   SUM(total_amount) as gmv
        // FROM orders JOIN users u ON seller_id = u.id
        // WHERE created_at BETWEEN ... AND status IN (...)
        // GROUP BY seller_id, u.name
        // ORDER BY gmv DESC LIMIT 10
      });
    ```
  - [ ] shadcn Table:
    - Columns: #, Продавець, Замовлення, GMV (UAH)
    - Rank number with medal icons for top 3 (gold/silver/bronze)

- [ ] **Task 9: Conversion Funnel Placeholder** (AC: #9)
  - [ ] Create `src/components/admin/charts/ConversionFunnel.tsx`
  - [ ] Placeholder card:
    ```typescript
    export function ConversionFunnel() {
      return (
        <Card className="opacity-60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Воронка конверсії
              <Badge variant="outline">Coming Soon</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center h-[250px]">
            <p className="text-muted-foreground">
              Ця функція буде доступна найближчим часом
            </p>
          </CardContent>
        </Card>
      );
    }
    ```

- [ ] **Task 10: Dispute Rate Trend Chart** (AC: #10)
  - [ ] Create `src/components/admin/charts/DisputeRateChart.tsx` ('use client')
  - [ ] tRPC query `admin.analytics.getDisputeRate`:
    ```typescript
    getDisputeRate: adminProcedure
      .input(
        z.object({
          dateFrom: z.date(),
          dateTo: z.date(),
          granularity: z.enum(["daily", "weekly", "monthly"]),
        })
      )
      .query(async ({ ctx, input }) => {
        // For each period:
        //   order_count = COUNT(orders)
        //   dispute_count = COUNT(disputes)
        //   rate = (dispute_count / order_count) * 100
        // Return array of { period, rate, orderCount, disputeCount }
      });
    ```
  - [ ] recharts LineChart with percentage Y-axis
  - [ ] Tooltip shows: "Дата: ..., Спори: X з Y замовлень (Z%)"

- [ ] **Task 11: CSV Export** (AC: #11)
  - [ ] Create `src/lib/csv-export.ts`:

    ```typescript
    export function generateCSV(
      headers: string[],
      rows: (string | number)[][]
    ): string {
      const BOM = "\uFEFF"; // UTF-8 BOM for Excel Ukrainian support
      const headerLine = headers.join(",");
      const dataLines = rows.map((row) =>
        row
          .map((cell) => {
            const str = String(cell);
            // Escape commas and quotes
            if (str.includes(",") || str.includes('"') || str.includes("\n")) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(",")
      );
      return BOM + [headerLine, ...dataLines].join("\n");
    }

    export function downloadCSV(csv: string, filename: string) {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
    ```

  - [ ] tRPC queries for export — accept same filters but return all rows (no pagination):
    - `admin.orders.exportCSV` — returns all filtered orders as flat array
    - `admin.analytics.exportGmv`, `exportOrderVolume`, `exportTopSellers`
  - [ ] Export button on every table/chart:
    ```typescript
    <Button variant="outline" size="sm" onClick={handleExport}>
      <Download className="h-4 w-4 mr-2" />
      Експорт CSV
    </Button>
    ```
  - [ ] Filename format: `{report}_{dateFrom}_{dateTo}.csv`
    - Example: `orders_2026-01-01_2026-02-09.csv`
    - Example: `gmv_2026-01-10_2026-02-09.csv`

- [ ] **Task 12: SLA Dashboard** (AC: #12)
  - [ ] Create `src/components/admin/SlaDashboard.tsx`
  - [ ] tRPC query `admin.orders.getSlaStats`:

    ```typescript
    getSlaStats: adminProcedure.query(async ({ ctx }) => {
      const now = new Date();
      const sixHoursLater = new Date(now.getTime() + 6 * 60 * 60 * 1000);

      const [approaching, violated, avgConfirmation, avgShipping] =
        await Promise.all([
          // Orders with SLA deadline between now and +6h
          db
            .select({ count: count() })
            .from(orders)
            .where(
              and(
                inArray(orders.status, ["pending_confirmation"]),
                gte(orders.slaDeadline, now),
                lte(orders.slaDeadline, sixHoursLater)
              )
            ),
          // Orders past SLA deadline still in pending states
          db
            .select({ count: count() })
            .from(orders)
            .where(
              and(
                inArray(orders.status, ["pending_confirmation"]),
                lt(orders.slaDeadline, now)
              )
            ),
          // Avg time from created_at to confirmed_at
          db.execute(sql`
          SELECT AVG(EXTRACT(EPOCH FROM (confirmed_at - created_at)) / 3600)::numeric(10,1) as avg_hours
          FROM orders WHERE confirmed_at IS NOT NULL
            AND created_at > NOW() - INTERVAL '30 days'
        `),
          // Avg time from confirmed_at to shipped_at
          db.execute(sql`
          SELECT AVG(EXTRACT(EPOCH FROM (shipped_at - confirmed_at)) / 3600)::numeric(10,1) as avg_hours
          FROM orders WHERE shipped_at IS NOT NULL
            AND confirmed_at > NOW() - INTERVAL '30 days'
        `),
        ]);

      return {
        approachingDeadline: approaching[0]?.count ?? 0,
        violated: violated[0]?.count ?? 0,
        avgConfirmationHours: avgConfirmation.rows[0]?.avg_hours ?? 0,
        avgShippingHours: avgShipping.rows[0]?.avg_hours ?? 0,
      };
    });
    ```

  - [ ] Dashboard cards (4 columns):
    ```typescript
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <SlaCard
        title="Наближається дедлайн"
        value={stats.approachingDeadline}
        variant="warning"
        onClick={() => setSlaFilter('approaching')}
      />
      <SlaCard
        title="Порушено SLA"
        value={stats.violated}
        variant="danger"
        onClick={() => setSlaFilter('violated')}
      />
      <SlaCard
        title="Серед. час підтвердження"
        value={`${stats.avgConfirmationHours} год`}
        variant="info"
      />
      <SlaCard
        title="Серед. час відправки"
        value={`${stats.avgShippingHours} год`}
        variant="info"
      />
    </div>
    ```
  - [ ] Clicking "Наближається дедлайн" or "Порушено SLA" sets SLA filter on orders table

- [ ] **Task 13: Analytics tRPC Router** (AC: #4-#10)
  - [ ] Create `src/server/api/routers/admin/analytics.ts`
  - [ ] All queries use `adminProcedure`
  - [ ] Queries: `getGmvData`, `getOrderVolume`, `getCategoryDistribution`, `getTopSellers`, `getDisputeRate`
  - [ ] Export queries: `exportGmv`, `exportOrderVolume`, `exportTopSellers`
  - [ ] Register under `admin.analytics`

- [ ] **Task 14: Admin Orders tRPC Router** (AC: #1, #2, #3, #12)
  - [ ] Create `src/server/api/routers/admin/orders.ts`
  - [ ] Queries: `getList`, `getById`, `getSlaStats`, `exportCSV`
  - [ ] Register under `admin.orders`

- [ ] **Task 15: Verification** (AC: all)
  - [ ] Orders list displays with all columns, sortable
  - [ ] All filters work (status, date, seller, buyer, amount, SLA)
  - [ ] Filters combinable, clear all resets
  - [ ] Order detail shows full timeline, payment, delivery, dispute
  - [ ] SLA indicators: green/yellow/red per row
  - [ ] SLA dashboard metrics correct, click-to-filter works
  - [ ] GMV chart renders with granularity toggle
  - [ ] Order volume bar chart renders correctly
  - [ ] Category pie chart shows distribution
  - [ ] Top 10 sellers table sorted by GMV
  - [ ] Conversion funnel placeholder present
  - [ ] Dispute rate chart shows percentage trend
  - [ ] CSV export works on all tables/charts with correct filenames
  - [ ] CSV contains UTF-8 BOM for Ukrainian text in Excel
  - [ ] Date range selector defaults to 30 days, presets work
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### recharts with Next.js 15 RSC

recharts uses React context and refs internally, so all chart components MUST be Client Components:

```typescript
// src/components/admin/charts/GmvChart.tsx
'use client';

import { LineChart, Line, ... } from 'recharts';
// ...
```

The parent analytics page can be a Server Component that fetches data and passes it to Client Component chart wrappers:

```typescript
// src/app/(admin)/analytics/page.tsx (Server Component)
export default async function AnalyticsPage() {
  // Note: with tRPC + React Query, you'd use client-side fetching
  // So this page would just render the client chart components
  // and they handle their own data fetching via tRPC hooks
  return (
    <div>
      <h1>Аналітика платформи</h1>
      <AnalyticsDashboard /> {/* Client Component */}
    </div>
  );
}
```

### Chart Color Tokens

Use shadcn chart color CSS variables for consistent theming:

```typescript
const CHART_COLORS = {
  primary: "hsl(var(--chart-1))",
  secondary: "hsl(var(--chart-2))",
  tertiary: "hsl(var(--chart-3))",
  quaternary: "hsl(var(--chart-4))",
  quinary: "hsl(var(--chart-5))",
};
```

### Date Range Quick Presets

```typescript
import { subDays, subMonths, startOfDay } from "date-fns";

const datePresets = [
  { label: "7 днів", from: subDays(new Date(), 7) },
  { label: "30 днів", from: subDays(new Date(), 30) },
  { label: "90 днів", from: subDays(new Date(), 90) },
  { label: "Рік", from: subMonths(new Date(), 12) },
];
```

### SLA Status Calculation

```typescript
// Server-side SLA status determination
function getSlaStatus(order: { slaDeadline: Date | null; status: string }): 'on_track' | 'approaching' | 'violated' | 'none' {
  if (!order.slaDeadline) return 'none';
  if (!['pending_confirmation', 'confirmed'].includes(order.status)) return 'none';

  const now = Date.now();
  const deadline = order.slaDeadline.getTime();
  const sixHours = 6 * 60 * 60 * 1000;

  if (deadline < now) return 'violated';
  if (deadline < now + sixHours) return 'approaching';
  return 'on_track';
}

// SLA indicator component
function SlaIndicator({ status }: { status: 'on_track' | 'approaching' | 'violated' | 'none' }) {
  if (status === 'none') return null;

  const config = {
    on_track: { color: 'bg-green-500', label: 'В нормі' },
    approaching: { color: 'bg-yellow-500', label: 'Наближається' },
    violated: { color: 'bg-red-500', label: 'Порушено' },
  }[status];

  return (
    <div className="flex items-center gap-1.5">
      <div className={cn('h-2 w-2 rounded-full', config.color)} />
      <span className="text-xs">{config.label}</span>
    </div>
  );
}
```

### CSV Export with Filters

```typescript
// Export handler pattern
async function handleExportOrders() {
  const data = await trpc.admin.orders.exportCSV.fetch({
    ...currentFilters, // same filters as the current view
  });

  const headers = [
    "#",
    "Дата",
    "Покупець",
    "Продавець",
    "Сума (грн)",
    "Статус",
  ];
  const rows = data.orders.map((o) => [
    o.orderNumber,
    format(o.createdAt, "dd.MM.yyyy HH:mm"),
    o.buyerName,
    o.sellerName,
    (o.totalAmount / 100).toFixed(2),
    statusLabels[o.status],
  ]);

  const csv = generateCSV(headers, rows);
  const dateFrom = format(currentFilters.dateFrom, "yyyy-MM-dd");
  const dateTo = format(currentFilters.dateTo, "yyyy-MM-dd");
  downloadCSV(csv, `orders_${dateFrom}_${dateTo}.csv`);
}
```

### SQL Aggregation for Analytics

```typescript
// GMV query with date_trunc
const gmvData = await db.execute(sql`
  SELECT
    date_trunc(${input.granularity}, created_at)::date as period,
    SUM(total_amount) as gmv
  FROM orders
  WHERE created_at BETWEEN ${input.dateFrom} AND ${input.dateTo}
    AND status IN ('completed', 'delivered', 'shipped', 'in_transit')
  GROUP BY period
  ORDER BY period ASC
`);

// Category distribution
const categoryData = await db.execute(sql`
  SELECT
    c.name as category,
    COUNT(DISTINCT o.id) as order_count
  FROM orders o
  JOIN order_items oi ON oi.order_id = o.id
  JOIN listings l ON l.id = oi.listing_id
  JOIN master_fragrances mf ON mf.id = l.master_fragrance_id
  JOIN categories c ON c.id = mf.category_id
  WHERE o.created_at BETWEEN ${input.dateFrom} AND ${input.dateTo}
  GROUP BY c.name
  ORDER BY order_count DESC
`);
```

### Granularity Date Formatting

```typescript
import { format } from "date-fns";
import { uk } from "date-fns/locale";

function formatPeriod(
  date: string,
  granularity: "daily" | "weekly" | "monthly"
): string {
  const d = new Date(date);
  switch (granularity) {
    case "daily":
      return format(d, "dd.MM", { locale: uk });
    case "weekly":
      return `Тиж. ${format(d, "dd.MM", { locale: uk })}`;
    case "monthly":
      return format(d, "LLL yyyy", { locale: uk });
  }
}
```

### Anti-Patterns to Avoid

1. **Never render recharts in Server Components** — Always use 'use client' directive. RSC will error on recharts.
2. **Never fetch unlimited data for charts** — Always enforce date range. Max 1 year range.
3. **Never export CSV without UTF-8 BOM** — Excel won't display Ukrainian characters correctly without BOM (`\uFEFF`).
4. **Never calculate analytics in real-time for large date ranges** — Consider caching analytics queries in Redis with 5-minute TTL for ranges > 30 days.
5. **Never show raw kopiykas in charts** — Always convert to UAH for display using `(amount / 100).toFixed(2)`.
6. **Never hard-code chart dimensions** — Always use ResponsiveContainer from recharts for responsive charts.
7. **Never compute SLA stats without time zone awareness** — Use UTC for all SLA calculations. Display in user's timezone client-side.
8. **Never fetch all orders for CSV export at once for huge datasets** — Stream or batch if > 10,000 records. For MVP, limit to 10,000 with a warning.

### Dependencies

- **New:** `recharts` (charting library, works with RSC via 'use client' wrappers)
- **Existing:** shadcn/ui (Card, Table, DatePicker, Select, Button, Badge, Tabs), tRPC, Drizzle, date-fns
- **Depends on:** Story 9.1 (admin layout, sidebar, adminProcedure), Story 5.1/5.2 (orders schema, order events), Story 8.1 (disputes schema)

### File Structure

```
src/app/(admin)/orders/page.tsx
src/app/(admin)/orders/[orderId]/page.tsx
src/app/(admin)/analytics/page.tsx
src/components/admin/SlaDashboard.tsx
src/components/admin/charts/GmvChart.tsx
src/components/admin/charts/OrderVolumeChart.tsx
src/components/admin/charts/CategoryChart.tsx
src/components/admin/charts/TopSellersTable.tsx
src/components/admin/charts/ConversionFunnel.tsx
src/components/admin/charts/DisputeRateChart.tsx
src/lib/csv-export.ts
src/server/api/routers/admin/orders.ts
src/server/api/routers/admin/analytics.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
