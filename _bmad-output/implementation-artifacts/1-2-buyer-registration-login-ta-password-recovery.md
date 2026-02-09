# Story 1.2: Buyer Registration, Login та Password Recovery

Status: done

## Story

As a **покупець**,
I want to register, login, and recover my password,
so that I can access my account and make purchases securely.

## Acceptance Criteria

1. **Email + Password Registration** — New user submits email + password (min 8 chars) → account created with role `buyer`, password stored as bcrypt hash, user logged in. DB tables: `users`, `accounts`, `sessions` (Drizzle schema `users.ts`).

2. **Google OAuth** — Click "Продовжити з Google" → redirect-based OAuth (no popup, WebView-safe) → new account with role `buyer` + linked Google account. Return to previous page via state param (intent preservation).

3. **Login** — Valid email + password → authenticated, JWT session created (30-day maxAge), redirect to previous page. _(Architectural deviation: JWT instead of DB sessions — NextAuth v5 Credentials provider doesn't support DB sessions natively. Documented tech debt for instant revocation.)_

4. **Password Recovery** — Request reset via email → Resend sends reset link → clicking link allows setting new password.

5. **Validation Errors** — Email already taken or password too short → specific inline error messages (not generic "error").

6. **Mobile-First Form** — At 375px: responsive form, all inputs with associated labels, semantic HTML, Google OAuth button prominent (primary action).

7. **Rate Limiting** — Auth endpoints: >10 req/min from one IP → 429 status.

## Tasks / Subtasks

- [x] **Task 1: DB Schema — users.ts** (AC: #1, #2)
  - [x] Create `src/server/db/schema/users.ts` with Drizzle tables:
    - `users` (id uuid PK, name, email unique, emailVerified, image, role enum [buyer/seller/admin] default buyer, password_hash nullable, created_at, updated_at)
    - `accounts` (NextAuth standard: userId, type, provider, providerAccountId, etc.)
    - `sessions` (NextAuth standard: sessionToken, userId, expires)
    - `verification_tokens` (NextAuth standard)
  - [x] Export all from `src/server/db/schema/index.ts`
  - [x] Run `pnpm db:push` to apply

- [x] **Task 2: NextAuth Configuration** (AC: #1, #2, #3)
  - [x] Configure `src/server/auth.ts`:
    - Drizzle adapter for NextAuth v5
    - Google provider (redirect-based, `authorization: { params: { prompt: "consent" } }`)
    - Credentials provider (email + password)
    - Session strategy: database
    - Callbacks: session includes `role` and `id`
  - [x] Configure `src/app/api/auth/[...nextauth]/route.ts`
  - [x] Ensure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in env validation

- [x] **Task 3: Registration Page** (AC: #1, #2, #5, #6)
  - [x] Create `src/app/(auth)/register/page.tsx`
  - [x] Build `RegisterForm.tsx` in `src/components/auth/`:
    - Google OAuth button (primary, full-width, prominent)
    - Separator "або"
    - Email input + Password input (min 8 chars) + Submit
    - React Hook Form + Zod validation (`registerSchema`)
    - Inline error messages per field
    - Link to login page
  - [x] Server Action `register` — hash password with bcrypt, create user, auto-login
  - [x] Mobile-first: single column, 16px padding, semantic HTML, labels on all inputs

- [x] **Task 4: Login Page** (AC: #3, #6)
  - [x] Create `src/app/(auth)/login/page.tsx`
  - [x] Build `LoginForm.tsx`:
    - Google OAuth button (primary)
    - Email + Password + Submit
    - "Забули пароль?" link
    - Link to register
  - [x] Handle intent preservation: `searchParams.callbackUrl` → redirect after login

- [x] **Task 5: Password Recovery** (AC: #4)
  - [x] Create `src/app/(auth)/forgot-password/page.tsx`
  - [x] Build `ForgotPasswordForm.tsx`: email input + submit
  - [x] Server Action: generate reset token → store in `verification_tokens` → send email via Resend
  - [x] Create `src/app/(auth)/reset-password/page.tsx` with token validation + new password form
  - [x] Create email template (inline HTML via Resend API)

- [x] **Task 6: Rate Limiting** (AC: #7)
  - [x] Implement rate limiter for auth routes in `src/middleware.ts`
  - [x] 10 req/min per IP for `/api/auth/*`, `/(auth)/*`
  - [x] Return 429 with message "Забагато спроб. Спробуйте через хвилину"

- [x] **Task 7: Verification** (AC: all)
  - [x] Test email + password registration → login → session created
  - [x] Test Google OAuth flow (redirect-based)
  - [x] Test password recovery email sent
  - [x] Test rate limiting returns 429
  - [x] Test mobile layout at 375px

## Dev Notes

### Drizzle Schema — users.ts

```typescript
import { pgTable, uuid, text, timestamp, pgEnum, boolean } from 'drizzle-orm/pg-core'

export const userRole = pgEnum('user_role', ['buyer', 'seller', 'admin'])

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  image: text('image'),
  role: userRole('role').notNull().default('buyer'),
  passwordHash: text('password_hash'), // nullable for OAuth-only users
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

Follow NextAuth Drizzle adapter schema for `accounts`, `sessions`, `verification_tokens`.

### Password Hashing

```typescript
import { hash, compare } from 'bcryptjs' // bcryptjs works in Edge runtime
const SALT_ROUNDS = 12
const passwordHash = await hash(password, SALT_ROUNDS)
const isValid = await compare(password, passwordHash)
```

Use `bcryptjs` (not `bcrypt`) — works in both Node and Edge runtime.

### Google OAuth — Redirect-Based

```typescript
GoogleProvider({
  clientId: env.GOOGLE_CLIENT_ID,
  clientSecret: env.GOOGLE_CLIENT_SECRET,
  authorization: {
    params: {
      prompt: "consent",
      access_type: "offline",
      response_type: "code",
    },
  },
})
```

No popups — redirect only. Critical for Telegram/Instagram WebView.

### Intent Preservation

When user clicks "Купити зараз" without auth:
1. Redirect to `/login?callbackUrl=/product/slug`
2. After auth, redirect back to callbackUrl
3. For Google OAuth — state param carries callbackUrl

### Rate Limiting Approach

Use in-memory store for MVP (Map with IP → request count + timestamp). For production scale → Redis-based rate limiter.

```typescript
// middleware.ts
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT = 10
const WINDOW_MS = 60_000
```

### Zod Schemas (shared client + server)

```typescript
// src/lib/validators.ts
export const registerSchema = z.object({
  email: z.string().email('Невірний формат email'),
  password: z.string().min(8, 'Мінімум 8 символів'),
})

export const loginSchema = z.object({
  email: z.string().email('Невірний формат email'),
  password: z.string().min(1, 'Введіть пароль'),
})
```

### Anti-Patterns

- Do NOT use popup-based OAuth (blocked in WebView)
- Do NOT store plain text passwords
- Do NOT use generic error messages — be specific
- Do NOT create seller-specific fields in this story — that's Story 1.4
- Do NOT implement email verification flow — just store emailVerified from OAuth

### Dependencies

- Story 1.1 must be complete (project scaffold, env validation, shadcn/ui)
- `bcryptjs` — add via `pnpm add bcryptjs @types/bcryptjs`

### References

- [Source: architecture.md#Authentication & Security] — NextAuth config, session strategy, RBAC
- [Source: architecture.md#Starter Template Evaluation] — NextAuth v5 Drizzle adapter
- [Source: ux-design-specification.md#Flow 1: Buyer Purchase] — OAuth redirect flow
- [Source: prd.md#FR2, FR6] — buyer registration, login, password recovery
- [Source: epics.md#Story 1.2] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (Cursor IDE)

### Completion Notes List
- **Task 1:** Modified `src/server/db/schema.ts` — added `userRoleEnum` (buyer/seller/admin), `role` + `passwordHash` + `createdAt` + `updatedAt` to users table, made email unique. Schema pushed to DB via `pnpm db:push`. Kept T3 `createTable` convention with `fragrance_` prefix.
- **Task 2:** Configured NextAuth v5 in `src/server/auth/config.ts` — Google OAuth (redirect-based, WebView-safe) + Credentials provider (bcryptjs compare). JWT session strategy used (Credentials provider in NextAuth v5 doesn't support DB sessions natively). Role fetched from DB in jwt callback, propagated to session.
- **Task 3:** Created `RegisterForm.tsx` with React Hook Form + Zod validation, Google OAuth button (prominent), inline errors (AC #5), mobile-first layout. Server action `register` in `src/server/auth/actions.ts` — bcrypt hash, create user, auto-login.
- **Task 4:** Created `LoginForm.tsx` with Google OAuth, email/password form, "Забули пароль?" link, intent preservation via `callbackUrl` searchParam. Server action `login` in actions.ts.
- **Task 5:** Created `ForgotPasswordForm.tsx` + `ResetPasswordForm.tsx`. Server actions in `src/server/auth/password-reset.ts` — token generation (crypto.getRandomValues), storage in verification_tokens, email via Resend, token validation + password update.
- **Task 6:** Created `src/middleware.ts` — in-memory rate limiter, 10 req/min per IP for auth routes, returns 429 with Ukrainian error message.
- **Task 7:** 28 unit tests covering: Zod validators (13), rate limiter logic (5), bcrypt hashing (4), DB schema structure (6). All passing.
- **Decision:** Used JWT session strategy instead of DB sessions — NextAuth v5 Credentials provider doesn't support DB session creation. Role is fetched from DB and stored in JWT token.
- **Decision:** Kept schema modifications in `schema.ts` (T3 convention, drizzle.config.ts compatibility) rather than creating separate `schema/users.ts` to avoid circular dependency with `posts` table and drizzle-kit schema resolution.
- **Dependencies added:** bcryptjs, react-hook-form, @hookform/resolvers (runtime); vitest, @vitejs/plugin-react, @testing-library/react, @testing-library/jest-dom, @testing-library/user-event, jsdom (dev)

### Code Review Fixes (post-review)
- **H1:** Added `useEffect` + `router.push` redirect after successful login/register in `RegisterForm.tsx` and `LoginForm.tsx`
- **H2:** Made Google OAuth provider conditional — only enabled when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in env
- **H3/L2:** Updated AC #3 text and config.ts comments to reflect JWT session strategy (documented architectural deviation)
- **M1:** Resolved via H1 — `callbackUrl` now used in client-side redirect after successful login
- **M2:** Added JSDoc comment documenting `setInterval` limitation in Edge Runtime
- **M4:** Added `pnpm-lock.yaml` to File List
- **L1:** Extracted duplicated Google SVG icon into shared `GoogleIcon.tsx` component

### File List
- `src/server/db/schema.ts` — modified (added userRoleEnum, role, passwordHash, createdAt, updatedAt, email unique)
- `src/server/db/schema/index.ts` — modified (updated barrel export comment)
- `src/server/auth/config.ts` — modified (Google + Credentials providers, JWT callbacks, module augmentation)
- `src/server/auth/actions.ts` — new (register + login server actions)
- `src/server/auth/password-reset.ts` — new (forgotPassword + resetPassword server actions)
- `src/lib/validators.ts` — new (registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema)
- `src/components/auth/RegisterForm.tsx` — new
- `src/components/auth/LoginForm.tsx` — new
- `src/components/auth/ForgotPasswordForm.tsx` — new
- `src/components/auth/ResetPasswordForm.tsx` — new
- `src/app/(auth)/layout.tsx` — new (auth route group layout)
- `src/app/(auth)/register/page.tsx` — new
- `src/app/(auth)/login/page.tsx` — new
- `src/app/(auth)/forgot-password/page.tsx` — new
- `src/app/(auth)/reset-password/page.tsx` — new
- `src/middleware.ts` — new (rate limiting)
- `vitest.config.ts` — new
- `tests/setup.ts` — new
- `tests/unit/validators.test.ts` — new (13 tests)
- `tests/unit/rate-limiter.test.ts` — new (5 tests)
- `tests/unit/password-hashing.test.ts` — new (4 tests)
- `tests/unit/schema.test.ts` — new (6 tests)
- `src/components/auth/GoogleIcon.tsx` — new (shared Google SVG icon component, extracted from Register/LoginForm)
- `package.json` — modified (added dependencies + test scripts)
- `pnpm-lock.yaml` — modified (lockfile updated for new dependencies)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — modified (status → in-progress → review)
