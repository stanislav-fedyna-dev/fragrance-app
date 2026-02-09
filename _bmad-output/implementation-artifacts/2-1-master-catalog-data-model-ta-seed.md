# Story 2.1: Master Catalog Data Model та Seed

Status: ready-for-dev

## Story

As a **адміністратор**,
I want a Master Catalog with fragrance data seeded with 500+ fragrances,
so that sellers can list products against a standardized catalog from day one.

## Acceptance Criteria

1. **Catalog Schema** — Drizzle schema `catalog.ts` defines `master_fragrances` table (id, name, brand, slug, concentration enum, gender enum, year, perfumer, description, image_url, created_at, updated_at) and `fragrance_notes` table (id, fragrance_id FK, type enum [top/heart/base], name).

2. **FTS Index** — PostgreSQL Full-Text Search index on `name + brand` columns. `pg_trgm` extension enabled for fuzzy matching.

3. **Slug Generation** — Slug auto-generated as `{brand}-{name}-{concentration}` lowercase kebab-case, immutable after creation. Unique constraint on slug.

4. **Seed Script** — `pnpm db:seed` inserts 500+ fragrances with complete metadata (name, brand, notes array, perfumer, year, concentration, gender, description) + initial admin user. Script is idempotent (re-runnable without duplicates).

5. **Admin CRUD** — Admin pages at `(admin)/catalog/` allow create, edit, and delete fragrance records. Slug is immutable after creation (name/brand fields read-only in edit mode).

6. **Money as Kopiykas** — All monetary values stored as integers (kopiykas). Utility `formatPrice(kopiykas: number): string` → "X XXX ₴".

7. **Fragrance Requests** — `fragrance_requests` table (id, fragrance_name, brand, concentration, requester_seller_id FK, status enum [pending/approved/rejected], admin_note, created_at) for FR14 new fragrance requests from sellers.

## Tasks / Subtasks

- [ ] **Task 1: Catalog Schema** (AC: #1, #2, #3, #7)
  - [ ] Create `src/server/db/schema/catalog.ts`:
    - Add `concentration` enum: `['edt', 'edp', 'parfum', 'cologne', 'eau_fraiche']`
    - Add `gender` enum: `['masculine', 'feminine', 'unisex']`
    - Add `noteType` enum: `['top', 'heart', 'base']`
    - Add `requestStatus` enum: `['pending', 'approved', 'rejected']`
    - Create `master_fragrances` table with all columns (see Dev Notes)
    - Create `fragrance_notes` table with FK to master_fragrances
    - Create `fragrance_requests` table with FK to users
    - Add unique constraint on `slug`
    - Add Drizzle relations
  - [ ] Export all from `src/server/db/schema/index.ts`
  - [ ] Run `pnpm db:push` to apply

- [ ] **Task 2: pg_trgm + FTS Setup** (AC: #2)
  - [ ] Create migration or custom SQL to enable `pg_trgm` extension:
    - `CREATE EXTENSION IF NOT EXISTS pg_trgm;`
  - [ ] Create GIN index for tsvector on `name || ' ' || brand`:
    - `CREATE INDEX idx_fragrances_fts ON master_fragrances USING gin(to_tsvector('simple', name || ' ' || brand));`
  - [ ] Create GIN trigram indexes for fuzzy matching:
    - `CREATE INDEX idx_fragrances_name_trgm ON master_fragrances USING gin(name gin_trgm_ops);`
    - `CREATE INDEX idx_fragrances_brand_trgm ON master_fragrances USING gin(brand gin_trgm_ops);`
  - [ ] Add custom SQL migration file in `src/server/db/migrations/` or execute via seed script

- [ ] **Task 3: Slug Utility** (AC: #3)
  - [ ] Create `src/lib/slug.ts`:
    - `generateFragranceSlug(brand: string, name: string, concentration: string): string`
    - Transliterate Ukrainian characters to Latin (use simple map or `transliteration` package)
    - Lowercase, replace spaces/special chars with hyphens, remove consecutive hyphens
    - Example: "Dior", "Sauvage", "edp" → "dior-sauvage-edp"
    - Example: "Нішеві Аромати", "Вечірній Бріз", "parfum" → "nishevi-aromaty-vechirnij-briz-parfum"
  - [ ] Add `pnpm add transliteration` if needed, or implement simple UA→Latin map

- [ ] **Task 4: Price Utility** (AC: #6)
  - [ ] Create `src/lib/formatPrice.ts`:
    - `formatPrice(kopiykas: number): string` → "2 850 ₴" (space as thousand separator)
    - `formatPricePerMl(kopiykas: number, volumeMl: number): string` → "28.50 ₴/мл"
    - `kopiykasToCurrency(kopiykas: number): number` → 2850.00
    - Handle edge cases: 0, negative, very large numbers
  - [ ] Export from `src/lib/index.ts` or `src/lib/formatPrice.ts`

- [ ] **Task 5: Seed Script** (AC: #4)
  - [ ] Create `scripts/seed.ts`:
    - Import seed data from `scripts/data/fragrances.json` (or inline)
    - Insert 500+ fragrances across major brands:
      - Dior (Sauvage EDT/EDP/Parfum, Homme Intense, Fahrenheit, etc.)
      - Chanel (Bleu de Chanel EDT/EDP/Parfum, Allure Homme Sport, etc.)
      - Tom Ford (Lost Cherry, Tobacco Vanille, Oud Wood, etc.)
      - Creed (Aventus, Green Irish Tweed, Silver Mountain Water, etc.)
      - Parfums de Marly (Layton, Herod, Pegasus, etc.)
      - Maison Francis Kurkdjian (Baccarat Rouge 540, etc.)
      - Versace, Prada, YSL, Armani, Guerlain, Hermès, Amouage, Xerjoff, Nishane, Initio...
    - Each fragrance includes: name, brand, concentration, gender, year, perfumer, description, notes (top/heart/base arrays)
    - Generate slug for each fragrance
    - Insert admin user (email: admin@fragrance.ua, role: admin, password hashed)
    - Idempotent: use `ON CONFLICT DO NOTHING` on slug unique constraint
    - Log progress: "Inserted X fragrances, Y notes"
  - [ ] Verify `pnpm db:seed` completes without errors
  - [ ] Add to `package.json` scripts: `"db:seed": "tsx scripts/seed.ts"`

- [ ] **Task 6: Admin Catalog CRUD — List + Create** (AC: #5)
  - [ ] Create `src/server/api/routers/catalog.ts`:
    - `catalog.list` query (adminProcedure): paginated list with search by name/brand
    - `catalog.getById` query (adminProcedure): single fragrance with notes
    - `catalog.create` mutation (adminProcedure): input validation, slug generation, insert fragrance + notes
    - `catalog.update` mutation (adminProcedure): update allowed fields (NOT slug/name/brand after creation)
    - `catalog.delete` mutation (adminProcedure): soft delete or hard delete if no listings reference it
  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 7: Admin Catalog Pages** (AC: #5)
  - [ ] Create `src/app/(admin)/catalog/page.tsx`:
    - Data table: name, brand, concentration, gender, year, slug, action buttons (edit, delete)
    - Search input (debounced)
    - Pagination controls
    - "Додати аромат" button → `/admin/catalog/new`
  - [ ] Create `src/app/(admin)/catalog/new/page.tsx`:
    - Form: name, brand, concentration (select), gender (select), year, perfumer, description (textarea), image_url
    - Notes section: dynamic list — type (select) + note name, add/remove rows
    - React Hook Form + Zod validation
    - On submit: create fragrance, redirect to catalog list
  - [ ] Create `src/app/(admin)/catalog/[id]/edit/page.tsx`:
    - Pre-filled form, name + brand + slug fields read-only (immutable)
    - Same layout as create, but with disabled fields
  - [ ] Admin pages use efficient dashboard styling (not premium public styling)

- [ ] **Task 8: Fragrance Request Table** (AC: #7)
  - [ ] Ensure `fragrance_requests` table is created in schema (Task 1)
  - [ ] tRPC mutation: `catalog.submitRequest` (sellerProcedure) — seller submits new fragrance request
  - [ ] Admin listing of requests handled in Story 9.2 (not this story)

- [ ] **Task 9: Verification** (AC: all)
  - [ ] Test: `pnpm db:seed` inserts 500+ fragrances
  - [ ] Test: Each fragrance has notes (top, heart, base)
  - [ ] Test: Slugs are unique and correctly formatted
  - [ ] Test: Admin can create a new fragrance via CRUD
  - [ ] Test: Admin cannot edit slug after creation
  - [ ] Test: FTS search finds "sauvage" by name
  - [ ] Test: pg_trgm fuzzy finds "savaj" → "Sauvage"
  - [ ] Test: `formatPrice(285000)` → "2 850 ₴"
  - [ ] Test: Admin user is created by seed

## Dev Notes

### Drizzle Schema — catalog.ts

```typescript
// src/server/db/schema/catalog.ts
import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  pgEnum,
  index,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { users } from "./users";

export const concentration = pgEnum("concentration", [
  "edt",
  "edp",
  "parfum",
  "cologne",
  "eau_fraiche",
]);
export const gender = pgEnum("gender", ["masculine", "feminine", "unisex"]);
export const noteType = pgEnum("note_type", ["top", "heart", "base"]);
export const requestStatus = pgEnum("request_status", [
  "pending",
  "approved",
  "rejected",
]);

export const masterFragrances = pgTable(
  "master_fragrances",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    brand: text("brand").notNull(),
    slug: text("slug").notNull().unique(),
    concentration: concentration("concentration").notNull(),
    gender: gender("gender").notNull(),
    year: integer("year"),
    perfumer: text("perfumer"),
    description: text("description"),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    // GIN index for full-text search
    ftsIdx: index("idx_fragrances_fts").using(
      "gin",
      sql`to_tsvector('simple', ${table.name} || ' ' || ${table.brand})`
    ),
  })
);

export const fragranceNotes = pgTable("fragrance_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  fragranceId: uuid("fragrance_id")
    .notNull()
    .references(() => masterFragrances.id, { onDelete: "cascade" }),
  type: noteType("type").notNull(),
  name: text("name").notNull(),
});

export const fragranceRequests = pgTable("fragrance_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  fragranceName: text("fragrance_name").notNull(),
  brand: text("brand").notNull(),
  concentration: concentration("concentration"),
  requesterSellerId: uuid("requester_seller_id")
    .notNull()
    .references(() => users.id),
  status: requestStatus("status").notNull().default("pending"),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const masterFragrancesRelations = relations(
  masterFragrances,
  ({ many }) => ({
    notes: many(fragranceNotes),
  })
);

export const fragranceNotesRelations = relations(fragranceNotes, ({ one }) => ({
  fragrance: one(masterFragrances, {
    fields: [fragranceNotes.fragranceId],
    references: [masterFragrances.id],
  }),
}));
```

### pg_trgm + FTS Custom SQL

Run this SQL via a migration or as part of the seed script before inserting data:

```sql
-- Enable pg_trgm extension for fuzzy search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Trigram indexes for fuzzy matching (typo-tolerant)
CREATE INDEX IF NOT EXISTS idx_fragrances_name_trgm
  ON master_fragrances USING gin(name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_fragrances_brand_trgm
  ON master_fragrances USING gin(brand gin_trgm_ops);
```

The GIN tsvector index is defined in the Drizzle schema itself (see above). The trigram indexes need raw SQL because Drizzle doesn't support `gin_trgm_ops` operator class natively.

### Search Query Pattern

```typescript
// Example: search using FTS + pg_trgm
import { sql } from "drizzle-orm";

// Full-text search (exact words)
const ftsResults = await db
  .select()
  .from(masterFragrances)
  .where(
    sql`to_tsvector('simple', ${masterFragrances.name} || ' ' || ${masterFragrances.brand})
    @@ plainto_tsquery('simple', ${searchTerm})`
  )
  .limit(20);

// Fuzzy search (typo-tolerant, trigram similarity)
const fuzzyResults = await db
  .select()
  .from(masterFragrances)
  .where(
    sql`similarity(${masterFragrances.name}, ${searchTerm}) > 0.3
    OR similarity(${masterFragrances.brand}, ${searchTerm}) > 0.3`
  )
  .orderBy(sql`similarity(${masterFragrances.name}, ${searchTerm}) DESC`)
  .limit(20);
```

### Slug Generation

```typescript
// src/lib/slug.ts
const UA_TO_LATIN: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "h",
  ґ: "g",
  д: "d",
  е: "e",
  є: "ye",
  ж: "zh",
  з: "z",
  и: "y",
  і: "i",
  ї: "yi",
  й: "j",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ь: "",
  ю: "yu",
  я: "ya",
};

export function generateFragranceSlug(
  brand: string,
  name: string,
  concentration: string
): string {
  const raw = `${brand} ${name} ${concentration}`;
  return raw
    .toLowerCase()
    .split("")
    .map((char) => UA_TO_LATIN[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}
```

### Price Formatting Utility

```typescript
// src/lib/formatPrice.ts

/** Format kopiykas to display price: 285000 → "2 850 ₴" */
export function formatPrice(kopiykas: number): string {
  const uah = Math.floor(kopiykas / 100);
  return `${uah.toLocaleString("uk-UA")} ₴`;
}

/** Format price per ml: (28000, 10) → "28.00 ₴/мл" */
export function formatPricePerMl(kopiykas: number, volumeMl: number): string {
  if (volumeMl <= 0) return "—";
  const pricePerMl = kopiykas / 100 / volumeMl;
  return `${pricePerMl.toFixed(2)} ₴/мл`;
}

/** Convert kopiykas to currency number: 285000 → 2850 */
export function kopiykasToCurrency(kopiykas: number): number {
  return kopiykas / 100;
}
```

### Seed Script Structure

```typescript
// scripts/seed.ts
import { db } from "../src/server/db";
import {
  masterFragrances,
  fragranceNotes,
} from "../src/server/db/schema/catalog";
import { users } from "../src/server/db/schema/users";
import { generateFragranceSlug } from "../src/lib/slug";
import { hash } from "bcryptjs";
import { sql } from "drizzle-orm";

interface SeedFragrance {
  name: string;
  brand: string;
  concentration: "edt" | "edp" | "parfum" | "cologne" | "eau_fraiche";
  gender: "masculine" | "feminine" | "unisex";
  year?: number;
  perfumer?: string;
  description?: string;
  notes: { type: "top" | "heart" | "base"; name: string }[];
}

async function main() {
  console.log("🌱 Starting seed...");

  // Enable pg_trgm
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

  // Create trigram indexes
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS idx_fragrances_name_trgm
      ON master_fragrances USING gin(name gin_trgm_ops)
  `);
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS idx_fragrances_brand_trgm
      ON master_fragrances USING gin(brand gin_trgm_ops)
  `);

  // Seed admin user
  const adminPasswordHash = await hash("admin123456", 12);
  await db
    .insert(users)
    .values({
      name: "Admin",
      email: "admin@fragrance.ua",
      role: "admin",
      passwordHash: adminPasswordHash,
    })
    .onConflictDoNothing({ target: users.email });

  // Seed fragrances
  const fragrances: SeedFragrance[] = getSeedData(); // 500+ items
  let insertedCount = 0;

  for (const f of fragrances) {
    const slug = generateFragranceSlug(f.brand, f.name, f.concentration);

    const [inserted] = await db
      .insert(masterFragrances)
      .values({
        name: f.name,
        brand: f.brand,
        slug,
        concentration: f.concentration,
        gender: f.gender,
        year: f.year,
        perfumer: f.perfumer,
        description: f.description,
      })
      .onConflictDoNothing({ target: masterFragrances.slug })
      .returning();

    if (inserted) {
      insertedCount++;
      if (f.notes.length > 0) {
        await db.insert(fragranceNotes).values(
          f.notes.map((n) => ({
            fragranceId: inserted.id,
            type: n.type,
            name: n.name,
          }))
        );
      }
    }
  }

  console.log(`✅ Seed complete: ${insertedCount} fragrances inserted`);
}

main()
  .catch(console.error)
  .finally(() => process.exit());
```

The `getSeedData()` function should return 500+ fragrances. Structure the data as a large array or import from a JSON file. Include at minimum 20-30 brands with 10-25 fragrances each, covering various concentrations and genders.

### Admin Catalog CRUD — Zod Schemas

```typescript
// src/lib/validators/catalog.ts
import { z } from "zod";

export const createFragranceSchema = z.object({
  name: z.string().min(1, "Назва обов'язкова"),
  brand: z.string().min(1, "Бренд обов'язковий"),
  concentration: z.enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"]),
  gender: z.enum(["masculine", "feminine", "unisex"]),
  year: z.number().int().min(1900).max(2030).optional(),
  perfumer: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  notes: z
    .array(
      z.object({
        type: z.enum(["top", "heart", "base"]),
        name: z.string().min(1),
      })
    )
    .optional()
    .default([]),
});

export const updateFragranceSchema = z.object({
  id: z.string().uuid(),
  // name, brand, slug are IMMUTABLE — not included
  concentration: z
    .enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"])
    .optional(),
  gender: z.enum(["masculine", "feminine", "unisex"]).optional(),
  year: z.number().int().min(1900).max(2030).optional(),
  perfumer: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  notes: z
    .array(
      z.object({
        type: z.enum(["top", "heart", "base"]),
        name: z.string().min(1),
      })
    )
    .optional(),
});
```

### Admin Catalog Page — UI

- **Efficient dashboard styling** — no Playfair, no premium animations
- Table with: columns sortable by name, brand, year
- Search: debounced 300ms, filters table client-side or re-fetches
- Pagination: 25 items per page
- Create form: standard form layout, shadcn/ui inputs
- Notes editor: dynamic field array (React Hook Form `useFieldArray`)
- Slug preview: auto-generated below name + brand fields (read-only display)

### Anti-Patterns

- Do NOT make slugs editable after creation — immutable by design
- Do NOT use autoincrement IDs — use uuid for all tables
- Do NOT store prices in this schema — prices belong to seller_listings (Story 3.1)
- Do NOT build search autocomplete UI yet — that's Story 2.3
- Do NOT build the public catalog browse page — that's Story 2.2
- Do NOT implement image upload for catalog — just store image_url (external URL or R2 URL set by admin)
- Do NOT skip the pg_trgm extension setup — it's critical for fuzzy search

### Dependencies

- Story 1.1 must be complete (project scaffold, DB connection, Drizzle config)
- Story 1.2 must be complete (users table for admin user seeding)
- Story 1.3 must be complete (adminProcedure for CRUD routes)
- `transliteration` — optional, add via `pnpm add transliteration` if manual UA→Latin map is insufficient
- `tsx` — for running seed script: should be in devDependencies already from T3

### Seed Data Coverage

Minimum brand coverage for 500+ fragrances:

| Brand            | ~Count | Notes                                                               |
| ---------------- | ------ | ------------------------------------------------------------------- |
| Dior             | 25     | Sauvage (3 concentrations), Homme, Fahrenheit, Joy, Miss Dior...    |
| Chanel           | 25     | Bleu (3), Allure, Chance, Coco Mademoiselle, No.5...                |
| Tom Ford         | 30     | Private Blend collection + signature line                           |
| Creed            | 20     | Aventus, GIT, SMW, Viking, Himalaya...                              |
| Parfums de Marly | 20     | Layton, Herod, Pegasus, Sedley...                                   |
| MFK              | 15     | Baccarat Rouge 540, Gentle Fluidity, Amyris...                      |
| Versace          | 20     | Eros, Dylan Blue, Pour Homme, Bright Crystal...                     |
| Prada            | 15     | Luna Rossa, L'Homme, Infusion d'Iris...                             |
| YSL              | 20     | La Nuit de l'Homme, Y, Libre, Black Opium...                        |
| Armani           | 20     | Acqua di Gio (3), Code, Stronger With You...                        |
| Guerlain         | 15     | Shalimar, L'Homme Idéal, Mon Guerlain...                            |
| Hermès           | 15     | Terre d'Hermès, Un Jardin, Twilly...                                |
| Amouage          | 20     | Interlude, Reflection, Jubilation, Memoir...                        |
| Xerjoff          | 15     | Naxos, Erba Pura, Nio, Alexandria II...                             |
| Nishane          | 15     | Hacivat, Hundred Silent Ways, Ani...                                |
| Initio           | 10     | Side Effect, Rehab, Oud for Greatness...                            |
| Other niche      | ~200   | Byredo, Le Labo, Mancera, Montale, Kilian, Tiziana Terenzi, Memo... |

### References

- [Source: architecture.md#Database Design] — Drizzle schemas by domain module, pg_trgm, FTS
- [Source: architecture.md#Implementation Patterns] — snake_case DB, money as kopiykas
- [Source: architecture.md#Master Catalog Architecture] — slug format, admin CRUD
- [Source: prd.md#FR7, FR14] — admin catalog management, fragrance requests
- [Source: epics.md#Story 2.1] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Completion Notes List

### File List
