# Story 1.3: RBAC Middleware та Guest Access

Status: done

## Story

As a **неавторизований відвідувач**,
I want to browse public pages without registration,
so that I can explore the platform before committing to an account.

## Acceptance Criteria

1. **Public routes** — `(public)/*` passes through without authentication.
2. **Buyer routes** — `(buyer)/*` without valid session → redirect to `/login?callbackUrl=...`.
3. **Seller routes** — `(seller)/*` without seller role → 403 Forbidden.
4. **Admin routes** — `(admin)/*` without admin role → 403 Forbidden.
5. **tRPC procedures** — `protectedProcedure` requires valid session; `sellerProcedure` requires seller role; `adminProcedure` requires admin role.
6. **Public layout** — Guest sees header with logo, search icon, and "Увійти" button. Footer with basic links.

## Tasks / Subtasks

- [x] **Task 1: Middleware RBAC** (AC: #1-4)
  - [x] Configure `src/middleware.ts`:
    - Define route matchers: `(public)/*`, `(auth)/*`, `(buyer)/*`, `(seller)/*`, `(admin)/*`
    - Public + auth routes: pass through
    - Buyer routes: require any authenticated user, redirect to login if not
    - Seller routes: require `role === 'seller'` or `role === 'admin'`
    - Admin routes: require `role === 'admin'`
    - Forbidden → custom 403 page or redirect to `/`
  - [x] Include rate limiter from Story 1.2 in the same middleware chain

- [x] **Task 2: tRPC Procedure Guards** (AC: #5)
  - [x] Update `src/server/api/trpc.ts`:
    - `publicProcedure` — no auth required
    - `protectedProcedure` — requires valid session (user in context)
    - `sellerProcedure` — requires seller or admin role
    - `adminProcedure` — requires admin role
  - [x] Each guard throws `TRPCError` with appropriate code: `UNAUTHORIZED`, `FORBIDDEN`

- [x] **Task 3: Public Layout** (AC: #6)
  - [x] Create `src/app/(public)/layout.tsx`:
    - Header component with: logo (Playfair "fragrance"), search icon, "Увійти" button (or user menu if logged in)
    - Footer with: about link, terms link, contact link
  - [x] Create `src/components/layout/Header.tsx`:
    - Mobile: logo left, search icon center, auth button right
    - Conditional: show user avatar + dropdown if authenticated, "Увійти" if not
    - Cream background (#FAF9F6), subtle bottom border (#E8E5DE)
  - [x] Create `src/components/layout/Footer.tsx`:
    - Basic links, cream bg, Inter font
  - [x] Create `src/components/layout/MobileNav.tsx` (placeholder for future)

- [x] **Task 4: Auth-dependent UI helpers** (AC: #6)
  - [x] Create auth utility for server components: `auth()` from NextAuth
  - [x] Create client-side session hook via tRPC or NextAuth `useSession`
  - [x] Ensure header renders correctly for guest vs buyer vs seller

- [x] **Task 5: 403 Page** (AC: #2-4)
  - [x] Create `src/app/forbidden/page.tsx` — "Доступ заборонено" + link to home
  - [x] Or redirect to `/` with toast notification

- [x] **Task 6: Verification** (AC: all)
  - [x] Test: guest can access `(public)/*` routes
  - [x] Test: unauthenticated user redirected from `(buyer)/*`
  - [x] Test: buyer accessing `(seller)/*` gets 403
  - [x] Test: non-admin accessing `(admin)/*` gets 403
  - [x] Test: tRPC procedures throw correct errors

## Dev Notes

### Middleware Chain

```typescript
// src/middleware.ts
// Order: Rate Limiter → Auth Check → RBAC → Route Handler
export default async function middleware(request: NextRequest) {
  // 1. Rate limiting (auth routes only)
  // 2. Get session
  // 3. Route matching + role check
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/webhooks).*)'],
}
```

### Route Group → Role Mapping

| Route Group | Required Role | On Failure |
|-------------|--------------|------------|
| `(public)/*` | none | — |
| `(auth)/*` | none (redirect away if already authenticated) | — |
| `(buyer)/*` | buyer, seller, admin | redirect `/login?callbackUrl=` |
| `(seller)/*` | seller, admin | 403 |
| `(admin)/*` | admin | 403 |
| `api/trpc/*` | handled by tRPC procedures | TRPCError |
| `api/webhooks/*` | signature verification | — |

### tRPC Context

```typescript
// src/server/api/trpc.ts
const isAuthenticated = t.middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' })
  }
  return next({ ctx: { session: ctx.session } })
})

const isSeller = t.middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user || !['seller', 'admin'].includes(ctx.session.user.role)) {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx: { session: ctx.session } })
})

const isAdmin = t.middleware(async ({ ctx, next }) => {
  if (!ctx.session?.user || ctx.session.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN' })
  }
  return next({ ctx: { session: ctx.session } })
})
```

### Header Design

- Height: 48px
- Background: cream (#FAF9F6) + bottom border (#E8E5DE)
- Logo: "fragrance" in Playfair Display, color sage (#1B4D3E)
- Mobile: logo left, search icon (magnifying glass), "Увійти" button (secondary style)
- Desktop: logo, search bar (expanded), nav links, auth controls

### Anti-Patterns

- Do NOT check roles in individual page components — use middleware
- Do NOT create separate middleware files per route — single middleware.ts
- Do NOT hardcode role strings — use the `userRole` enum from schema
- Do NOT create dashboard layouts yet — just the public layout

### Dependencies

- Story 1.2 must be complete (users schema, NextAuth config)

### References

- [Source: architecture.md#Authentication & Security] — RBAC roles, middleware chain
- [Source: architecture.md#Frontend Architecture] — route groups
- [Source: ux-design-specification.md#Header Rules] — header design
- [Source: epics.md#Story 1.3] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (via Cursor)

### Completion Notes List
- **Task 1**: Створено `src/lib/rbac.ts` з чистою логікою маршрутизації (getRouteGroup, hasRequiredRole). Middleware оновлено: Rate Limiter → JWT Token → Route Group → Role Check. Використовується `getToken` з `next-auth/jwt` для декодування JWT без DB-запитів у Edge Runtime.
- **Task 2**: Додано `sellerProcedure` (seller | admin) та `adminProcedure` (admin only) до `src/server/api/trpc.ts`. Кожен кидає відповідний `TRPCError`: UNAUTHORIZED / FORBIDDEN.
- **Task 3**: Створено Public Layout з Header (logo "fragrance" Playfair, search icon, "Увійти"/UserMenu), Footer (Про нас, Умови, Контакти), MobileNav (placeholder). Домашню сторінку перенесено в `(public)` route group.
- **Task 4**: Server auth (`~/server/auth`) вже існував. Створено `src/lib/auth-client.ts` з re-exports NextAuth client hooks. Додано `SessionProvider` до root layout.
- **Task 5**: Створено `/forbidden` сторінку з "Доступ заборонено" повідомленням та посиланням на головну.
- **Task 6**: 127 тестів у 10 файлах покривають всі AC. Інтеграційний тест `middleware-integration.test.ts` перевіряє повний RBAC flow для кожного AC.

### Code Review Fixes (post-review)
- **H1:** UserMenu sign-out: replaced GET `<Link>` with `signOut()` from next-auth/react (CSRF-safe POST)
- **M1:** UserRole type: single source of truth in `rbac.ts`, re-exported from `config.ts`
- **M2:** sellerProcedure/adminProcedure: UNAUTHORIZED for no session, FORBIDDEN for wrong role (proper HTTP semantics)
- **L2:** Added `pnpm-lock.yaml` to File List

### Change Log
- 2026-02-09: Story 1.3 implementation complete — RBAC middleware, tRPC guards, public layout, 403 page, auth helpers
- 2026-02-09: Code review fixes applied (H1, M1, M2, L2)

### File List
- `src/middleware.ts` — modified (RBAC middleware chain: rate limiter + auth + role check)
- `src/lib/rbac.ts` — new (route group matching, role validation)
- `src/lib/auth-client.ts` — new (client-side auth re-exports)
- `src/server/api/trpc.ts` — modified (added sellerProcedure, adminProcedure)
- `src/app/layout.tsx` — modified (added SessionProvider)
- `src/app/(public)/layout.tsx` — new (public layout with Header + Footer)
- `src/app/(public)/page.tsx` — new (home page placeholder, replaced T3 scaffold)
- `src/app/page.tsx` — deleted (moved to (public) route group)
- `src/app/forbidden/page.tsx` — new (403 Forbidden page)
- `src/components/layout/Header.tsx` — new (responsive header)
- `src/components/layout/UserMenu.tsx` — new (authenticated user dropdown)
- `src/components/layout/Footer.tsx` — new (basic footer)
- `src/components/layout/MobileNav.tsx` — new (placeholder)
- `tests/unit/rbac.test.ts` — new (23 tests for route matching + role validation)
- `tests/unit/trpc-guards.test.ts` — new (12 tests for tRPC procedure guards)
- `tests/unit/layout-components.test.tsx` — new (5 tests for Footer, MobileNav)
- `tests/unit/forbidden-page.test.tsx` — new (3 tests for 403 page)
- `tests/unit/auth-helpers.test.ts` — new (1 test for client auth exports)
- `tests/unit/middleware-integration.test.ts` — new (55 tests for full RBAC flow)
- `pnpm-lock.yaml` — modified (lockfile updated for new dependencies)
