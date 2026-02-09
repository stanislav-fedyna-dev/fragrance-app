# Story 1.2: Buyer Registration, Login та Password Recovery

Status: ready-for-dev

## Story

As a **покупець**,
I want to register, login, and recover my password,
so that I can access my account and make purchases securely.

## Acceptance Criteria

1. **Email + Password Registration** — New user submits email + password (min 8 chars) → account created with role `buyer`, password stored as bcrypt hash, user logged in. DB tables: `users`, `accounts`, `sessions` (Drizzle schema `users.ts`).

2. **Google OAuth** — Click "Продовжити з Google" → redirect-based OAuth (no popup, WebView-safe) → new account with role `buyer` + linked Google account. Return to previous page via state param (intent preservation).

3. **Login** — Valid email + password → authenticated, DB session created with TTL, redirect to previous page.

4. **Password Recovery** — Request reset via email → Resend sends reset link → clicking link allows setting new password.

5. **Validation Errors** — Email already taken or password too short → specific inline error messages (not generic "error").

6. **Mobile-First Form** — At 375px: responsive form, all inputs with associated labels, semantic HTML, Google OAuth button prominent (primary action).

7. **Rate Limiting** — Auth endpoints: >10 req/min from one IP → 429 status.

## Tasks / Subtasks

- [ ] **Task 1: DB Schema — users.ts** (AC: #1, #2)
  - [ ] Create `src/server/db/schema/users.ts` with Drizzle tables:
    - `users` (id uuid PK, name, email unique, emailVerified, image, role enum [buyer/seller/admin] default buyer, password_hash nullable, created_at, updated_at)
    - `accounts` (NextAuth standard: userId, type, provider, providerAccountId, etc.)
    - `sessions` (NextAuth standard: sessionToken, userId, expires)
    - `verification_tokens` (NextAuth standard)
  - [ ] Export all from `src/server/db/schema/index.ts`
  - [ ] Run `pnpm db:push` to apply

- [ ] **Task 2: NextAuth Configuration** (AC: #1, #2, #3)
  - [ ] Configure `src/server/auth.ts`:
    - Drizzle adapter for NextAuth v5
    - Google provider (redirect-based, `authorization: { params: { prompt: "consent" } }`)
    - Credentials provider (email + password)
    - Session strategy: database
    - Callbacks: session includes `role` and `id`
  - [ ] Configure `src/app/api/auth/[...nextauth]/route.ts`
  - [ ] Ensure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in env validation

- [ ] **Task 3: Registration Page** (AC: #1, #2, #5, #6)
  - [ ] Create `src/app/(auth)/register/page.tsx`
  - [ ] Build `RegisterForm.tsx` in `src/components/auth/`:
    - Google OAuth button (primary, full-width, prominent)
    - Separator "або"
    - Email input + Password input (min 8 chars) + Submit
    - React Hook Form + Zod validation (`registerSchema`)
    - Inline error messages per field
    - Link to login page
  - [ ] Server Action `register` — hash password with bcrypt, create user, auto-login
  - [ ] Mobile-first: single column, 16px padding, semantic HTML, labels on all inputs

- [ ] **Task 4: Login Page** (AC: #3, #6)
  - [ ] Create `src/app/(auth)/login/page.tsx`
  - [ ] Build `LoginForm.tsx`:
    - Google OAuth button (primary)
    - Email + Password + Submit
    - "Забули пароль?" link
    - Link to register
  - [ ] Handle intent preservation: `searchParams.callbackUrl` → redirect after login

- [ ] **Task 5: Password Recovery** (AC: #4)
  - [ ] Create `src/app/(auth)/forgot-password/page.tsx`
  - [ ] Build `ForgotPasswordForm.tsx`: email input + submit
  - [ ] Server Action: generate reset token → store in `verification_tokens` → send email via Resend
  - [ ] Create `src/app/(auth)/reset-password/page.tsx` with token validation + new password form
  - [ ] Create email template `emails/password-reset.tsx` (React Email)

- [ ] **Task 6: Rate Limiting** (AC: #7)
  - [ ] Implement rate limiter for auth routes in `src/middleware.ts`
  - [ ] 10 req/min per IP for `/api/auth/*`, `/(auth)/*`
  - [ ] Return 429 with message "Забагато спроб. Спробуйте через хвилину"

- [ ] **Task 7: Verification** (AC: all)
  - [ ] Test email + password registration → login → session created
  - [ ] Test Google OAuth flow (redirect-based)
  - [ ] Test password recovery email sent
  - [ ] Test rate limiting returns 429
  - [ ] Test mobile layout at 375px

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
### Completion Notes List
### File List
