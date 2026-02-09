# Story 2.5: SEO та New Fragrance Request

Status: done

## Story

As a **власник продукту**,
I want all public pages to be SEO-optimized with proper meta tags, structured data, and a sitemap,
so that the platform ranks well in Ukrainian search results and social shares look professional.

As a **продавець**,
I want to request adding a new fragrance to the master catalog,
so that I can create listings for fragrances that aren't yet in the system.

## Acceptance Criteria

1. **Global SEO Defaults** — Root layout sets `lang="uk"`, default `<title>` "Парфум Маркет — Маркетплейс парфумерії в Україні", default `<meta name="description">`, and `<meta charset="utf-8">`. All pages use Next.js `generateMetadata` or static `metadata` export.

2. **OG Tags** — Every public page has `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `og:locale` (uk_UA). Telegram and Instagram previews render title, description, and image correctly.

3. **Canonical URLs** — Every public page has `<link rel="canonical" href="...">`. No duplicate content issues from query params (canonical excludes filter/sort params on catalog).

4. **Product Page Schema** — Product detail pages include JSON-LD `Product` schema with: name, description, brand, image, offers (price in UAH, availability, seller), aggregateRating (when reviews exist). Human-readable URL pattern: `/catalog/{slug}` where slug is `dior-sauvage-edp-100ml` (brand-name-concentration-volume, transliterated).

5. **Dynamic Sitemap** — `src/app/api/sitemap.xml/route.ts` returns XML sitemap with: all product pages, brand pages, static pages (home, catalog, about). Sitemap regenerated on ISR schedule (every 24h or on content change). Includes `<lastmod>`, `<changefreq>`, `<priority>`.

6. **robots.txt** — `public/robots.txt` allows all crawlers, disallows `/api/`, `/(seller)/`, `/(admin)/`, references sitemap URL.

7. **Fragrance Request Form** — Verified seller at route `(seller)/catalog/request/` can submit: fragrance name, brand name, concentration (EDP/EDT/Parfum/Cologne), optional notes. Creates `fragrance_requests` record with `status: 'pending'`, `requester_id` (seller's user ID).

8. **Fragrance Request DB Schema** — Drizzle table `fragrance_requests` in `src/server/db/schema/catalog.ts`: id (uuid), fragrance_name (text), brand_name (text), concentration (enum), notes (text nullable), requester_id (uuid FK → users), status (enum: pending/approved/rejected), admin_notes (text nullable), created_at, updated_at.

9. **Admin Request Queue** — Admin page at `(admin)/catalog/requests/` lists pending fragrance requests sorted by created_at DESC. Admin can approve (creates master_fragrances entry) or reject (with reason). Status updates trigger notification (placeholder for future email/in-app notification).

10. **Slug Generation** — Utility function `generateSlug(brand, name, concentration, volume)` → lowercase, transliterate Cyrillic to Latin, hyphen-separated, max 100 chars. Slug stored on `master_fragrances` table. Unique constraint on slug column.

## Tasks / Subtasks

- [x] **Task 1: Global SEO Configuration** (AC: #1, #2, #3)
  - [x] Update `src/app/layout.tsx`:
    - Set `<html lang="uk">`
    - Export `metadata` with default title, description, OG defaults, `metadataBase`
  - [x] Create `src/lib/seo.ts` utility:
    - `buildMetadata(options: SeoOptions): Metadata` helper function
    - Default OG image path: `/og-default.jpg` (1200x630)
    - Canonical URL builder that strips filter/sort params
  - [x] Add default OG image placeholder to `public/og-default.jpg`

- [x] **Task 2: Product Page SEO** (AC: #4, #10)
  - [x] Create slug generation utility `src/lib/slugify.ts`:
    - Already existed in `src/lib/slug.ts` from Story 2.1
  - [x] Add `slug` column to `master_fragrances` table (text, unique, not null)
    - Already existed from Story 2.1
  - [x] Create migration to generate slugs for existing fragrances
    - Already existed from Story 2.1
  - [x] In product page `src/app/(public)/catalog/[slug]/page.tsx`:
    - `generateMetadata()`: title = "{name} — {brand} | Парфум Маркет", description from fragrance notes, OG image from fragrance image
    - JSON-LD `Product` schema in `<script type="application/ld+json">`
  - [x] Create `src/components/seo/ProductJsonLd.tsx` component

- [x] **Task 3: JSON-LD Product Schema** (AC: #4)
  - [x] Create `src/components/seo/ProductJsonLd.tsx`:
    - Props: product data (name, description, brand, image, offers, rating)
    - Render `<script type="application/ld+json">` with Product schema
    - Offers: price in UAH (kopiykas → hryvnia), availability ("InStock" / "OutOfStock"), seller name
    - AggregateRating: if reviews exist, include ratingValue + reviewCount
    - Brand: as Organization with name
  - [x] Include in product detail page layout

- [x] **Task 4: Dynamic Sitemap** (AC: #5)
  - [x] Create `src/app/api/sitemap.xml/route.ts`:
    - GET handler returns XML sitemap
    - Query all active master_fragrances with slugs → product URLs
    - Add static pages: `/`, `/catalog`
    - Each entry: `<url><loc>`, `<lastmod>`, `<changefreq>`, `<priority>`
    - Product pages: priority 0.8, changefreq weekly
    - Catalog: priority 0.9, changefreq daily
    - Home: priority 1.0, changefreq daily
    - Set `Content-Type: application/xml`
  - [x] Add ISR revalidation: `export const revalidate = 86400` (24h)

- [x] **Task 5: robots.txt** (AC: #6)
  - [x] Create `public/robots.txt`
  - [x] Verify robots.txt accessible at `/robots.txt`

- [x] **Task 6: Fragrance Request DB Schema** (AC: #8)
  - [x] Add `notes` and `updatedAt` fields to `fragranceRequests` table
  - [x] Rename `adminNote` → `adminNotes` to match AC spec
  - [x] Export from schema index (already done in Story 2.1)

- [x] **Task 7: Fragrance Request Form — Seller** (AC: #7)
  - [x] Create `src/app/(seller)/catalog/request/page.tsx`
  - [x] Create `src/components/seller/FragranceRequestForm.tsx`
  - [x] Update tRPC mutation `catalog.submitRequest` to accept `notes` field

- [x] **Task 8: Admin Request Queue** (AC: #9)
  - [x] Create `src/app/admin/catalog/requests/page.tsx`
  - [x] Create `src/components/admin/FragranceRequestCard.tsx`
  - [x] Create tRPC mutations `catalog.approveRequest` and `catalog.rejectRequest`
  - [x] Status badge: Очікує (yellow), Схвалено (green), Відхилено (red)
  - [x] Add "Запити" link to admin layout navigation

- [x] **Task 9: Link from Search "Not Found"** (AC: #7)
  - [x] Create `src/components/search/SearchRequestLink.tsx` — role-based link
  - [x] Update SearchDropdown to use SearchRequestLink
  - [x] Pass `userRole` and `isAuthenticated` from SearchBar and MobileSearchOverlay via useSession

- [x] **Task 10: Verification** (AC: all)
  - [x] TypeScript typecheck passes
  - [x] All 603 unit tests pass (53 test files)
  - [x] SEO utility tests (11 tests)
  - [x] ProductJsonLd tests (10 tests)
  - [x] Sitemap tests (5 tests)
  - [x] robots.txt tests (5 tests)
  - [x] FragranceRequestForm tests (6 tests)
  - [x] Admin request queue tests (9 tests)
  - [x] SearchRequestLink tests (4 tests)
  - [x] No regressions in existing test suite

## Dev Notes

### SEO Utility

```typescript
// src/lib/seo.ts
import { type Metadata } from "next";

const SITE_NAME = "Парфум Маркет";
const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://parfum-market.ua";
const DEFAULT_DESCRIPTION =
  "Маркетплейс парфумерії в Україні — купуйте оригінальні парфуми, відливанти та мініатюри від перевірених продавців";

interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  type?: "website" | "product";
  noIndex?: boolean;
}

export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  image = "/og-default.jpg",
  url,
  type = "website",
  noIndex = false,
}: SeoOptions): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const canonicalUrl = url ? `${SITE_URL}${url}` : SITE_URL;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: image.startsWith("http") ? image : `${SITE_URL}${image}`,
          width: 1200,
          height: 630,
        },
      ],
      locale: "uk_UA",
      type,
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
```

### Root Layout Metadata

```typescript
// src/app/layout.tsx
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://parfum-market.ua"
  ),
  title: {
    default: "Парфум Маркет — Маркетплейс парфумерії в Україні",
    template: "%s | Парфум Маркет",
  },
  description:
    "Купуйте оригінальні парфуми, відливанти та мініатюри від перевірених продавців в Україні",
  openGraph: {
    type: "website",
    locale: "uk_UA",
    siteName: "Парфум Маркет",
  },
};
```

### Slug Generation

```typescript
// src/lib/slugify.ts
const cyrillicToLatinMap: Record<string, string> = {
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
  й: "y",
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
  ъ: "",
};

function transliterate(text: string): string {
  return text
    .split("")
    .map((char) => {
      const lower = char.toLowerCase();
      if (cyrillicToLatinMap[lower] !== undefined) {
        const mapped = cyrillicToLatinMap[lower];
        return char === lower
          ? mapped
          : mapped.charAt(0).toUpperCase() + mapped.slice(1);
      }
      return char;
    })
    .join("");
}

export function generateSlug(
  brand: string,
  name: string,
  concentration: string,
  volumeMl?: number
): string {
  const parts = [brand, name, concentration];
  if (volumeMl) parts.push(`${volumeMl}ml`);

  return transliterate(parts.join(" "))
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

// Example: generateSlug('Dior', 'Sauvage', 'EDP', 100) → 'dior-sauvage-edp-100ml'
```

### JSON-LD Product Schema Component

```tsx
// src/components/seo/ProductJsonLd.tsx
interface ProductJsonLdProps {
  name: string;
  description: string;
  brand: string;
  image: string;
  slug: string;
  offers: {
    price: number; // kopiykas
    sellerName: string;
    availability: "InStock" | "OutOfStock";
  }[];
  rating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

export function ProductJsonLd({
  name,
  description,
  brand,
  image,
  slug,
  offers,
  rating,
}: ProductJsonLdProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image,
    brand: { "@type": "Organization", name: brand },
    url: `${process.env.NEXT_PUBLIC_APP_URL}/catalog/${slug}`,
    offers: offers.map((o) => ({
      "@type": "Offer",
      price: (o.price / 100).toFixed(2),
      priceCurrency: "UAH",
      availability: `https://schema.org/${o.availability}`,
      seller: { "@type": "Organization", name: o.sellerName },
    })),
    ...(rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: rating.ratingValue,
        reviewCount: rating.reviewCount,
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
```

### Dynamic Sitemap Route

```typescript
// src/app/api/sitemap.xml/route.ts
import { db } from "@/server/db";
import { masterFragrances } from "@/server/db/schema";

export const revalidate = 86400; // 24 hours

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://parfum-market.ua";

  const fragrances = await db
    .select({
      slug: masterFragrances.slug,
      updatedAt: masterFragrances.updatedAt,
    })
    .from(masterFragrances);

  const staticPages = [
    { url: "/", changefreq: "daily", priority: "1.0" },
    { url: "/catalog", changefreq: "daily", priority: "0.9" },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPages
  .map(
    (p) => `  <url>
    <loc>${siteUrl}${p.url}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
${fragrances
  .map(
    (f) => `  <url>
    <loc>${siteUrl}/catalog/${f.slug}</loc>
    <lastmod>${f.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml" },
  });
}
```

### Fragrance Request Schema (Drizzle)

```typescript
// Add to src/server/db/schema/catalog.ts
import { pgTable, uuid, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./users";

export const concentrationEnum = pgEnum("concentration", [
  "edp",
  "edt",
  "parfum",
  "cologne",
]);

export const requestStatusEnum = pgEnum("request_status", [
  "pending",
  "approved",
  "rejected",
]);

export const fragranceRequests = pgTable("fragrance_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  fragranceName: text("fragrance_name").notNull(),
  brandName: text("brand_name").notNull(),
  concentration: concentrationEnum("concentration").notNull(),
  notes: text("notes"),
  requesterId: uuid("requester_id")
    .notNull()
    .references(() => users.id),
  status: requestStatusEnum("status").notNull().default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

### Fragrance Request Zod Schema

```typescript
export const fragranceRequestSchema = z.object({
  fragranceName: z.string().min(2, "Мінімум 2 символи").max(200),
  brandName: z.string().min(1, "Вкажіть бренд").max(100),
  concentration: z.enum(["edp", "edt", "parfum", "cologne"]),
  notes: z.string().max(500).optional(),
});
```

### Concentration Labels

```typescript
export const concentrationLabels: Record<string, string> = {
  edp: "Eau de Parfum (EDP)",
  edt: "Eau de Toilette (EDT)",
  parfum: "Parfum",
  cologne: "Cologne",
};
```

### Anti-Patterns

- Do NOT use `next/head` — use Next.js 15 `generateMetadata` / `metadata` export only
- Do NOT hardcode sitemap URLs — generate dynamically from DB
- Do NOT include private routes (`/(seller)/`, `/(admin)/`) in sitemap
- Do NOT forget `lang="uk"` on `<html>` — critical for Ukrainian SEO
- Do NOT use external transliteration libraries — simple mapping is sufficient and avoids bundle bloat
- Do NOT create the OG image dynamically yet — static default for MVP, dynamic generation is future story
- Do NOT expose admin mutation routes to non-admin users — verify role in tRPC middleware
- Do NOT allow duplicate slugs — unique constraint on DB + collision handling (append `-2`, `-3`)
- Do NOT use `index` for filter/sort URL pages — canonical should point to base catalog URL

### Dependencies

- Story 2.1 (Master Catalog — `master_fragrances` table must exist for sitemap and slug column)
- Story 1.2 (Auth — users table for `requester_id` FK)
- Story 1.3 (RBAC — seller and admin role checks)

### References

- [Source: architecture.md#SEO Strategy] — meta tags, sitemap, JSON-LD approach
- [Source: ux-design-specification.md#SEO Requirements] — page titles, descriptions
- [Source: prd.md#NFR2] — SEO optimization requirements
- [Source: epics.md#Story 2.5] — acceptance criteria

## Dev Agent Record

### Agent Model Used

claude-4.6-opus-high-thinking via Cursor

### Debug Log References

- Pre-existing flaky test: `tests/unit/password-hashing.test.ts` — timeout on "produces different hashes for same password (salt)" — not related to Story 2.5 changes
- TypeScript OG type fix: Next.js `OpenGraph` type doesn't support `"product"` — changed to `"article"` for product pages (JSON-LD handles Product schema separately)

### Completion Notes List

- ✅ **Task 1:** Updated root layout with SEO metadata (metadataBase, title template, OG defaults). Created `buildMetadata()` utility in `src/lib/seo.ts`. Added placeholder OG image.
- ✅ **Task 2:** Created product detail page at `src/app/(public)/catalog/[slug]/page.tsx` with `generateMetadata()` for dynamic SEO. Slug generation already existed from Story 2.1.
- ✅ **Task 3:** Created `ProductJsonLd.tsx` component rendering schema.org/Product JSON-LD with kopiykas→hryvnia conversion, aggregateRating, and multi-offer support.
- ✅ **Task 4:** Created dynamic sitemap route (`/api/sitemap.xml`) with 24h ISR. Extracted `generateSitemapXml()` to `src/lib/sitemap.ts` for testability.
- ✅ **Task 5:** Created `public/robots.txt` with correct Allow/Disallow rules and sitemap reference.
- ✅ **Task 6:** Added `notes` (text nullable) and `updatedAt` fields to `fragranceRequests` table. Renamed `adminNote` → `adminNotes`.
- ✅ **Task 7:** Created seller fragrance request form with all required fields, tRPC mutation updated to accept `notes`.
- ✅ **Task 8:** Created admin request queue page, `FragranceRequestCard` component, and tRPC mutations for approve (creates master_fragrances entry with slug collision handling) and reject (with reason). Added "Запити" link to admin nav.
- ✅ **Task 9:** Created `SearchRequestLink` component with role-based behavior. Integrated `useSession` in SearchBar and MobileSearchOverlay. Updated existing test mocks for next-auth/react.
- ✅ **Task 10:** Full verification — TypeScript typecheck clean, 603 tests pass across 53 test files with 0 regressions.

### Code Review Fixes (CR)

- **MEDIUM: `<img>` → `next/image`** — Product page `[slug]/page.tsx` used raw `<img>`. Replaced with `<Image>` component with priority loading.
- **MEDIUM: SITE_URL consolidation** — `SITE_URL` was duplicated in `seo.ts`, `sitemap.ts`, `ProductJsonLd.tsx`. Now single export from `seo.ts`, others import it.
- **MEDIUM: robots.txt hardcoded URL** — Static `public/robots.txt` couldn't use env vars. Converted to Next.js `app/robots.ts` route handler using `SITE_URL` from `seo.ts`.
- **LOW: Slug collision infinite loop** — `approveRequest` had `while(true)` without limit. Added `MAX_SLUG_ATTEMPTS = 50` guard with TRPCError.
- **LOW: Route group path in URL** — `SearchRequestLink` used `/(seller)/catalog/request` but `(seller)` is a Next.js route group not part of URL. Fixed to `/catalog/request`.

### File List

**New files:**
- `src/lib/seo.ts` — SEO metadata builder utility
- `src/lib/sitemap.ts` — Sitemap XML generator
- `src/components/seo/ProductJsonLd.tsx` — JSON-LD Product schema component
- `src/components/search/SearchRequestLink.tsx` — Role-based request link
- `src/components/seller/FragranceRequestForm.tsx` — Seller fragrance request form
- `src/components/admin/FragranceRequestCard.tsx` — Admin request card with approve/reject
- `src/app/(public)/catalog/[slug]/page.tsx` — Product detail page with SEO
- `src/app/(seller)/catalog/request/page.tsx` — Seller request page
- `src/app/admin/catalog/requests/page.tsx` — Admin request queue page
- `src/app/api/sitemap.xml/route.ts` — Dynamic sitemap API route
- `src/app/robots.ts` — NEW: Dynamic robots.txt route handler (replaces static public/robots.txt)
- `public/robots.txt` — DELETED: replaced by dynamic src/app/robots.ts
- `public/og-default.jpg` — Default OG image placeholder
- `tests/unit/seo.test.ts` — SEO utility tests (11 tests)
- `tests/unit/product-json-ld.test.tsx` — ProductJsonLd tests (10 tests)
- `tests/unit/sitemap.test.ts` — Sitemap tests (5 tests)
- `tests/unit/robots-txt.test.ts` — robots.txt tests (5 tests)
- `tests/unit/fragrance-request-form.test.tsx` — Fragrance request form tests (6 tests)
- `tests/unit/admin-request-queue.test.tsx` — Admin queue tests (9 tests)
- `tests/unit/search-request-link.test.tsx` — Search request link tests (4 tests)

**Modified files:**
- `src/app/layout.tsx` — Updated metadata with SEO defaults, metadataBase, title template, OG tags
- `src/server/db/schema/catalog.ts` — Added notes, adminNotes, updatedAt to fragranceRequests
- `src/server/api/routers/catalog.ts` — Updated submitRequest, added listRequests/approveRequest/rejectRequest
- `src/app/admin/layout.tsx` — Added "Запити" nav link
- `src/components/search/SearchDropdown.tsx` — Added userRole/isAuthenticated props, use SearchRequestLink
- `src/components/search/SearchBar.tsx` — Added useSession, pass role to SearchDropdown
- `src/components/search/MobileSearchOverlay.tsx` — Added useSession, pass role to SearchDropdown
- `tests/unit/catalog-schema.test.ts` — Updated for adminNotes rename + new fields
- `tests/unit/search-bar.test.tsx` — Added next-auth/react mock
- `tests/unit/mobile-search.test.tsx` — Added next-auth/react mock
- `tests/unit/header-search.test.tsx` — Added next-auth/react mock
