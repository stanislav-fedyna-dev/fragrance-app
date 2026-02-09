# Story 9.1: Admin Dashboard та User Management

Status: ready-for-dev

## Story

As an **admin**,
I want to view platform KPIs at a glance and manage users (search, filter, warn, block) from a centralized dashboard,
so that I can monitor platform health and take action on problematic users efficiently.

## Acceptance Criteria

1. **Admin Dashboard KPI Cards** — Route `(admin)/page.tsx` displays KPI cards: "Замовлення сьогодні" (count), "Замовлення за тиждень" (count), "Замовлення за місяць" (count), GMV (total revenue in UAH), "Активні спори" (count of open + escalated disputes), "Очікують верифікації" (count of pending seller verifications). Data fetched via tRPC `admin.dashboard.getStats`.

2. **Users List Page** — Route `(admin)/users/page.tsx` displays a paginated table of users. Columns: name, email, role (buyer/seller/admin), status (active/blocked), registration date, last login. Default sort: registration date descending.

3. **User Search & Filters** — Search input filters by name or email (debounced, 300ms). Filter dropdowns: role (all/buyer/seller/admin), status (all/active/blocked), registration date range (date picker).

4. **User Detail Page** — Route `(admin)/users/[userId]/page.tsx` shows: profile information, order history (last 20), reviews written/received, dispute history. Tabbed layout.

5. **Warning System** — Admin can issue a warning to any user. "Видати попередження" button → dialog with reason textarea. Creates `warnings` record (`id`, `user_id`, `reason`, `created_by`, `created_at`). Sends Telegram notification: "⚠️ Ви отримали попередження: {reason}". Warning count shown on user detail.

6. **Auto-Block Suggestion** — When a user has 3 or more active warnings, the system displays a prominent suggestion banner: "Цей користувач має {count} попереджень. Рекомендовано заблокувати." with a "Заблокувати" shortcut button.

7. **Block/Unblock User** — "Заблокувати" action: sets user status to `blocked`, invalidates all active sessions (delete from sessions table/Redis), user's listings hidden (`is_active = false`). Next request by blocked user shows "Ваш акаунт заблоковано". "Розблокувати" reverses: status `active`, listings remain hidden (seller must re-activate manually).

8. **Change Role** — Admin can change user role (buyer ↔ seller, promote to admin). Confirmation dialog with role selection. Role change logged in audit trail.

9. **Admin Route Protection** — All `(admin)/*` routes protected by admin role check in layout. Non-admin users redirected to `/` with HTTP 403 status. tRPC procedures use `adminProcedure`.

10. **Responsive Table** — Users table responsive: on mobile shows card layout instead of table rows. Pagination: 20 per page, page numbers + prev/next.

## Tasks / Subtasks

- [ ] **Task 1: Warnings Schema** (AC: #5)
  - [ ] Create `src/server/db/schema/warnings.ts`
  - [ ] Define `warnings` table:
    ```typescript
    export const warnings = pgTable("warnings", {
      id: uuid("id").defaultRandom().primaryKey(),
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id),
      reason: text("reason").notNull(),
      createdBy: uuid("created_by")
        .notNull()
        .references(() => users.id),
      createdAt: timestamp("created_at").defaultNow().notNull(),
    });
    ```
  - [ ] Define relations: warning → user, warning → createdBy (admin)
  - [ ] Export from schema index
  - [ ] Generate and apply migration

- [ ] **Task 2: Admin Layout & Route Protection** (AC: #9)
  - [ ] Create `src/app/(admin)/layout.tsx`
  - [ ] Server-side auth check:
    ```typescript
    export default async function AdminLayout({ children }: { children: React.ReactNode }) {
      const session = await getServerSession();
      if (!session || session.user.role !== 'admin') {
        redirect('/');
      }
      return (
        <div className="flex min-h-screen">
          <AdminSidebar />
          <main className="flex-1 p-6">{children}</main>
        </div>
      );
    }
    ```
  - [ ] Create `src/components/admin/AdminSidebar.tsx` with navigation links:
    - "Дашборд" → `(admin)/`
    - "Користувачі" → `(admin)/users/`
    - "Продавці" → `(admin)/sellers/verification/` (Story 9.2)
    - "Спори" → `(admin)/disputes/` (Story 8.3)
    - "Модерація" → `(admin)/moderation/listings/` (Story 9.2)
    - "Замовлення" → `(admin)/orders/` (Story 9.3)
    - "Аналітика" → `(admin)/analytics/` (Story 9.3)
  - [ ] Responsive: collapsible sidebar on mobile (Sheet/Drawer)

- [ ] **Task 3: Admin Dashboard Page** (AC: #1)
  - [ ] Create `src/app/(admin)/page.tsx`
  - [ ] Page title: "Панель адміністратора"
  - [ ] KPI cards grid (3 cols desktop, 2 tablet, 1 mobile):
    ```typescript
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <KpiCard title="Замовлення сьогодні" value={stats.ordersToday} icon={ShoppingCart} />
      <KpiCard title="Замовлення за тиждень" value={stats.ordersWeek} icon={TrendingUp} />
      <KpiCard title="Замовлення за місяць" value={stats.ordersMonth} icon={Calendar} />
      <KpiCard title="GMV" value={formatUAH(stats.gmv)} icon={DollarSign} />
      <KpiCard title="Активні спори" value={stats.activeDisputes} icon={AlertTriangle} variant={stats.activeDisputes > 0 ? 'warning' : 'default'} />
      <KpiCard title="Очікують верифікації" value={stats.pendingVerifications} icon={UserCheck} variant={stats.pendingVerifications > 0 ? 'info' : 'default'} />
    </div>
    ```
  - [ ] Create `src/components/admin/KpiCard.tsx`:
    - Props: `{ title: string, value: string | number, icon: LucideIcon, variant?: 'default' | 'warning' | 'info' }`
    - shadcn Card with icon, large value, subtitle
    - Variant colors: warning → amber border, info → blue border

- [ ] **Task 4: Dashboard Stats tRPC Endpoint** (AC: #1)
  - [ ] Create `src/server/api/routers/admin/dashboard.ts`
  - [ ] `admin.dashboard.getStats` query:

    ```typescript
    getStats: adminProcedure.query(async ({ ctx }) => {
      const now = new Date();
      const todayStart = startOfDay(now);
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const monthStart = startOfMonth(now);

      const [
        ordersToday,
        ordersWeek,
        ordersMonth,
        gmv,
        activeDisputes,
        pendingVerifications,
      ] = await Promise.all([
        db
          .select({ count: count() })
          .from(orders)
          .where(gte(orders.createdAt, todayStart)),
        db
          .select({ count: count() })
          .from(orders)
          .where(gte(orders.createdAt, weekStart)),
        db
          .select({ count: count() })
          .from(orders)
          .where(gte(orders.createdAt, monthStart)),
        db
          .select({ total: sum(orders.totalAmount) })
          .from(orders)
          .where(
            and(
              gte(orders.createdAt, monthStart),
              inArray(orders.status, ["completed", "delivered", "shipped"])
            )
          ),
        db
          .select({ count: count() })
          .from(disputes)
          .where(inArray(disputes.status, ["open", "escalated"])),
        db
          .select({ count: count() })
          .from(sellerProfiles)
          .where(eq(sellerProfiles.verificationStatus, "pending")),
      ]);

      return {
        ordersToday: ordersToday[0]?.count ?? 0,
        ordersWeek: ordersWeek[0]?.count ?? 0,
        ordersMonth: ordersMonth[0]?.count ?? 0,
        gmv: gmv[0]?.total ?? 0,
        activeDisputes: activeDisputes[0]?.count ?? 0,
        pendingVerifications: pendingVerifications[0]?.count ?? 0,
      };
    });
    ```

- [ ] **Task 5: Users List Page** (AC: #2, #3, #10)
  - [ ] Create `src/app/(admin)/users/page.tsx`
  - [ ] Page title: "Користувачі"
  - [ ] Search bar: Input with search icon, debounced 300ms
  - [ ] Filters row:
    - Role: Select (Всі / Покупець / Продавець / Адміністратор)
    - Status: Select (Всі / Активний / Заблокований)
    - Date range: DatePicker range
  - [ ] tRPC query `admin.users.getList`:
    ```typescript
    getList: adminProcedure
      .input(
        z.object({
          search: z.string().optional(),
          role: z.enum(["all", "buyer", "seller", "admin"]).default("all"),
          status: z.enum(["all", "active", "blocked"]).default("all"),
          dateFrom: z.date().optional(),
          dateTo: z.date().optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Build dynamic where conditions
        // Search: ilike on name or email
        // Filter by role, status, date range
        // Paginate with offset (page-based for admin tables)
        // Return { users, totalCount, totalPages }
      });
    ```
  - [ ] Table component using shadcn Table:
    - Columns: Ім'я, Email, Роль, Статус, Дата реєстрації, Останній вхід
    - Role badges: buyer → "Покупець" (default), seller → "Продавець" (blue), admin → "Адміністратор" (purple)
    - Status badges: active → "Активний" (green), blocked → "Заблокований" (red)
    - Row click → navigate to `(admin)/users/[userId]/`
  - [ ] Pagination: page numbers + "Попередня" / "Наступна" buttons
  - [ ] Mobile: card layout with stacked info

- [ ] **Task 6: User Detail Page** (AC: #4, #5, #6, #7, #8)
  - [ ] Create `src/app/(admin)/users/[userId]/page.tsx`
  - [ ] tRPC query `admin.users.getById` — full user profile + counts
  - [ ] Tabbed layout (shadcn Tabs):
    - **Профіль:** name, email, phone, role, status, registration date, last login, warning count
    - **Замовлення:** last 20 orders (mini table: #, date, status, amount)
    - **Відгуки:** reviews written by user + reviews received (if seller)
    - **Спори:** dispute history (mini table: #, type, status, date)
  - [ ] Action buttons in header:
    - "Видати попередження" (always visible)
    - "Заблокувати" / "Розблокувати" (toggle based on status)
    - "Змінити роль" (dropdown)
  - [ ] Warning count badge next to user name: `{count} попереджень`

- [ ] **Task 7: Warning System** (AC: #5, #6)
  - [ ] In user detail header: "Видати попередження" button → Dialog
  - [ ] Dialog: reason textarea (min 10 chars) + confirm
  - [ ] tRPC mutation `admin.users.issueWarning`:
    ```typescript
    issueWarning: adminProcedure
      .input(
        z.object({
          userId: z.string().uuid(),
          reason: z.string().min(10).max(1000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Create warnings record
        // 2. Send Telegram to user: "⚠️ Ви отримали попередження: {reason}"
        // 3. Check warning count — if >= 3, return { suggestBlock: true }
      });
    ```
  - [ ] Warnings list in profile tab: table of past warnings (date, reason, issued by)
  - [ ] Auto-block suggestion banner (AC: #6):
    ```typescript
    {warningCount >= 3 && user.status !== 'blocked' && (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Рекомендація</AlertTitle>
        <AlertDescription>
          Цей користувач має {warningCount} попереджень. Рекомендовано заблокувати.
          <Button variant="destructive" size="sm" className="ml-2" onClick={handleBlock}>
            Заблокувати
          </Button>
        </AlertDescription>
      </Alert>
    )}
    ```

- [ ] **Task 8: Block/Unblock User** (AC: #7)
  - [ ] "Заблокувати" button → confirmation dialog: "Заблокувати {name}? Користувач втратить доступ до платформи."
  - [ ] tRPC mutation `admin.users.block`:
    ```typescript
    block: adminProcedure
      .input(
        z.object({
          userId: z.string().uuid(),
          reason: z.string().min(10).max(1000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Update user status to 'blocked'
        // 2. Invalidate sessions: delete from Redis/sessions table
        //    await redis.del(`session:${userId}:*`);
        //    OR delete from sessions table where userId
        // 3. Hide seller listings: UPDATE listings SET is_active = false WHERE seller_id = userId
        // 4. Log action in audit trail
        // 5. Telegram to user: "🚫 Ваш акаунт заблоковано. Причина: {reason}"
      });
    ```
  - [ ] "Розблокувати" → confirmation → `admin.users.unblock`:
    - Status → `active`
    - Listings remain hidden (seller re-activates manually)
    - Telegram: "✅ Ваш акаунт розблоковано."
  - [ ] Blocked user middleware check:
    ```typescript
    // In auth middleware or session validation
    if (user.status === "blocked") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Ваш акаунт заблоковано",
      });
    }
    ```

- [ ] **Task 9: Change Role** (AC: #8)
  - [ ] "Змінити роль" dropdown button → Dialog with role selector
  - [ ] Role options: Select with "Покупець", "Продавець", "Адміністратор"
  - [ ] tRPC mutation `admin.users.changeRole`:
    ```typescript
    changeRole: adminProcedure
      .input(
        z.object({
          userId: z.string().uuid(),
          newRole: z.enum(["buyer", "seller", "admin"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify admin is not changing their own role
        // 2. Update user role
        // 3. Log in audit trail: { action: 'role_change', from, to, by }
        // 4. Invalidate user session to force re-auth with new role
      });
    ```
  - [ ] Cannot change own role (prevent admin self-demotion)

- [ ] **Task 10: Admin Users tRPC Router** (AC: all)
  - [ ] Create `src/server/api/routers/admin/users.ts`
  - [ ] All procedures use `adminProcedure`
  - [ ] Queries: `getList`, `getById`
  - [ ] Mutations: `issueWarning`, `block`, `unblock`, `changeRole`
  - [ ] Register under `admin.users` in root router

- [ ] **Task 11: Admin Router Registration** (AC: #9)
  - [ ] Create `src/server/api/routers/admin/index.ts` — admin sub-router
  - [ ] Register `admin.dashboard`, `admin.users` (and namespace for future: `admin.disputes`, `admin.sellers`, etc.)
  - [ ] Create `adminProcedure` if not exists:
    ```typescript
    export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
      if (ctx.session.user.role !== "admin") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Admin access required",
        });
      }
      return next({ ctx });
    });
    ```

- [ ] **Task 12: Verification** (AC: all)
  - [ ] Dashboard displays all 6 KPI cards with correct data
  - [ ] Users table paginated, searchable, filterable
  - [ ] Search debounced, works by name and email
  - [ ] User detail shows profile, orders, reviews, disputes tabs
  - [ ] Warning issued → Telegram sent, count incremented
  - [ ] 3+ warnings → suggestion banner shown
  - [ ] Block → status blocked, sessions invalidated, listings hidden
  - [ ] Unblock → status active, listings stay hidden
  - [ ] Blocked user gets "Ваш акаунт заблоковано" on any request
  - [ ] Role change works with audit logging
  - [ ] Non-admin redirect to / with 403
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### KPI Card Component

```typescript
// src/components/admin/KpiCard.tsx
import { Card, CardContent } from '@/components/ui/card';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  variant?: 'default' | 'warning' | 'info';
}

export function KpiCard({ title, value, icon: Icon, variant = 'default' }: KpiCardProps) {
  return (
    <Card className={cn(
      variant === 'warning' && 'border-amber-300 bg-amber-50',
      variant === 'info' && 'border-blue-300 bg-blue-50',
    )}>
      <CardContent className="flex items-center gap-4 p-6">
        <div className={cn(
          'rounded-full p-3',
          variant === 'warning' ? 'bg-amber-100' : variant === 'info' ? 'bg-blue-100' : 'bg-muted',
        )}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}
```

### Debounced Search Hook

```typescript
// src/hooks/useDebounce.ts
import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// Usage in users page
const [search, setSearch] = useState("");
const debouncedSearch = useDebounce(search, 300);

const { data } = trpc.admin.users.getList.useQuery({
  search: debouncedSearch || undefined,
  role: selectedRole,
  status: selectedStatus,
  page,
});
```

### Session Invalidation on Block

```typescript
// If using Redis for sessions
async function invalidateUserSessions(userId: string) {
  // Pattern: scan for all session keys belonging to user
  const keys = await redis.keys(`session:*`);
  for (const key of keys) {
    const session = await redis.get(key);
    if (session && JSON.parse(session).userId === userId) {
      await redis.del(key);
    }
  }
}

// If using DB sessions table
async function invalidateUserSessions(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}
```

### Responsive Table / Card Pattern

```typescript
// Desktop: table, Mobile: card list
<>
  {/* Desktop table */}
  <div className="hidden md:block">
    <Table>
      <TableHeader>...</TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id} className="cursor-pointer" onClick={() => router.push(`/admin/users/${user.id}`)}>
            <TableCell>{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell><RoleBadge role={user.role} /></TableCell>
            <TableCell><StatusBadge status={user.status} /></TableCell>
            <TableCell>{format(user.createdAt, 'dd.MM.yyyy')}</TableCell>
            <TableCell>{user.lastLoginAt ? format(user.lastLoginAt, 'dd.MM.yyyy HH:mm') : '—'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>

  {/* Mobile cards */}
  <div className="md:hidden space-y-3">
    {users.map((user) => (
      <Card key={user.id} className="cursor-pointer" onClick={() => router.push(`/admin/users/${user.id}`)}>
        <CardContent className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </div>
            <StatusBadge status={user.status} />
          </div>
          <div className="flex gap-2 mt-2">
            <RoleBadge role={user.role} />
            <span className="text-sm text-muted-foreground">{format(user.createdAt, 'dd.MM.yyyy')}</span>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
</>
```

### Anti-Patterns to Avoid

1. **Never allow admin self-block** — Check `userId !== ctx.session.user.id` before blocking.
2. **Never allow admin self-demotion** — Prevent changing own role to non-admin.
3. **Never load all users at once** — Always paginate. Use offset-based pagination for admin tables (page numbers are more useful for admins than infinite scroll).
4. **Never expose admin routes without auth check** — Both layout-level redirect AND tRPC `adminProcedure` middleware required.
5. **Never delete users** — Only block/unblock. Deletion would break referential integrity.
6. **Never show real-time KPIs without caching** — Dashboard queries can be expensive. Consider Redis cache with 5-minute TTL for stats.
7. **Never send Telegram without checking if user has Telegram connected** — Gracefully skip notification if Telegram not configured.

### Dependencies

- **New:** none
- **Existing:** shadcn/ui (Card, Table, Dialog, Alert, Badge, Tabs, Input, Select, Button, DatePicker), tRPC, Drizzle, date-fns
- **Depends on:** Story 1.3 (RBAC, auth middleware), Story 1.2 (users schema), Story 8.1 (disputes schema)

### Database Changes

```typescript
// New table: warnings (see Task 1)
// User status enum should include 'blocked' if not already present
```

### File Structure

```
src/server/db/schema/warnings.ts
src/app/(admin)/layout.tsx
src/app/(admin)/page.tsx
src/app/(admin)/users/page.tsx
src/app/(admin)/users/[userId]/page.tsx
src/components/admin/AdminSidebar.tsx
src/components/admin/KpiCard.tsx
src/server/api/routers/admin/index.ts
src/server/api/routers/admin/dashboard.ts
src/server/api/routers/admin/users.ts
src/hooks/useDebounce.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
