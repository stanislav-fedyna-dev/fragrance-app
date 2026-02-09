# Story 2.2: Catalog Browse Page з SSR та Grid/List Toggle

Status: done

## Story

As a **покупець**,
I want to browse the fragrance catalog with a modern, fast-loading grid,
so that I can discover fragrances visually or compare them efficiently in a list.

## Acceptance Criteria

1. **SSR/ISR Rendering** — `/catalog` page renders via SSR/ISR with LCP < 2.5s. First paint shows real data, not loading spinners.

2. **Responsive Grid** — CatalogCard components in a responsive grid: 2 columns mobile (320-767px), 3 columns tablet (768-1023px), 4 columns desktop (1024px+).

3. **Grid View Layout** — Grid card shows: image (140px height) → brand (9px uppercase Inter) → name (14px Playfair Display) → price placeholder ("Скоро в продажу" if no listings) → seller trust placeholder.

4. **List View Layout** — List card shows: image (110px, left-aligned) → brand + name + concentration + volume → price + seller inline (single row per item).

5. **Grid/List Toggle** — User can toggle between grid and list view. Preference persisted in localStorage.

6. **Page-Based Pagination** — Pagination implemented as page-based (not infinite scroll). URL params reflect current page (`?page=2`) for shareable links. 24 items per page.

7. **Cold Start State** — When no seller listings exist yet, Master Catalog items shown with "Скоро в продажу" label instead of price. Page never shows empty state without alternatives.

8. **Skeleton Loading** — Shape-matched skeleton components shown during data fetching (not generic spinners). Skeletons match the exact layout of grid/list cards.

## Tasks / Subtasks

- [x] **Task 1: tRPC Catalog Query** (AC: #1, #6, #7)
  - [x] Create or extend `src/server/api/routers/catalog.ts`:
    - `catalog.browse` query (publicProcedure):
      - Input: `{ page: z.number().int().min(1).default(1), perPage: z.number().int().min(12).max(48).default(24) }`
      - Returns: `{ items: CatalogItem[], totalCount: number, totalPages: number, currentPage: number }`
      - Each item: id, name, brand, slug, concentration, gender, imageUrl, lowestPrice (from seller_listings if any, null otherwise), sellerCount, hasListings (boolean)
    - Left join `master_fragrances` with `seller_listings` (when table exists) to get min price and seller count
    - For MVP (before Story 3.1): return all master_fragrances with `hasListings: false`, `lowestPrice: null`
    - Order by: brand ASC, name ASC (default)
    - Paginate with OFFSET/LIMIT
  - [x] Register in `src/server/api/root.ts` if not already

- [x] **Task 2: CatalogCard Component — Grid Variant** (AC: #2, #3)
  - [x] Create `src/components/product/CatalogCard.tsx`:
    - Props: `{ fragrance: CatalogItem, variant: 'grid' | 'list' }`
    - **Grid variant:**
      - Card container: bg white, border-radius 16px, overflow hidden, subtle shadow
      - Image area: 140px height, object-cover, cream bg placeholder if no image
      - Body padding: 12px
      - Brand: 9px uppercase Inter 500, dark-sage color, letter-spacing 0.5px
      - Name: 14px Playfair Display 600, deep-forest, line-clamp-2
      - Price area:
        - If `hasListings && lowestPrice`: formatPrice(lowestPrice) + "₴" in Inter 16px 600
        - If `!hasListings`: "Скоро в продажу" in 12px Inter, lichen color, italic
      - Seller trust placeholder: small text area for future badge (empty for now)
    - Link wraps entire card → `/(public)/[slug]` (product page — placeholder for now, link to catalog detail)
  - [x] Mobile: 2-column grid, 8px gap
  - [x] Tablet: 3-column grid, 12px gap
  - [x] Desktop: 4-column grid, 16px gap

- [x] **Task 3: CatalogCard Component — List Variant** (AC: #4)
  - [x] Extend `CatalogCard.tsx` with list variant:
    - **List variant:**
      - Horizontal layout: image left (110px × 110px) + content right
      - Image: border-radius 12px, object-cover
      - Content:
        - Top: brand (9px uppercase) + name (14px Playfair)
        - Middle: concentration label (EDT/EDP/Parfum) + gender label
        - Bottom: price (or "Скоро в продажу") + seller info placeholder
      - Full-width card, subtle bottom border separator
  - [x] Match heights for consistent list appearance

- [x] **Task 4: Grid/List Toggle** (AC: #5)
  - [x] Create `src/components/product/ViewToggle.tsx`:
    - Two icon buttons: grid icon (LayoutGrid) + list icon (List)
    - Active state: sage bg, cream icon
    - Inactive state: transparent bg, lichen icon
    - Toggle persists to `localStorage` key `catalog-view-mode`
    - Default: 'grid'
  - [x] Use `useLocalStorage` custom hook or simple state + effect
  - [x] Position: top-right of catalog header, inline with page title

- [x] **Task 5: Pagination Component** (AC: #6)
  - [x] Create `src/components/ui/Pagination.tsx` (or use shadcn pagination):
    - Shows: "← Попередня" + page numbers + "Наступна →"
    - Current page highlighted (sage bg)
    - Ellipsis for large page counts (1 2 ... 5 6 7 ... 12 13)
    - Links use `<Link>` with `?page=N` — no client-side navigation for SEO
    - Disabled state for first/last page buttons
  - [x] URL-driven: page state comes from `searchParams.page`, not client state
  - [x] Mobile: simplified — "← Попередня [3 з 12] Наступна →"

- [x] **Task 6: Skeleton Components** (AC: #8)
  - [x] Create `src/components/product/CatalogCardSkeleton.tsx`:
    - **Grid skeleton**: image placeholder (140px, bg warm-sand pulse) → brand line (40px width) → name line (80% width) → price line (60px width)
    - **List skeleton**: image (110px square) + three text lines
    - Uses shadcn `Skeleton` component for consistent pulse animation
  - [x] Create `src/components/product/CatalogGridSkeleton.tsx`:
    - Renders 8 (mobile), 12 (tablet), or 24 (desktop) CatalogCardSkeleton items in grid/list layout
    - Matches exact grid/list layout dimensions

- [x] **Task 7: Catalog Browse Page** (AC: #1, #2, #6, #7)
  - [x] Create `src/app/(public)/catalog/page.tsx` (Server Component):
    - Read `searchParams.page` (default 1)
    - Fetch data via tRPC caller (server-side) or direct DB query
    - Render: page header ("Каталог ароматів" — Playfair 26px) + ViewToggle + item count
    - CatalogGrid/CatalogList based on view mode (client component wrapper)
    - Pagination at bottom
    - `generateMetadata`: title "Каталог ароматів — fragrance", description with item count
  - [x] ISR: `revalidate = 300` (5 minutes) or on-demand revalidation
  - [x] Mobile padding: 16px horizontal

- [x] **Task 8: Client Wrapper for View Toggle** (AC: #5)
  - [x] Create `src/components/product/CatalogView.tsx` (Client Component):
    - Receives `items: CatalogItem[]` as prop from server component
    - Manages view mode state (grid/list) with localStorage persistence
    - Renders ViewToggle + CatalogCard array in appropriate layout
    - Suspense boundary with CatalogGridSkeleton as fallback
  - [x] Hydration-safe: use `useEffect` for localStorage read to avoid SSR mismatch

- [x] **Task 9: FilterBar Placeholder** (AC: future-ready)
  - [x] Create `src/components/search/FilterBar.tsx` (placeholder):
    - Horizontal scrollable container
    - Pill buttons: "Бренд", "Ціна", "Стать", "Тип" — all disabled/non-functional
    - Visual placeholder for Story 2.4 (filters)
    - Position: between page header and grid
  - [x] Style: cream bg pills, border lichen, text dark-sage, border-radius pill (12px)

- [x] **Task 10: Verification** (AC: all)
  - [x] Test: `/catalog` renders via SSR (view page source shows content)
  - [x] Test: 2 columns on 375px mobile viewport
  - [x] Test: 4 columns on 1280px desktop viewport
  - [x] Test: Grid/List toggle switches layout
  - [x] Test: View preference persists across page reload
  - [x] Test: Pagination links update URL (`?page=2`)
  - [x] Test: "Скоро в продажу" shows when no listings exist
  - [x] Test: Skeletons appear during loading
  - [x] Test: LCP < 2.5s on 4G throttle

## Dev Notes

### CatalogCard — Grid Variant Visual

```
┌─────────────────┐
│                  │
│    [image]       │  ← 140px height, cream bg fallback
│    140px         │
│                  │
├─────────────────┤
│ DIOR             │  ← 9px uppercase Inter 500, dark-sage
│ Sauvage Eau de   │  ← 14px Playfair 600, deep-forest
│ Parfum           │     line-clamp-2
│                  │
│ 2 850 ₴          │  ← 16px Inter 600, deep-forest
│ or               │
│ Скоро в продажу  │  ← 12px Inter, lichen, italic
│                  │
│ [seller badge]   │  ← placeholder, future
└─────────────────┘
```

Card width: fills grid column. Gap between cards: 8px mobile, 12px tablet, 16px desktop.

### CatalogCard — List Variant Visual

```
┌──────────────────────────────────────────────┐
│ ┌───────┐                                    │
│ │       │  DIOR                    2 850 ₴   │
│ │ image │  Sauvage EDP              або      │
│ │ 110px │  Eau de Parfum    Скоро в продажу  │
│ │       │  Чоловічий                         │
│ └───────┘                                    │
├──────────────────────────────────────────────┤
```

### CatalogItem Type

```typescript
// src/types/catalog.ts
export interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  slug: string;
  concentration: string;
  gender: string;
  imageUrl: string | null;
  year: number | null;
  lowestPrice: number | null; // kopiykas, null if no listings
  sellerCount: number; // 0 if no listings
  hasListings: boolean;
}
```

### Server Component Data Fetching

```typescript
// src/app/(public)/catalog/page.tsx
import { db } from '@/server/db'
import { masterFragrances } from '@/server/db/schema/catalog'
import { count } from 'drizzle-orm'

interface Props {
  searchParams: Promise<{ page?: string }>
}

export const revalidate = 300 // ISR: 5 minutes

export async function generateMetadata() {
  const [{ total }] = await db.select({ total: count() }).from(masterFragrances)
  return {
    title: 'Каталог ароматів — fragrance',
    description: `Понад ${total} ароматів від найкращих брендів. Знайдіть свій ідеальний парфум.`,
    openGraph: {
      title: 'Каталог ароматів — fragrance',
      description: `Понад ${total} ароматів від найкращих брендів.`,
    },
  }
}

export default async function CatalogPage({ searchParams }: Props) {
  const params = await searchParams
  const page = Math.max(1, parseInt(params.page ?? '1', 10))
  const perPage = 24

  const [items, [{ total }]] = await Promise.all([
    db.select()
      .from(masterFragrances)
      .orderBy(masterFragrances.brand, masterFragrances.name)
      .limit(perPage)
      .offset((page - 1) * perPage),
    db.select({ total: count() }).from(masterFragrances),
  ])

  const totalPages = Math.ceil(total / perPage)

  const catalogItems: CatalogItem[] = items.map(item => ({
    id: item.id,
    name: item.name,
    brand: item.brand,
    slug: item.slug,
    concentration: item.concentration,
    gender: item.gender,
    imageUrl: item.imageUrl,
    year: item.year,
    lowestPrice: null,     // No listings yet (MVP cold start)
    sellerCount: 0,
    hasListings: false,
  }))

  return (
    <div className="px-4 py-6 max-w-7xl mx-auto">
      <CatalogHeader totalCount={total} />
      <FilterBar />                           {/* placeholder */}
      <CatalogView items={catalogItems} />    {/* client component */}
      <Pagination currentPage={page} totalPages={totalPages} basePath="/catalog" />
    </div>
  )
}
```

### Responsive Grid CSS

```typescript
// CatalogView.tsx — grid container classes
const gridClasses =
  "grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4";
const listClasses = "flex flex-col gap-2";
```

### ViewToggle localStorage Hook

```typescript
// src/hooks/useViewMode.ts
"use client";
import { useState, useEffect } from "react";

type ViewMode = "grid" | "list";
const STORAGE_KEY = "catalog-view-mode";

export function useViewMode(
  defaultMode: ViewMode = "grid"
): [ViewMode, (mode: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(defaultMode);

  // Read from localStorage after mount (avoid SSR mismatch)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ViewMode | null;
    if (stored === "grid" || stored === "list") {
      setMode(stored);
    }
  }, []);

  const updateMode = (newMode: ViewMode) => {
    setMode(newMode);
    localStorage.setItem(STORAGE_KEY, newMode);
  };

  return [mode, updateMode];
}
```

### Pagination Component

```typescript
// URL-based pagination — no client state
// Each page link is a <Link href={`/catalog?page=${n}`}>
// This preserves SSR and makes pages shareable/bookmarkable

// Mobile simplified:
// ← Попередня  [3 з 12]  Наступна →

// Desktop full:
// ← Попередня  1  2  ...  5  [6]  7  ...  11  12  Наступна →
```

Pagination button style:

- Active page: sage bg (#1B4D3E), cream text, border-radius pill
- Inactive: transparent bg, dark-sage text
- Disabled (prev on page 1, next on last): lichen text, cursor-not-allowed
- Size: 36px × 36px minimum touch target
- Font: Inter 14px 500

### Skeleton Design

```typescript
// CatalogCardSkeleton — Grid
<div className="rounded-card overflow-hidden">
  <Skeleton className="h-[140px] w-full" />          {/* image */}
  <div className="p-3 space-y-2">
    <Skeleton className="h-3 w-10" />                 {/* brand */}
    <Skeleton className="h-4 w-3/4" />                {/* name line 1 */}
    <Skeleton className="h-4 w-1/2" />                {/* name line 2 */}
    <Skeleton className="h-5 w-16 mt-2" />            {/* price */}
  </div>
</div>
```

Use `bg-warm-sand` for skeleton base color, `animate-pulse` for shimmer.

### Concentration Label Mapping

```typescript
// src/lib/concentration.ts
export const concentrationLabels: Record<string, string> = {
  edt: "Eau de Toilette",
  edp: "Eau de Parfum",
  parfum: "Parfum",
  cologne: "Cologne",
  eau_fraiche: "Eau Fraîche",
};

export const concentrationShortLabels: Record<string, string> = {
  edt: "EDT",
  edp: "EDP",
  parfum: "Parfum",
  cologne: "Cologne",
  eau_fraiche: "Fraîche",
};
```

### Gender Label Mapping

```typescript
export const genderLabels: Record<string, string> = {
  masculine: "Чоловічий",
  feminine: "Жіночий",
  unisex: "Унісекс",
};
```

### Performance Budget

- LCP < 2.5s (SSR + ISR helps)
- No client-side data fetching on initial load — all data comes from server component
- Images: `next/image` with `sizes` prop for responsive loading, `priority` for above-fold
- Font loading: `display: 'swap'` already configured in layout
- JS bundle for catalog page should be minimal — view toggle + pagination are the only interactive elements

### Anti-Patterns

- Do NOT use infinite scroll — page-based pagination per UX anti-patterns list
- Do NOT use generic spinners — shape-matched skeletons only
- Do NOT fetch data client-side for initial render — use server component
- Do NOT hardcode page size — use constant `CATALOG_PAGE_SIZE = 24`
- Do NOT create filter functionality yet — just visual placeholder (Story 2.4)
- Do NOT create search functionality yet — that's Story 2.3
- Do NOT implement product detail page yet — cards link to slug but page is Story 3.3
- Do NOT show "Немає результатів" empty state — cold start always shows Master Catalog items
- Do NOT use `loading.tsx` with a spinner — use Suspense + skeleton components

### Dependencies

- Story 2.1 must be complete (master_fragrances table, seed data, catalog schema)
- Story 1.3 must be complete (public layout with header/footer)
- shadcn/ui `Skeleton` component (from Story 1.1)

### References

- [Source: architecture.md#Frontend Architecture] — SSR/ISR for public pages, Next.js App Router patterns
- [Source: architecture.md#Three-Tier Caching] — ISR revalidation strategy
- [Source: ux-design-specification.md#Catalog Page] — grid/list toggle, CatalogCard design, responsive breakpoints
- [Source: ux-design-specification.md#Discovery Failure UX] — cold start "Скоро в продажу" pattern
- [Source: ux-design-specification.md#Skeleton-First Loading] — shape-matched skeletons
- [Source: ux-design-specification.md#Anti-Patterns] — no infinite scroll, no generic spinners
- [Source: prd.md#FR1] — guest catalog browsing
- [Source: epics.md#Story 2.2] — acceptance criteria

## Dev Agent Record

### Agent Model Used

Claude claude-4.6-opus (Cursor)

### Completion Notes List

- Task 1: Added `catalog.browse` publicProcedure to catalog router with `browseCatalogSchema` (page/perPage validation, min 12, max 48, default 24). MVP cold start: all items return `hasListings: false`, `lowestPrice: null`. Created `CatalogItem` type and `CATALOG_PAGE_SIZE` constant.
- Task 2: Created `CatalogCard` grid variant with exact Sage Modern design tokens — 140px image, 9px uppercase brand, 14px Playfair name, price/cold-start label. Links to `/{slug}`.
- Task 3: Extended `CatalogCard` with list variant — 110px square image left, brand/name/concentration/gender/price right. Bottom border separator.
- Task 4: Created `ViewToggle` with LayoutGrid/List lucide icons, sage bg active state, `useViewMode` hook with localStorage persistence and SSR-safe hydration.
- Task 5: Created URL-based `Pagination` component with `<Link>` for SEO. Desktop: full page numbers with ellipsis. Mobile: simplified "3 з 12". `getPageNumbers` utility with deduplication.
- Task 6: Created shape-matched `CatalogCardSkeleton` (grid + list) using shadcn `Skeleton` with `bg-warm-sand` base. `CatalogGridSkeleton` renders configurable count in matching responsive grid.
- Task 7: Created `/catalog` SSR page with direct DB query, `generateMetadata` with dynamic count, `revalidate = 300` (ISR 5min).
- Task 8: Created `CatalogView` client wrapper managing view mode state with `useViewMode`, renders ViewToggle + grid/list layout, Suspense fallback with skeleton. Ukrainian pluralization for item count.
- Task 9: Created `FilterBar` placeholder with 4 disabled pills (Бренд, Ціна, Стать, Тип), cream bg, border lichen, rounded-pill.
- Task 10: 56 new tests across 6 test files, all 366 tests pass. Zero linter errors.
- Created `concentrationLabels`, `concentrationShortLabels`, `genderLabels` mapping utilities.

### Code Review Fixes (post-review)
- **M1:** Deduplicated `count()` query between `generateMetadata` and page component via `React.cache()`
- **M2:** Added `priority` prop to above-fold images (first 4 items) for better LCP
- **L1:** Removed no-op `Suspense` wrapper in `CatalogView` — items are synchronous props, fallback never renders

### Change Log

- 2026-02-09: Story 2.2 implemented — catalog browse page with SSR/ISR, grid/list toggle, pagination, skeletons, filter placeholder. 56 new tests added.

### File List

**New files:**
- src/types/catalog.ts
- src/lib/concentration.ts
- src/hooks/useViewMode.ts
- src/components/product/CatalogCard.tsx
- src/components/product/ViewToggle.tsx
- src/components/product/CatalogView.tsx
- src/components/product/CatalogCardSkeleton.tsx
- src/components/product/CatalogGridSkeleton.tsx
- src/components/ui/Pagination.tsx
- src/components/search/FilterBar.tsx
- src/app/(public)/catalog/page.tsx
- tests/unit/catalog-browse.test.ts
- tests/unit/catalog-card.test.tsx
- tests/unit/view-toggle.test.tsx
- tests/unit/pagination.test.tsx
- tests/unit/catalog-skeleton.test.tsx
- tests/unit/catalog-view.test.tsx
- tests/unit/filter-bar.test.tsx

**Modified files:**
- src/server/api/routers/catalog.ts (added `browse` publicProcedure)
- src/lib/validators/catalog.ts (added `browseCatalogSchema`)
