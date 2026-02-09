# Story 1.4: Seller Registration та Verification Request

Status: done

## Story

As a **продавець**,
I want to register with my business details and submit verification documents,
so that I can start selling on the platform after verification.

## Acceptance Criteria

1. **Phone Collection** — Seller enters email, phone number on the registration form. Phone is stored for contact purposes. (MVP: no SMS verification — collect phone, verify via email OTP or skip OTP entirely; SMS is a deferred decision.)

2. **FOP Registration** — Seller selects "ФОП", enters company name + ЄДРПОУ → `seller_profiles` record created with `type: 'fop'`, `verification_status: 'pending'`.

3. **Individual Registration** — Seller selects "Фізична особа", enters full name + ID number → `seller_profiles` record created with `type: 'individual'`, `verification_status: 'pending'`.

4. **DB Schema** — `seller_profiles` and `seller_documents` tables exist in Drizzle schema `users.ts` with correct columns, enums, and FK constraints.

5. **Document Upload** — Seller uploads verification documents (FOP certificate or passport photo) → files uploaded to Cloudflare R2 via `/api/upload/` route → `seller_documents` records created with file URL + upload timestamp.

6. **Submission Confirmation** — After submit, seller sees: "Заявка на верифікацію — розглянемо протягом 24-48 годин". Account created with `role: 'seller'`, `verification_status: 'pending'`.

7. **Pending Seller Restriction** — Pending sellers see banner "Очікує верифікації" on seller dashboard and cannot create listings until verified.

8. **Form Validation** — React Hook Form + Zod validation with inline error messages per field. Required fields: email, phone, seller type, type-specific fields, at least 1 document.

## Tasks / Subtasks

- [x] **Task 1: DB Schema — seller_profiles & seller_documents** (AC: #4)
  - [x] Extend `src/server/db/schema/users.ts`:
    - Add `sellerType` enum: `['fop', 'individual']`
    - Add `verificationStatus` enum: `['pending', 'verified', 'rejected']`
    - Create `seller_profiles` table (id uuid PK, user_id FK → users, type sellerType, company_name nullable, edrpou nullable, full_name nullable, id_number nullable, phone text not null, telegram_chat_id nullable, verification_status verificationStatus default 'pending', verified_at timestamp nullable, created_at, updated_at)
    - Create `seller_documents` table (id uuid PK, seller_profile_id FK → seller_profiles, type text not null, file_url text not null, uploaded_at timestamp default now)
  - [x] Add Drizzle relations: seller_profiles → users (one-to-one), seller_documents → seller_profiles (many-to-one)
  - [x] Export all from `src/server/db/schema/index.ts`
  - [x] Run `pnpm db:push` to apply

- [x] **Task 2: R2 Upload API Route** (AC: #5)
  - [x] Create `src/app/api/upload/route.ts`:
    - Accept multipart form data (POST)
    - Validate: file size ≤ 10MB, allowed types: image/jpeg, image/png, image/webp, application/pdf
    - Generate unique key: `seller-docs/{userId}/{timestamp}-{filename}`
    - Upload to Cloudflare R2 via S3-compatible SDK (@aws-sdk/client-s3)
    - Return `{ url: string, key: string }`
  - [x] Require authenticated session (seller or pending-seller)
  - [x] Add `@aws-sdk/client-s3` dependency: `pnpm add @aws-sdk/client-s3`

- [x] **Task 3: Zod Validation Schemas** (AC: #8)
  - [x] Create `src/lib/validators/seller.ts`:
    - `sellerBaseSchema`: email (z.string().email()), phone (z.string().regex() — UA format), sellerType ('fop' | 'individual')
    - `fopSchema`: extends base + companyName (z.string().min(2)), edrpou (z.string().length(8, 'ЄДРПОУ має містити 8 цифр'))
    - `individualSchema`: extends base + fullName (z.string().min(2)), idNumber (z.string().min(6))
    - `sellerRegistrationSchema`: discriminated union on sellerType
  - [x] All error messages in Ukrainian

- [x] **Task 4: tRPC Seller Router** (AC: #1, #2, #3, #6)
  - [x] Create `src/server/api/routers/seller.ts`:
    - `seller.register` mutation (protectedProcedure):
      - Input: sellerRegistrationSchema + documentUrls (z.array(z.string()).min(1))
      - Validate user doesn't already have a seller profile
      - Create `seller_profiles` record
      - Create `seller_documents` records for each uploaded doc
      - Update user role to 'seller'
      - Return success message
  - [x] Register router in `src/server/api/root.ts`

- [x] **Task 5: Seller Registration Page** (AC: #1, #2, #3, #5, #6, #8)
  - [x] Create `src/app/(auth)/seller-register/page.tsx`
  - [x] Build `SellerRegistrationForm.tsx` in `src/components/auth/`:
    - Step 1: Email + Phone + "Далі" button
    - Step 2: Seller type radio group ("ФОП" / "Фізична особа")
    - Step 3 (FOP): Company name + ЄДРПОУ inputs
    - Step 3 (Individual): Full name + ID number inputs
    - Step 4: Document upload area (drag & drop + click, preview thumbnails)
    - Step 5: Review + Submit
    - React Hook Form with `useForm` + Zod resolver
    - Inline errors per field in Ukrainian
    - Mobile-first: single column, 16px padding, all inputs with labels
  - [x] Multi-step form with progress indicator (Крок 1 з 4)
  - [x] On submit success: show confirmation message (AC #6)

- [x] **Task 6: Document Upload Component** (AC: #5)
  - [x] Create `src/components/auth/DocumentUpload.tsx`:
    - Accept multiple files (max 5)
    - File type validation: JPG, PNG, WebP, PDF
    - Size validation: ≤ 10MB per file
    - Upload progress indicator per file
    - Preview thumbnails for images
    - Remove uploaded file action
    - Error states: "Максимальний розмір 10МБ", "Підтримуються JPG, PNG, WebP, PDF"
  - [x] Upload directly to `/api/upload/` route, collect URLs for form submission

- [x] **Task 7: Pending Seller Banner** (AC: #7)
  - [x] Create `src/components/seller/PendingVerificationBanner.tsx`:
    - Yellow/amber banner: "⏳ Очікує верифікації — ваші документи на розгляді"
    - Subtext: "Ви зможете створювати оголошення після верифікації"
    - Renders in `(seller)/layout.tsx` when `verification_status === 'pending'`
  - [x] Create `(seller)/layout.tsx` placeholder with banner logic
  - [x] Seller routes check: if `verification_status !== 'verified'` → show banner + disable listing creation

- [x] **Task 8: Verification** (AC: all)
  - [x] Test: FOP registration flow → profile created with type 'fop'
  - [x] Test: Individual registration flow → profile created with type 'individual'
  - [x] Test: Document upload to R2 → file stored, URL returned
  - [x] Test: Validation errors shown inline for missing/invalid fields
  - [x] Test: Pending seller sees banner, cannot create listings
  - [x] Test: Mobile layout at 375px

## Dev Notes

### DB Schema — seller_profiles & seller_documents

```typescript
// src/server/db/schema/users.ts (additions)
import { pgTable, uuid, text, timestamp, pgEnum } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { users } from './users' // existing users table

export const sellerType = pgEnum('seller_type', ['fop', 'individual'])
export const verificationStatus = pgEnum('verification_status', ['pending', 'verified', 'rejected'])

export const sellerProfiles = pgTable('seller_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  type: sellerType('type').notNull(),
  companyName: text('company_name'),       // FOP only
  edrpou: text('edrpou'),                  // FOP only, 8 digits
  fullName: text('full_name'),             // Individual only
  idNumber: text('id_number'),             // Individual only
  phone: text('phone').notNull(),
  telegramChatId: text('telegram_chat_id'),
  verificationStatus: verificationStatus('verification_status').notNull().default('pending'),
  verifiedAt: timestamp('verified_at', { mode: 'date' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const sellerDocuments = pgTable('seller_documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  sellerProfileId: uuid('seller_profile_id').notNull().references(() => sellerProfiles.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),       // 'fop_certificate', 'passport', 'id_card', etc.
  fileUrl: text('file_url').notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
})

// Relations
export const sellerProfilesRelations = relations(sellerProfiles, ({ one, many }) => ({
  user: one(users, { fields: [sellerProfiles.userId], references: [users.id] }),
  documents: many(sellerDocuments),
}))

export const sellerDocumentsRelations = relations(sellerDocuments, ({ one }) => ({
  sellerProfile: one(sellerProfiles, { fields: [sellerDocuments.sellerProfileId], references: [sellerProfiles.id] }),
}))
```

### R2 Upload Route

```typescript
// src/app/api/upload/route.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { auth } from '@/server/auth'
import { env } from '@/env'

const s3 = new S3Client({
  region: 'auto',
  endpoint: env.R2_ENDPOINT,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY,
    secretAccessKey: env.R2_SECRET_KEY,
  },
})

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File | null
  if (!file) return Response.json({ error: 'No file provided' }, { status: 400 })

  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: 'Максимальний розмір 10МБ' }, { status: 400 })
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return Response.json({ error: 'Підтримуються JPG, PNG, WebP, PDF' }, { status: 400 })
  }

  const key = `seller-docs/${session.user.id}/${Date.now()}-${file.name}`
  const buffer = Buffer.from(await file.arrayBuffer())

  await s3.send(new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: file.type,
  }))

  const url = `${env.R2_ENDPOINT}/${env.R2_BUCKET_NAME}/${key}`
  return Response.json({ url, key })
}
```

No sharp processing needed for verification documents — just store originals.

### Zod Schemas

```typescript
// src/lib/validators/seller.ts
import { z } from 'zod'

const phoneRegex = /^\+380\d{9}$/

const sellerBaseSchema = z.object({
  email: z.string().email('Невірний формат email'),
  phone: z.string().regex(phoneRegex, 'Формат: +380XXXXXXXXX'),
})

export const fopRegistrationSchema = sellerBaseSchema.extend({
  sellerType: z.literal('fop'),
  companyName: z.string().min(2, 'Мінімум 2 символи'),
  edrpou: z.string().length(8, 'ЄДРПОУ має містити 8 цифр').regex(/^\d+$/, 'Тільки цифри'),
})

export const individualRegistrationSchema = sellerBaseSchema.extend({
  sellerType: z.literal('individual'),
  fullName: z.string().min(2, 'Мінімум 2 символи'),
  idNumber: z.string().min(6, 'Мінімум 6 символів'),
})

export const sellerRegistrationSchema = z.discriminatedUnion('sellerType', [
  fopRegistrationSchema,
  individualRegistrationSchema,
])

export const documentUrlsSchema = z.array(z.string().url()).min(1, 'Завантажте хоча б один документ')

export type SellerRegistrationInput = z.infer<typeof sellerRegistrationSchema>
```

### Multi-Step Form Structure

```
Крок 1: Email + Телефон
  └─ email input, phone input (+380...), "Далі" button

Крок 2: Тип продавця
  └─ Radio group: "ФОП" / "Фізична особа"

Крок 3: Деталі (conditional)
  ├─ FOP: Назва компанії + ЄДРПОУ
  └─ Individual: ПІБ + Номер документа

Крок 4: Документи + Підтвердження
  └─ DocumentUpload component + Submit
```

Progress indicator: 4 dots, active = sage, completed = emerald, pending = lichen.

### tRPC Registration Mutation

```typescript
// src/server/api/routers/seller.ts
import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc'
import { sellerRegistrationSchema, documentUrlsSchema } from '@/lib/validators/seller'
import { sellerProfiles, sellerDocuments } from '@/server/db/schema/users'
import { eq } from 'drizzle-orm'
import { TRPCError } from '@trpc/server'
import { z } from 'zod'

export const sellerRouter = createTRPCRouter({
  register: protectedProcedure
    .input(z.object({
      registration: sellerRegistrationSchema,
      documentUrls: documentUrlsSchema,
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if user already has a seller profile
      const existing = await ctx.db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.session.user.id),
      })
      if (existing) {
        throw new TRPCError({ code: 'CONFLICT', message: 'Ви вже подали заявку продавця' })
      }

      const { registration, documentUrls } = input

      return await ctx.db.transaction(async (tx) => {
        // Create seller profile
        const [profile] = await tx.insert(sellerProfiles).values({
          userId: ctx.session.user.id,
          type: registration.sellerType,
          companyName: registration.sellerType === 'fop' ? registration.companyName : null,
          edrpou: registration.sellerType === 'fop' ? registration.edrpou : null,
          fullName: registration.sellerType === 'individual' ? registration.fullName : null,
          idNumber: registration.sellerType === 'individual' ? registration.idNumber : null,
          phone: registration.phone,
        }).returning()

        // Create document records
        await tx.insert(sellerDocuments).values(
          documentUrls.map((url) => ({
            sellerProfileId: profile!.id,
            type: 'verification',
            fileUrl: url,
          }))
        )

        // Update user role to seller
        await tx.update(users).set({ role: 'seller' }).where(eq(users.id, ctx.session.user.id))

        return { success: true }
      })
    }),
})
```

### Phone Verification (MVP Decision)

Phone SMS verification is a **deferred decision** per architecture.md. For MVP:
- **Option A (recommended):** Collect phone number, no OTP. Phone verified manually during admin verification.
- **Option B:** Send OTP via Resend email (not SMS). Title: "Підтвердження контактних даних".
- Do NOT implement Twilio/SMS gateway for MVP.

### Registration Form Design

- Mobile-first: single column, max-width 480px centered
- Background: cream (#FAF9F6)
- Card: white background, border-radius 16px, subtle shadow
- Progress dots: 4 circles, 8px each, gap 12px
- Active step: sage (#1B4D3E), completed: emerald (#2D8B5A), pending: lichen (#8B9E90)
- Inputs: Inter 14px, border-radius 10px, border #C4B99A
- "Далі" button: sage bg, cream text, full-width, 48px height, border-radius 14px
- Seller type cards: two cards side-by-side, selected has sage border + light sage bg

### Confirmation Page Design

After successful submission:
- Checkmark icon (emerald)
- "Заявка на верифікацію" — Playfair 22px
- "Розглянемо протягом 24-48 годин" — Inter 14px, lichen
- "Перейти до кабінету" button → redirects to `(seller)/dashboard/`

### Anti-Patterns

- Do NOT implement SMS verification — phone is collected, not verified via SMS for MVP
- Do NOT process documents with sharp — just store originals to R2
- Do NOT create admin verification UI — that's Story 9.2
- Do NOT implement Telegram bot connection — that's Story 6.2
- Do NOT build the full seller dashboard — just the pending banner and layout placeholder
- Do NOT store ЄДРПОУ without validating it's 8 digits
- Do NOT allow duplicate seller profiles per user

### Dependencies

- Story 1.2 must be complete (users schema, NextAuth config, auth pages)
- Story 1.3 must be complete (RBAC middleware, protectedProcedure)
- `@aws-sdk/client-s3` — add via `pnpm add @aws-sdk/client-s3`
- R2 environment variables must be configured (R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET_NAME, R2_ENDPOINT)

### References

- [Source: architecture.md#Cloud Storage & CDN] — R2 upload via /api/upload/ route
- [Source: architecture.md#Authentication & Security] — RBAC roles, seller role
- [Source: architecture.md#Deferred Decisions] — Phone SMS verification deferred
- [Source: ux-design-specification.md#Responsive Breakpoints] — mobile-first form design
- [Source: prd.md#FR3, FR4] — seller registration, document upload
- [Source: epics.md#Story 1.4] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus (via Cursor)

### Completion Notes List
- Task 1: DB schema extended — `sellerTypeEnum`, `verificationStatusEnum`, `sellerProfiles`, `sellerDocuments` tables + relations. Adapted Dev Notes uuid PK to existing varchar(255) pattern with `createTable` prefix. `pnpm db:push` applied successfully.
- Task 2: R2 upload route at `/api/upload` — POST multipart, validates auth/size/type, uploads to S3-compatible R2. File size validated via buffer length (more reliable than File.size in edge runtimes).
- Task 3: Zod schemas in `src/lib/validators/seller.ts` — discriminated union on sellerType, phone regex +380, ЄДРПОУ 8-digit validation. All error messages Ukrainian.
- Task 4: tRPC `sellerRouter` with `register` mutation (protectedProcedure) — creates profile in transaction, creates document records, updates user role. `getProfile` query added. Registered in root.ts.
- Task 5: Multi-step form (4 steps) with progress indicator, React Hook Form + Zod resolver, mobile-first design. Success screen with confirmation message per AC #6.
- Task 6: DocumentUpload — drag & drop, click upload, preview thumbnails for images, PDF icon, remove action, error states, max 5 files.
- Task 7: PendingVerificationBanner (amber) + `(seller)/layout.tsx` checks verification_status and shows banner for pending sellers.
- Task 8: All 180 tests pass (17 test files), 0 regressions, typecheck clean.

### Code Review Fixes (post-review)
- **H1:** R2 env vars — lazy S3 client init, early 503 check if R2 not configured
- **H2:** R2 URL — added `R2_PUBLIC_URL` env var, use public CDN URL instead of S3 API endpoint
- **M1:** Upload route — try/catch on S3 upload with clear Ukrainian error message
- **M2:** Success screen redirect `/` → `/seller/dashboard` per AC #6
- **M3:** `/seller-register` added to BUYER_PREFIXES in rbac.ts — requires auth
- **L1:** DocumentUpload — useEffect cleanup for object URLs on unmount
- **L2:** Added `pnpm-lock.yaml`, `env.js`, `rbac.ts` to File List

### File List
- `src/server/db/schema.ts` — modified (added seller enums, tables, relations, updated usersRelations)
- `src/app/api/upload/route.ts` — new (R2 upload endpoint)
- `src/lib/validators/seller.ts` — new (Zod schemas for seller registration)
- `src/server/api/routers/seller.ts` — new (tRPC seller router)
- `src/server/api/root.ts` — modified (registered sellerRouter)
- `src/components/auth/SellerRegistrationForm.tsx` — new (multi-step form)
- `src/components/auth/DocumentUpload.tsx` — new (file upload component)
- `src/app/(auth)/seller-register/page.tsx` — new (seller registration page)
- `src/components/seller/PendingVerificationBanner.tsx` — new (pending banner)
- `src/app/(seller)/layout.tsx` — new (seller layout with banner logic)
- `src/app/(seller)/dashboard/page.tsx` — new (seller dashboard placeholder)
- `tests/unit/seller-schema.test.ts` — new (8 tests)
- `tests/unit/upload-route.test.ts` — new (6 tests)
- `tests/unit/seller-validators.test.ts` — new (15 tests)
- `tests/unit/seller-router.test.ts` — new (12 tests)
- `tests/unit/seller-registration-form.test.tsx` — new (5 tests)
- `tests/unit/document-upload.test.tsx` — new (4 tests)
- `tests/unit/pending-verification-banner.test.tsx` — new (3 tests)
- `package.json` — modified (added @aws-sdk/client-s3)
- `pnpm-lock.yaml` — modified (lockfile updated for new dependencies)
- `src/env.js` — modified (added R2_PUBLIC_URL env var)
- `src/lib/rbac.ts` — modified (added /seller-register to BUYER_PREFIXES)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — modified (status updated)
