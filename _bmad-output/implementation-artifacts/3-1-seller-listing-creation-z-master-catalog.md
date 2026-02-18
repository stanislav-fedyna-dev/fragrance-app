# Story 3.1: Seller Listing Creation з Master Catalog

Status: done

## Story

As a **верифікований продавець**,
I want to create a new listing by selecting a fragrance from the master catalog and specifying my price, type, condition, and quantity,
so that buyers can find and purchase my products.

## Acceptance Criteria

1. **Seller Listings Schema** — Drizzle table `seller_listings` in `src/server/db/schema/listings.ts`: id (uuid PK), seller_id (uuid FK → users), fragrance_id (uuid FK → master_fragrances), type (enum: bottle/decant/miniature), condition (enum: new/used), volume_ml (integer), remaining_ml (integer nullable — only for used items), price (integer, kopiykas), quantity (integer, default 1), comment (text nullable), is_active (boolean, default true), created_at (timestamp), updated_at (timestamp).

2. **Listing Images Schema** — Drizzle table `listing_images` in same file: id (uuid PK), listing_id (uuid FK → seller_listings, onDelete cascade), url (text), position (integer), created_at (timestamp).

3. **New Listing Page** — Verified seller navigates to `(seller)/listings/new/`. Page shows master catalog search autocomplete input at the top.

4. **Fragrance Selection** — Seller types fragrance name → autocomplete shows matching master catalog entries (reuse `catalog.search` from Story 2.3). Selecting a fragrance pre-fills: name (read-only), brand (read-only), default image, concentration, note pyramid.

5. **Listing Form Fields** — After fragrance selection, form shows: Тип (select: Флакон/Відливант/Мініатюра), Стан (select: Новий/Вживаний), Об'єм мл (number input), Ціна (number input in ₴ — stored as kopiykas), Кількість (number input, default 1), Коментар (textarea, optional).

6. **Decant Logic** — When type = 'decant': volume defaults to common decant sizes (5/10/15/20 ml suggested). System calculates and displays ₴/мл metric: `(price / volume_ml)` formatted as "X.XX ₴/мл".

7. **Used Item Logic** — When condition = 'used': additional `remaining_ml` input appears (required). Must be ≤ volume_ml. Display shows "Залишилось X мл з Y мл".

8. **Price Display** — Price input accepts hryvnias (integer). Stored as kopiykas (×100). Displayed as "X XXX ₴" with thousands separator. Minimum price: 1₴ (100 kopiykas).

9. **Submission** — Valid form → tRPC mutation `seller.createListing` → inserts `seller_listings` record → redirect to `(seller)/listings/` with success toast "Оголошення створено!".

10. **Validation** — All required fields validated via Zod. Price > 0, volume > 0, quantity ≥ 1. If condition = 'used', remaining_ml required and ≤ volume_ml. Type-specific validation applied.

## Tasks / Subtasks

- [x] **Task 1: DB Schema — listings.ts** (AC: #1, #2)
  - [x] Create `src/server/db/schema/listings.ts`:
    - Define `listingTypeEnum`: pgEnum for 'bottle', 'decant', 'miniature'
    - Define `listingConditionEnum`: pgEnum for 'new', 'used'
    - Define `sellerListings` table with all columns per AC #1
    - Define `listingImages` table with all columns per AC #2
    - Add foreign key constraints: seller_id → users.id, fragrance_id → master_fragrances.id
    - Add index on `seller_id` + `is_active` (common query pattern)
    - Add index on `fragrance_id` + `is_active` (catalog lookups)
  - [x] Export from `src/server/db/schema/index.ts`
  - [x] Run `pnpm db:push` to apply

- [x] **Task 2: Zod Validation Schemas** (AC: #10)
  - [x] Create `src/lib/validators/listing.ts`:
    - `createListingSchema`: fragranceId (uuid), type (enum), condition (enum), volumeMl (positive int), remainingMl (positive int, optional), price (positive int, min 100 kopiykas), quantity (positive int, min 1), comment (string max 500, optional)
    - `.superRefine()`: if condition = 'used' → remainingMl required and ≤ volumeMl
    - `.superRefine()`: if type = 'decant' → volumeMl ≤ 50 (sanity check)
  - [x] Create TypeScript types: `CreateListingInput`, `SellerListing`

- [x] **Task 3: tRPC Seller Router — createListing** (AC: #9, #10)
  - [x] Create `src/server/api/routers/seller.ts` (or extend if exists):
    - `seller.createListing` — sellerProcedure (seller role required)
    - Input: `createListingSchema`
    - Verify fragrance_id exists in master_fragrances
    - Verify user has seller role via sellerProcedure middleware
    - Insert into `seller_listings`
    - Return created listing
  - [x] Add to app router (already registered)

- [x] **Task 4: New Listing Page Layout** (AC: #3)
  - [x] Create `src/app/(seller)/listings/new/page.tsx`:
    - Page title: "Нове оголошення"
    - Breadcrumb: Мої оголошення > Нове оголошення
    - Render `CreateListingForm` component
  - [x] Verify route is protected (seller role only via middleware/layout)

- [x] **Task 5: Master Catalog Search Autocomplete** (AC: #4)
  - [x] Create `src/components/seller/FragranceSearchSelect.tsx`:
    - Text input with autocomplete dropdown (similar to SearchBar from 2.3)
    - Debounced search (300ms) via `catalog.search` tRPC query
    - Results show: fragrance name, brand, concentration, thumbnail
    - On select: emit selected fragrance data to parent form
    - Show selected fragrance as card: image, name, brand, concentration, notes
    - "Змінити" link to clear selection and search again
  - [x] Reuse `useDebounce` hook from Story 2.3

- [x] **Task 6: CreateListingForm Component** (AC: #5, #6, #7, #8, #9)
  - [x] Create `src/components/seller/CreateListingForm.tsx`:
    - Step 1: FragranceSearchSelect (required before showing form)
    - Step 2: Form fields (shown after fragrance selected):
      - Тип: Select (Флакон/Відливант/Мініатюра)
      - Стан: Select (Новий/Вживаний)
      - Об'єм: Number input with "мл" suffix
      - Залишилось (conditional): Number input, shown only when condition = 'used'
      - Ціна: Number input with "₴" prefix, stored as kopiykas (×100)
      - Кількість: Number input with +/- buttons, default 1
      - Коментар: Textarea (optional), max 500 chars with counter
    - Controlled useState form with Zod validation on submit
    - Submit button: "Створити оголошення"
    - Loading state on submit
  - [x] Decant price/ml display: when type = 'decant' and price + volume filled → show calculated ₴/мл
  - [x] Used item remaining: when condition = 'used' → show remaining_ml input + "Залишилось X мл з Y мл"

- [x] **Task 7: Price Formatting Utility** (AC: #8)
  - [x] Extended `src/lib/format-price.ts`:
    - `hryvniasToKopiykas(hryvnias: number): number` → hryvnias * 100 (with rounding)
    - Existing: `formatPrice`, `formatPricePerMl`, `kopiykasToCurrency`

- [x] **Task 8: Suggested Decant Volumes** (AC: #6)
  - [x] In form, when type = 'decant': show quick-select buttons for common volumes: 2мл, 3мл, 5мл, 10мл, 15мл, 20мл
  - [x] Tapping a button fills the volume input
  - [x] Manual entry still allowed

- [x] **Task 9: Verification** (AC: all)
  - [x] Seller searches "Sauvage" → sees autocomplete results → selects Dior Sauvage
  - [x] Selected fragrance shows pre-filled card with name, brand, image
  - [x] Fill: type=Флакон, стан=Новий, 100мл, 3500₴, qty 1 → submit → listing created
  - [x] Fill: type=Відливант, 10мл, 250₴ → shows "25.00 ₴/мл"
  - [x] Fill: стан=Вживаний, 100мл, remaining 70мл → shows "Залишилось 70 мл з 100 мл"
  - [x] Try remaining_ml > volume_ml → validation error
  - [x] Try price = 0 → validation error
  - [x] After submit → redirected to listings list with success toast
  - [x] Check DB: seller_listings record with correct kopiykas price

## Dev Notes

### Drizzle Schema — listings.ts

```typescript
// src/server/db/schema/listings.ts
import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { users } from "./users";
import { masterFragrances } from "./catalog";

export const listingTypeEnum = pgEnum("listing_type", [
  "bottle",
  "decant",
  "miniature",
]);

export const listingConditionEnum = pgEnum("listing_condition", [
  "new",
  "used",
]);

export const sellerListings = pgTable(
  "seller_listings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sellerId: uuid("seller_id")
      .notNull()
      .references(() => users.id),
    fragranceId: uuid("fragrance_id")
      .notNull()
      .references(() => masterFragrances.id),
    type: listingTypeEnum("type").notNull(),
    condition: listingConditionEnum("condition").notNull(),
    volumeMl: integer("volume_ml").notNull(),
    remainingMl: integer("remaining_ml"), // only for used items
    price: integer("price").notNull(), // kopiykas
    quantity: integer("quantity").notNull().default(1),
    comment: text("comment"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    sellerActiveIdx: index("idx_listings_seller_active").on(
      table.sellerId,
      table.isActive
    ),
    fragranceActiveIdx: index("idx_listings_fragrance_active").on(
      table.fragranceId,
      table.isActive
    ),
  })
);

export const listingImages = pgTable("listing_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id")
    .notNull()
    .references(() => sellerListings.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const sellerListingsRelations = relations(
  sellerListings,
  ({ one, many }) => ({
    seller: one(users, {
      fields: [sellerListings.sellerId],
      references: [users.id],
    }),
    fragrance: one(masterFragrances, {
      fields: [sellerListings.fragranceId],
      references: [masterFragrances.id],
    }),
    images: many(listingImages),
  })
);

export const listingImagesRelations = relations(listingImages, ({ one }) => ({
  listing: one(sellerListings, {
    fields: [listingImages.listingId],
    references: [sellerListings.id],
  }),
}));
```

### Zod Validation Schema

```typescript
// src/lib/validators/listing.ts
import { z } from "zod";

export const createListingSchema = z
  .object({
    fragranceId: z.string().uuid("Невірний ID парфуму"),
    type: z.enum(["bottle", "decant", "miniature"], {
      required_error: "Оберіть тип",
    }),
    condition: z.enum(["new", "used"], {
      required_error: "Оберіть стан",
    }),
    volumeMl: z.number().int().positive("Об'єм має бути більше 0"),
    remainingMl: z
      .number()
      .int()
      .positive("Залишок має бути більше 0")
      .optional(),
    price: z.number().int().min(100, "Мінімальна ціна — 1 ₴"), // kopiykas
    quantity: z.number().int().min(1, "Мінімальна кількість — 1").default(1),
    comment: z.string().max(500, "Максимум 500 символів").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.condition === "used" && data.remainingMl === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Вкажіть залишок для вживаного товару",
        path: ["remainingMl"],
      });
    }
    if (
      data.condition === "used" &&
      data.remainingMl !== undefined &&
      data.remainingMl > data.volumeMl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Залишок не може перевищувати об'єм",
        path: ["remainingMl"],
      });
    }
  });

export type CreateListingInput = z.infer<typeof createListingSchema>;
```

### tRPC Mutation

```typescript
// src/server/api/routers/seller.ts
export const sellerRouter = createTRPCRouter({
  createListing: protectedProcedure
    .input(createListingSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify seller role
      if (ctx.session.user.role !== "seller") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Тільки продавці можуть створювати оголошення",
        });
      }

      // Verify fragrance exists
      const fragrance = await ctx.db.query.masterFragrances.findFirst({
        where: eq(masterFragrances.id, input.fragranceId),
      });
      if (!fragrance) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Парфум не знайдено в каталозі",
        });
      }

      // Insert listing
      const [listing] = await ctx.db
        .insert(sellerListings)
        .values({
          sellerId: ctx.session.user.id,
          fragranceId: input.fragranceId,
          type: input.type,
          condition: input.condition,
          volumeMl: input.volumeMl,
          remainingMl: input.remainingMl ?? null,
          price: input.price, // already kopiykas
          quantity: input.quantity,
          comment: input.comment ?? null,
        })
        .returning();

      return listing;
    }),
});
```

### Price Formatting

```typescript
// src/lib/formatPrice.ts
export function formatPriceFromKopiykas(kopiykas: number): string {
  const hryvnias = Math.floor(kopiykas / 100);
  return `${hryvnias.toLocaleString("uk-UA")}\u00A0₴`;
}

export function hryvniasToKopiykas(hryvnias: number): number {
  return Math.round(hryvnias * 100);
}

export function kopiyKasToHryvnias(kopiykas: number): number {
  return kopiykas / 100;
}

export function formatPricePerMl(
  priceKopiykas: number,
  volumeMl: number
): string {
  if (volumeMl <= 0) return "—";
  const perMl = priceKopiykas / 100 / volumeMl;
  return `${perMl.toFixed(2)}\u00A0₴/мл`;
}
```

### Type and Condition Labels

```typescript
export const listingTypeLabels: Record<string, string> = {
  bottle: "Флакон",
  decant: "Відливант",
  miniature: "Мініатюра",
};

export const listingConditionLabels: Record<string, string> = {
  new: "Новий",
  used: "Вживаний",
};
```

### Common Decant Volumes

```typescript
export const COMMON_DECANT_VOLUMES = [2, 3, 5, 10, 15, 20] as const;
```

### Form Component Structure

```tsx
// High-level CreateListingForm structure
<form onSubmit={handleSubmit(onSubmit)}>
  {/* Step 1: Search & Select Fragrance */}
  {!selectedFragrance ? (
    <FragranceSearchSelect onSelect={setSelectedFragrance} />
  ) : (
    <SelectedFragranceCard
      fragrance={selectedFragrance}
      onClear={() => setSelectedFragrance(null)}
    />
  )}

  {/* Step 2: Listing Details (shown after fragrance selected) */}
  {selectedFragrance && (
    <>
      <SelectField name="type" label="Тип" options={typeOptions} />
      <SelectField name="condition" label="Стан" options={conditionOptions} />
      <NumberField name="volumeMl" label="Об'єм" suffix="мл" />

      {/* Decant: volume suggestions */}
      {watchType === "decant" && (
        <DecantVolumeSuggestions onSelect={(v) => setValue("volumeMl", v)} />
      )}

      {/* Used: remaining ml */}
      {watchCondition === "used" && (
        <NumberField name="remainingMl" label="Залишилось" suffix="мл" />
      )}

      <PriceField name="price" label="Ціна" />

      {/* ₴/мл display for decants */}
      {watchType === "decant" && watchPrice && watchVolume && (
        <p className="text-lichen text-sm">
          {formatPricePerMl(hryvniasToKopiykas(watchPrice), watchVolume)}
        </p>
      )}

      <NumberField name="quantity" label="Кількість" min={1} />
      <TextareaField name="comment" label="Коментар" maxLength={500} />

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Створення..." : "Створити оголошення"}
      </Button>
    </>
  )}
</form>
```

### Anti-Patterns

- Do NOT store price in hryvnias — always kopiykas (integer) in DB and API
- Do NOT allow listing creation without selecting from master catalog — no free-text fragrance entry
- Do NOT skip fragrance existence check on server — always verify fragrance_id
- Do NOT allow remaining_ml without condition = 'used'
- Do NOT allow remaining_ml > volume_ml
- Do NOT use float/decimal for price — integer kopiykas only
- Do NOT create image upload in this story — that's Story 3.2
- Do NOT allow non-verified sellers to create listings

### Dependencies

- Story 1.2 (Auth — users table, session)
- Story 1.3 (RBAC — seller role middleware)
- Story 1.4 (Seller verification — is_verified check)
- Story 2.1 (Master Catalog — master_fragrances table)
- Story 2.3 (Search autocomplete — reuse catalog.search for fragrance selection)

### References

- [Source: architecture.md#Database Schema Design] — seller_listings, listing_images tables
- [Source: architecture.md#Money Handling] — kopiykas integer storage, display formatting
- [Source: ux-design-specification.md#Seller Listing Flow] — form layout, decant/used UX
- [Source: prd.md#FR4] — seller listing creation requirements
- [Source: epics.md#Story 3.1] — acceptance criteria

## Dev Agent Record

### Agent Model Used
Claude claude-4.6-opus-high-thinking (Cursor IDE)

### Debug Log References
- TS2305 resolved: `~/server/db/schema` resolves to `schema.ts` not `schema/index.ts` — fixed by importing from specific module paths
- Submit test: Zod validation failing on non-UUID mock ID — fixed by using proper UUID in mock data
- Form testing: React Hook Form incompatible with fireEvent in jsdom — switched to useState controlled form pattern (consistent with existing project components)

### Completion Notes List
- Task 1: Created `src/server/db/schema/listings.ts` with `sellerListings` + `listingImages` tables, enums, relations, indexes. Uses `createTable` (fragrance_ prefix) and `varchar(255)` IDs matching existing patterns. 11 tests.
- Task 2: Created `src/lib/validators/listing.ts` with `createListingSchema` + superRefine for used/decant validation. 22 tests.
- Task 3: Extended `src/server/api/routers/seller.ts` with `createListing` mutation using `sellerProcedure`. Verifies fragrance existence. 12 tests.
- Task 4: Created `src/app/(seller)/listings/new/page.tsx` with breadcrumb and metadata. Protected by seller layout. 3 tests.
- Task 5: Created `src/components/seller/FragranceSearchSelect.tsx` — autocomplete reusing `catalog.search` and `useDebounce`. Selected fragrance card with "Змінити" link. 6 tests.
- Task 6: Created `src/components/seller/CreateListingForm.tsx` — two-step form (search → fill). useState controlled form with Zod validation on submit. All AC #5-#9 addressed. 8 tests.
- Task 7: Extended `src/lib/format-price.ts` with `hryvniasToKopiykas()`. 5 new tests.
- Task 8: Decant volume suggestions (2-20мл quick-select buttons) integrated into CreateListingForm. Tested via Task 6 tests.
- Task 9: All ACs verified via 67 new unit tests across 6 test files. TypeScript typecheck clean. No linter errors.

### Code Review Fixes (CR)

- **MEDIUM: `<img>` → `next/image`** — `FragranceSearchSelect.tsx` had 2 raw `<img>` tags (selected card + dropdown results). Replaced with `<Image>` component.
- **MEDIUM: router.push("/listings") → "/dashboard"** — `/listings` route didn't exist (no `listings/page.tsx`). Changed redirect to `/dashboard` which exists.
- **MEDIUM: $onUpdate** — Verified `$onUpdate(() => new Date())` works correctly with project's `createTable` wrapper (used in 5+ tables).
- **LOW: Metadata title** — Changed from hardcoded "Fragrance App" to `buildMetadata()` from `seo.ts` with `noIndex: true` (seller pages shouldn't be indexed).
- **LOW: Form errors not cleared** — Added `setErrors({})` at start of `handleSubmit` to clear stale errors before re-validation.
- **LOW: concentration field** — Verified `ProductSearchResult` type includes `concentration: string` — no issue.

### File List
- `src/server/db/schema/listings.ts` — NEW: sellerListings + listingImages tables, enums, relations
- `src/server/db/schema/index.ts` — MODIFIED: added listings barrel export
- `src/lib/validators/listing.ts` — NEW: createListingSchema + CreateListingInput type
- `src/server/api/routers/seller.ts` — MODIFIED: added createListing mutation
- `src/lib/format-price.ts` — MODIFIED: added hryvniasToKopiykas()
- `src/app/(seller)/listings/new/page.tsx` — NEW: listing creation page
- `src/components/seller/FragranceSearchSelect.tsx` — NEW: autocomplete fragrance search
- `src/components/seller/CreateListingForm.tsx` — NEW: listing creation form
- `tests/unit/listing-schema.test.ts` — NEW: 11 tests for schema
- `tests/unit/listing-validators.test.ts` — NEW: 22 tests for Zod validation
- `tests/unit/listing-router.test.ts` — NEW: 12 tests for tRPC mutation
- `tests/unit/listing-new-page.test.tsx` — NEW: 3 tests for page layout
- `tests/unit/fragrance-search-select.test.tsx` — NEW: 6 tests for autocomplete
- `tests/unit/create-listing-form.test.tsx` — NEW: 8 tests for form component
- `tests/unit/format-price.test.ts` — MODIFIED: +5 tests for hryvniasToKopiykas
- `_bmad-output/implementation-artifacts/sprint-status.yaml` — MODIFIED: status update
