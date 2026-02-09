# Story 2.5: SEO та New Fragrance Request

Status: ready-for-dev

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

- [ ] **Task 1: Global SEO Configuration** (AC: #1, #2, #3)
  - [ ] Update `src/app/layout.tsx`:
    - Set `<html lang="uk">`
    - Export `metadata` with default title, description, OG defaults, `metadataBase`
  - [ ] Create `src/lib/seo.ts` utility:
    - `buildMetadata(options: SeoOptions): Metadata` helper function
    - Default OG image path: `/og-default.jpg` (1200x630)
    - Canonical URL builder that strips filter/sort params
  - [ ] Add default OG image placeholder to `public/og-default.jpg`

- [ ] **Task 2: Product Page SEO** (AC: #4, #10)
  - [ ] Create slug generation utility `src/lib/slugify.ts`:
    - `generateSlug(brand, name, concentration, volume): string`
    - Transliterate Cyrillic → Latin (use simple mapping table, no external lib)
    - Lowercase, replace spaces/special chars with hyphens, collapse multiple hyphens
    - Max 100 chars, trim trailing hyphens
  - [ ] Add `slug` column to `master_fragrances` table (text, unique, not null)
  - [ ] Create migration to generate slugs for existing fragrances
  - [ ] In product page `src/app/(public)/catalog/[slug]/page.tsx`:
    - `generateMetadata()`: title = "{name} — {brand} | Парфум Маркет", description from fragrance notes, OG image from fragrance image
    - JSON-LD `Product` schema in `<script type="application/ld+json">`
  - [ ] Create `src/components/seo/ProductJsonLd.tsx` component

- [ ] **Task 3: JSON-LD Product Schema** (AC: #4)
  - [ ] Create `src/components/seo/ProductJsonLd.tsx`:
    - Props: product data (name, description, brand, image, offers, rating)
    - Render `<script type="application/ld+json">` with Product schema
    - Offers: price in UAH (kopiykas → hryvnia), availability ("InStock" / "OutOfStock"), seller name
    - AggregateRating: if reviews exist, include ratingValue + reviewCount
    - Brand: as Organization with name
  - [ ] Include in product detail page layout

- [ ] **Task 4: Dynamic Sitemap** (AC: #5)
  - [ ] Create `src/app/api/sitemap.xml/route.ts`:
    - GET handler returns XML sitemap
    - Query all active master_fragrances with slugs → product URLs
    - Add static pages: `/`, `/catalog`, `/about`
    - Each entry: `<url><loc>`, `<lastmod>`, `<changefreq>`, `<priority>`
    - Product pages: priority 0.8, changefreq weekly
    - Catalog: priority 0.9, changefreq daily
    - Home: priority 1.0, changefreq daily
    - Set `Content-Type: application/xml`
  - [ ] Add ISR revalidation: `export const revalidate = 86400` (24h)

- [ ] **Task 5: robots.txt** (AC: #6)
  - [ ] Create `public/robots.txt`:
    ```
    User-agent: *
    Allow: /
    Disallow: /api/
    Disallow: /(seller)/
    Disallow: /(admin)/
    Sitemap: https://parfum-market.ua/api/sitemap.xml
    ```
  - [ ] Verify robots.txt accessible at `/robots.txt`

- [ ] **Task 6: Fragrance Request DB Schema** (AC: #8)
  - [ ] Add to `src/server/db/schema/catalog.ts`:
    - `concentrationEnum`: pgEnum for 'edp', 'edt', 'parfum', 'cologne'
    - `requestStatusEnum`: pgEnum for 'pending', 'approved', 'rejected'
    - `fragrance_requests` table: id, fragrance_name, brand_name, concentration, notes, requester_id (FK users), status default 'pending', admin_notes nullable, created_at, updated_at
  - [ ] Export from schema index
  - [ ] Run `pnpm db:push`

- [ ] **Task 7: Fragrance Request Form — Seller** (AC: #7)
  - [ ] Create `src/app/(seller)/catalog/request/page.tsx`
  - [ ] Create `src/components/seller/FragranceRequestForm.tsx`:
    - Inputs: Назва парфуму (text, required), Бренд (text, required), Концентрація (select: EDP/EDT/Parfum/Cologne), Додаткова інформація (textarea, optional)
    - Zod schema: `fragranceRequestSchema`
    - Submit via tRPC mutation `catalog.requestFragrance`
    - Success: toast "Запит надіслано! Ми розглянемо його найближчим часом"
    - Validation errors inline
  - [ ] Create tRPC mutation `catalog.requestFragrance`:
    - Protected: seller role required
    - Insert into `fragrance_requests`
    - Return created request

- [ ] **Task 8: Admin Request Queue** (AC: #9)
  - [ ] Create `src/app/(admin)/catalog/requests/page.tsx`:
    - List of pending requests, sorted by `created_at` DESC
    - Each row: fragrance name, brand, concentration, requester name, date, actions
  - [ ] Create `src/components/admin/FragranceRequestCard.tsx`:
    - Show request details
    - "Схвалити" button → opens dialog to confirm + optional admin notes → creates master_fragrances entry, updates request status to 'approved'
    - "Відхилити" button → opens dialog for rejection reason → updates status to 'rejected' + admin_notes
  - [ ] Create tRPC mutations:
    - `admin.approveFragranceRequest({ requestId, adminNotes? })` — creates fragrance + updates request
    - `admin.rejectFragranceRequest({ requestId, reason })` — updates request status + admin_notes
  - [ ] Status badge: Очікує (yellow), Схвалено (green), Відхилено (red)

- [ ] **Task 9: Link from Search "Not Found"** (AC: #7)
  - [ ] In SearchDropdown (from Story 2.3), "Не знайшли? Запропонувати додати" link:
    - If user is authenticated seller → navigate to `/(seller)/catalog/request/`
    - If user is buyer → show tooltip "Тільки продавці можуть пропонувати парфуми"
    - If not authenticated → navigate to `/login?callbackUrl=/(seller)/catalog/request/`

- [ ] **Task 10: Verification** (AC: all)
  - [ ] View page source of home → correct `<html lang="uk">`, meta tags, OG tags
  - [ ] Product page → JSON-LD script tag with valid Product schema (test via Google Rich Results Test)
  - [ ] `/api/sitemap.xml` → valid XML with all product URLs
  - [ ] `/robots.txt` → correct content with sitemap reference
  - [ ] Seller submits fragrance request → appears in admin queue
  - [ ] Admin approves → new fragrance in master catalog
  - [ ] Admin rejects → request marked rejected with reason
  - [ ] Share product URL on Telegram → preview shows title, description, image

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

### Debug Log References

### Completion Notes List

### File List
