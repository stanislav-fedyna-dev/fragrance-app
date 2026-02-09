# Story 1.3: RBAC Middleware та Guest Access

Status: ready-for-dev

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

- [ ] **Task 1: Middleware RBAC** (AC: #1-4)
  - [ ] Configure `src/middleware.ts`:
    - Define route matchers: `(public)/*`, `(auth)/*`, `(buyer)/*`, `(seller)/*`, `(admin)/*`
    - Public + auth routes: pass through
    - Buyer routes: require any authenticated user, redirect to login if not
    - Seller routes: require `role === 'seller'` or `role === 'admin'`
    - Admin routes: require `role === 'admin'`
    - Forbidden → custom 403 page or redirect to `/`
  - [ ] Include rate limiter from Story 1.2 in the same middleware chain

- [ ] **Task 2: tRPC Procedure Guards** (AC: #5)
  - [ ] Update `src/server/api/trpc.ts`:
    - `publicProcedure` — no auth required
    - `protectedProcedure` — requires valid session (user in context)
    - `sellerProcedure` — requires seller or admin role
    - `adminProcedure` — requires admin role
  - [ ] Each guard throws `TRPCError` with appropriate code: `UNAUTHORIZED`, `FORBIDDEN`

- [ ] **Task 3: Public Layout** (AC: #6)
  - [ ] Create `src/app/(public)/layout.tsx`:
    - Header component with: logo (Playfair "fragrance"), search icon, "Увійти" button (or user menu if logged in)
    - Footer with: about link, terms link, contact link
  - [ ] Create `src/components/layout/Header.tsx`:
    - Mobile: logo left, search icon center, auth button right
    - Conditional: show user avatar + dropdown if authenticated, "Увійти" if not
    - Cream background (#FAF9F6), subtle bottom border (#E8E5DE)
  - [ ] Create `src/components/layout/Footer.tsx`:
    - Basic links, cream bg, Inter font
  - [ ] Create `src/components/layout/MobileNav.tsx` (placeholder for future)

- [ ] **Task 4: Auth-dependent UI helpers** (AC: #6)
  - [ ] Create auth utility for server components: `auth()` from NextAuth
  - [ ] Create client-side session hook via tRPC or NextAuth `useSession`
  - [ ] Ensure header renders correctly for guest vs buyer vs seller

- [ ] **Task 5: 403 Page** (AC: #2-4)
  - [ ] Create `src/app/forbidden/page.tsx` — "Доступ заборонено" + link to home
  - [ ] Or redirect to `/` with toast notification

- [ ] **Task 6: Verification** (AC: all)
  - [ ] Test: guest can access `(public)/*` routes
  - [ ] Test: unauthenticated user redirected from `(buyer)/*`
  - [ ] Test: buyer accessing `(seller)/*` gets 403
  - [ ] Test: non-admin accessing `(admin)/*` gets 403
  - [ ] Test: tRPC procedures throw correct errors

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
### Completion Notes List
### File List
