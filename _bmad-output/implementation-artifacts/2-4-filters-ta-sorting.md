# Story 2.4: Filters та Sorting

Status: ready-for-dev

## Story

As a **покупець**,
I want to filter and sort the fragrance catalog by brand, price, gender, type, volume, and seller rating,
so that I can narrow down results and find the best option faster.

## Acceptance Criteria

1. **Mobile Filter Pills** — On mobile (<768px), horizontal scrollable filter pills row at the top of catalog. Each pill shows filter name; tapping opens a bottom sheet with options. Active filters shown as filled/highlighted pills with count badge.

2. **Desktop Sidebar** — On desktop (≥768px), left sidebar filter panel (280px width) with all filter categories expanded by default. Collapsible sections with chevron toggles.

3. **Brand Filter** — Multi-select checkbox list of brands. Shows top 10 brands sorted by listing count; "Показати всі" expands full list. Search input within brand filter for long lists.

4. **Price Filter** — Min/max price range inputs (integer, kopiykas stored, display as ₴). Inputs accept hryvnia values, convert to kopiykas for query. Debounced (500ms) to avoid excessive requests.

5. **Gender Filter** — Radio group: Усі (default), Чоловічі, Жіночі, Унісекс. Maps to `gender` enum on `master_fragrances`.

6. **Type Filter** — Checkbox group: Флакон, Відливант, Мініатюра. Maps to `type` enum on `seller_listings` (bottle/decant/miniature).

7. **Volume Range Filter** — Min/max volume in ml. Numeric inputs, debounced (500ms).

8. **Seller Rating Filter** — Minimum rating slider or select: від 4.0, від 4.5, від 4.8. Filters listings where seller's average rating ≥ selected value.

9. **URL Sync** — All active filters and sort reflected in URL search params (e.g., `?brand=Dior,Chanel&type=decant&minPrice=10000&sort=price_asc`). Direct URL access restores filters. Browser back/forward preserves state.

10. **Sort Options** — Dropdown with options: Рекомендовані (default, by relevance/popularity), Ціна ↑ (price_asc), Ціна ↓ (price_desc), Рейтинг (rating_desc), Новинки (newest), ₴/мл (price_per_ml_asc). Active sort shown in dropdown label.

11. **Scroll Position Preservation** — Navigating to product detail and pressing Back restores filter state, sort, and scroll position.

12. **Empty Results** — When filters yield zero results: show "За вашим запитом нічого не знайдено" message + "Спробуйте змінити фільтри" suggestion + "Скинути фільтри" CTA button.

13. **Active Filter Count + Reset** — Badge on mobile filter button showing active filter count. "Скинути фільтри" link visible when any filter is active → clears all filters and navigates to base `/catalog`.

## Tasks / Subtasks

- [ ] **Task 1: URL Search Params State Management** (AC: #9, #11)
  - [ ] Create `src/lib/catalogParams.ts`:
    - Define `CatalogFilters` type: `{ brands: string[], minPrice?: number, maxPrice?: number, gender?: string, types: string[], minVolume?: number, maxVolume?: number, minRating?: number, sort: SortOption, q?: string }`
    - Define `SortOption` type: `'recommended' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest' | 'price_per_ml_asc'`
    - `parseCatalogParams(searchParams: URLSearchParams): CatalogFilters` — parse URL to typed filters
    - `serializeCatalogParams(filters: CatalogFilters): URLSearchParams` — serialize filters to URL
    - Zod schema for validation of each param
  - [ ] Create `src/hooks/useCatalogFilters.ts`:
    - Read from `useSearchParams()`
    - Provide `setFilter(key, value)` that updates URL via `router.push` with shallow navigation
    - Provide `resetFilters()` → navigate to `/catalog`
    - Provide `activeFilterCount` computed value
  - [ ] Scroll position: use `scrollRestoration: 'manual'` + `sessionStorage` to store/restore scroll Y

- [ ] **Task 2: tRPC Catalog Query with Filters** (AC: #3–#8, #10)
  - [ ] Extend `catalog.list` (or create `catalog.filteredList`) tRPC query:
    - Input: `CatalogFilters` Zod schema
    - Build Drizzle query with conditional WHERE clauses:
      - `brands`: `WHERE mf.brand IN (...)`
      - `minPrice/maxPrice`: `WHERE sl.price >= $min AND sl.price <= $max` (kopiykas)
      - `gender`: `WHERE mf.gender = $gender`
      - `types`: `WHERE sl.type IN (...)`
      - `minVolume/maxVolume`: `WHERE sl.volume_ml >= $min AND sl.volume_ml <= $max`
      - `minRating`: JOIN sellers → `WHERE s.average_rating >= $minRating`
    - Sort mapping:
      - `recommended` → default ordering (active listings count + rating composite)
      - `price_asc` → `ORDER BY sl.price ASC`
      - `price_desc` → `ORDER BY sl.price DESC`
      - `rating_desc` → `ORDER BY s.average_rating DESC`
      - `newest` → `ORDER BY sl.created_at DESC`
      - `price_per_ml_asc` → `ORDER BY (sl.price / sl.volume_ml) ASC`
    - Return paginated results + total count + available filter facets (brand counts, etc.)
  - [ ] Add Redis caching (30s TTL) keyed by serialized filter params

- [ ] **Task 3: Filter Facets Query** (AC: #3)
  - [ ] Create `catalog.filterFacets` tRPC query:
    - Returns: `{ brands: { name: string, count: number }[], priceRange: { min: number, max: number }, genders: string[], types: string[] }`
    - Facets should reflect currently active filters (cross-filtering)
  - [ ] Used to populate brand list with counts, show available options

- [ ] **Task 4: Desktop Sidebar Filter Panel** (AC: #2, #3, #4, #5, #6, #7, #8, #13)
  - [ ] Create `src/components/search/FilterPanel.tsx`
  - [ ] Collapsible sections using shadcn `Accordion`:
    - **Бренд**: checkbox list with search input, top 10 + "Показати всі"
    - **Ціна**: min/max inputs with "₴" prefix, debounced 500ms
    - **Стать**: radio group (Усі/Чоловічі/Жіночі/Унісекс)
    - **Тип**: checkbox group (Флакон/Відливант/Мініатюра)
    - **Об'єм**: min/max ml inputs, debounced 500ms
    - **Рейтинг продавця**: select (Будь-який/від 4.0/від 4.5/від 4.8)
  - [ ] "Скинути фільтри" link at bottom, visible when `activeFilterCount > 0`
  - [ ] Each filter change calls `setFilter()` from `useCatalogFilters`

- [ ] **Task 5: Mobile Filter Pills + Bottom Sheet** (AC: #1, #13)
  - [ ] Create `src/components/search/FilterPills.tsx`:
    - Horizontal scrollable container (`overflow-x-auto`, `flex`, `gap-2`)
    - One pill per filter category: "Бренд", "Ціна", "Стать", "Тип", "Об'єм", "Рейтинг"
    - Active pill: filled sage background + white text + count badge
    - Inactive pill: outline style
    - Tapping pill → open corresponding bottom sheet
  - [ ] Create `src/components/search/FilterSheet.tsx`:
    - shadcn `Sheet` with `side="bottom"` + `className="h-[85vh]"`
    - Dynamic content based on which pill was tapped
    - "Застосувати" button at bottom → closes sheet, applies filters
    - "Скинути" link to clear that specific filter
  - [ ] Global filter button (e.g., funnel icon) with badge showing `activeFilterCount`
  - [ ] "Скинути все" action to clear all filters

- [ ] **Task 6: Sort Dropdown** (AC: #10)
  - [ ] Create `src/components/search/SortSelect.tsx`:
    - shadcn `Select` component
    - Options: Рекомендовані, Ціна ↑, Ціна ↓, Рейтинг, Новинки, ₴/мл
    - Label shows currently active sort
    - On change → update `sort` URL param via `useCatalogFilters`
  - [ ] Position: above product grid, right-aligned on desktop; below pills on mobile

- [ ] **Task 7: Empty State** (AC: #12)
  - [ ] Create `src/components/search/EmptyFilterResults.tsx`:
    - Illustration or icon (search with X)
    - "За вашим запитом нічого не знайдено" heading
    - "Спробуйте змінити фільтри або скиньте їх" subtext
    - "Скинути фільтри" button (primary) → `resetFilters()`
  - [ ] Show when `catalog.filteredList` returns 0 results

- [ ] **Task 8: Catalog Page Integration** (AC: #9, #11)
  - [ ] Update `src/app/(public)/catalog/page.tsx`:
    - Read `searchParams` → parse via `parseCatalogParams`
    - Pass filters to tRPC query
    - Desktop layout: sidebar (FilterPanel) + main (SortSelect + product grid)
    - Mobile layout: FilterPills row + SortSelect + product grid
    - Responsive breakpoint: 768px
  - [ ] Scroll restoration: save scroll position to `sessionStorage` on navigation away, restore on back

- [ ] **Task 9: Verification** (AC: all)
  - [ ] Select brand "Dior" → URL updates to `?brand=Dior`, results filtered
  - [ ] Set price range 500–2000₴ → URL shows `?minPrice=50000&maxPrice=200000`
  - [ ] Combine brand + type + sort → all in URL, correct results
  - [ ] Copy URL with filters → open in new tab → same filters applied
  - [ ] Back button → previous filter state + scroll position preserved
  - [ ] Mobile: tap "Бренд" pill → bottom sheet with brand list
  - [ ] Zero results → empty state with reset button
  - [ ] Reset filters → back to clean `/catalog`

## Dev Notes

### URL Search Params Strategy

All filter state lives in URL search params. No client-side state store needed. This ensures:

- Shareable URLs with filters applied
- Browser back/forward works naturally
- SSR-compatible (params available in `searchParams` prop)

```typescript
// src/lib/catalogParams.ts
import { z } from "zod";

export const sortOptions = [
  "recommended",
  "price_asc",
  "price_desc",
  "rating_desc",
  "newest",
  "price_per_ml_asc",
] as const;

export type SortOption = (typeof sortOptions)[number];

export const catalogFiltersSchema = z.object({
  brands: z.array(z.string()).default([]),
  minPrice: z.coerce.number().int().nonnegative().optional(), // kopiykas
  maxPrice: z.coerce.number().int().nonnegative().optional(), // kopiykas
  gender: z.enum(["male", "female", "unisex"]).optional(),
  types: z.array(z.enum(["bottle", "decant", "miniature"])).default([]),
  minVolume: z.coerce.number().int().nonnegative().optional(),
  maxVolume: z.coerce.number().int().nonnegative().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(sortOptions).default("recommended"),
  q: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
});

export type CatalogFilters = z.infer<typeof catalogFiltersSchema>;

export function parseCatalogParams(
  searchParams: URLSearchParams
): CatalogFilters {
  return catalogFiltersSchema.parse({
    brands: searchParams.get("brand")?.split(",").filter(Boolean) ?? [],
    minPrice: searchParams.get("minPrice") ?? undefined,
    maxPrice: searchParams.get("maxPrice") ?? undefined,
    gender: searchParams.get("gender") ?? undefined,
    types: searchParams.get("type")?.split(",").filter(Boolean) ?? [],
    minVolume: searchParams.get("minVolume") ?? undefined,
    maxVolume: searchParams.get("maxVolume") ?? undefined,
    minRating: searchParams.get("minRating") ?? undefined,
    sort: searchParams.get("sort") ?? "recommended",
    q: searchParams.get("q") ?? undefined,
    page: searchParams.get("page") ?? 1,
  });
}

export function serializeCatalogParams(
  filters: Partial<CatalogFilters>
): string {
  const params = new URLSearchParams();
  if (filters.brands?.length) params.set("brand", filters.brands.join(","));
  if (filters.minPrice) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice) params.set("maxPrice", String(filters.maxPrice));
  if (filters.gender) params.set("gender", filters.gender);
  if (filters.types?.length) params.set("type", filters.types.join(","));
  if (filters.minVolume) params.set("minVolume", String(filters.minVolume));
  if (filters.maxVolume) params.set("maxVolume", String(filters.maxVolume));
  if (filters.minRating) params.set("minRating", String(filters.minRating));
  if (filters.sort && filters.sort !== "recommended")
    params.set("sort", filters.sort);
  if (filters.q) params.set("q", filters.q);
  if (filters.page && filters.page > 1)
    params.set("page", String(filters.page));
  return params.toString();
}
```

### useCatalogFilters Hook

```typescript
// src/hooks/useCatalogFilters.ts
"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  parseCatalogParams,
  serializeCatalogParams,
  type CatalogFilters,
} from "@/lib/catalogParams";

export function useCatalogFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(
    () => parseCatalogParams(searchParams),
    [searchParams]
  );

  const setFilter = useCallback(
    <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
      const updated = { ...filters, [key]: value, page: 1 }; // reset page on filter change
      const qs = serializeCatalogParams(updated);
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [filters, router, pathname]
  );

  const resetFilters = useCallback(() => {
    router.push("/catalog");
  }, [router]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.brands.length) count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.gender) count++;
    if (filters.types.length) count++;
    if (filters.minVolume || filters.maxVolume) count++;
    if (filters.minRating) count++;
    return count;
  }, [filters]);

  return { filters, setFilter, resetFilters, activeFilterCount };
}
```

### Sort Labels Mapping

```typescript
export const sortLabels: Record<SortOption, string> = {
  recommended: "Рекомендовані",
  price_asc: "Ціна ↑",
  price_desc: "Ціна ↓",
  rating_desc: "Рейтинг",
  newest: "Новинки",
  price_per_ml_asc: "₴/мл",
};
```

### Gender Labels Mapping

```typescript
export const genderLabels: Record<string, string> = {
  male: "Чоловічі",
  female: "Жіночі",
  unisex: "Унісекс",
};
```

### Type Labels Mapping

```typescript
export const typeLabels: Record<string, string> = {
  bottle: "Флакон",
  decant: "Відливант",
  miniature: "Мініатюра",
};
```

### Price Input — Kopiykas Conversion

Users enter price in hryvnias (e.g., "500"), stored as kopiykas (50000):

```typescript
// User input: 500 (₴) → URL param: 50000 (kopiykas)
const toPriceKopiykas = (hryvnias: number) => hryvnias * 100;
const fromPriceKopiykas = (kopiykas: number) => kopiykas / 100;

// Display in input: show hryvnias
// Store in URL: kopiykas
```

### Drizzle Dynamic Filter Query

```typescript
import { and, gte, lte, inArray, eq, sql } from "drizzle-orm";

function buildFilterConditions(filters: CatalogFilters) {
  const conditions = [];

  if (filters.brands.length > 0) {
    conditions.push(inArray(masterFragrances.brand, filters.brands));
  }
  if (filters.minPrice !== undefined) {
    conditions.push(gte(sellerListings.price, filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    conditions.push(lte(sellerListings.price, filters.maxPrice));
  }
  if (filters.gender) {
    conditions.push(eq(masterFragrances.gender, filters.gender));
  }
  if (filters.types.length > 0) {
    conditions.push(inArray(sellerListings.type, filters.types));
  }
  if (filters.minVolume !== undefined) {
    conditions.push(gte(sellerListings.volumeMl, filters.minVolume));
  }
  if (filters.maxVolume !== undefined) {
    conditions.push(lte(sellerListings.volumeMl, filters.maxVolume));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}
```

### Scroll Position Restoration

```typescript
// Save on navigation away
const saveScrollPosition = () => {
  sessionStorage.setItem(
    `catalog-scroll-${window.location.search}`,
    String(window.scrollY)
  );
};

// Restore on mount
useEffect(() => {
  const saved = sessionStorage.getItem(
    `catalog-scroll-${window.location.search}`
  );
  if (saved) {
    window.scrollTo(0, parseInt(saved, 10));
    sessionStorage.removeItem(`catalog-scroll-${window.location.search}`);
  }
}, []);
```

### Catalog Page Layout

```tsx
// src/app/(public)/catalog/page.tsx
export default function CatalogPage({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  return (
    <div className="container mx-auto px-4">
      {/* Mobile: pills + sort */}
      <div className="md:hidden">
        <FilterPills />
        <SortSelect />
      </div>

      <div className="flex gap-6">
        {/* Desktop: sidebar */}
        <aside className="hidden w-[280px] shrink-0 md:block">
          <FilterPanel />
        </aside>

        {/* Main content */}
        <main className="flex-1">
          <div className="mb-4 hidden justify-end md:flex">
            <SortSelect />
          </div>
          <ProductGrid />
          {/* or <EmptyFilterResults /> */}
        </main>
      </div>
    </div>
  );
}
```

### Anti-Patterns

- Do NOT use client-side state (useState/Zustand) for filter state — URL params are the single source of truth
- Do NOT fire tRPC queries on every keystroke for price/volume inputs — debounce 500ms
- Do NOT use `router.replace` for filter changes — use `router.push` so back button works
- Do NOT hardcode brand list — fetch dynamically from `catalog.filterFacets`
- Do NOT reset scroll position on filter change — only reset page number
- Do NOT send kopiykas display in URL — always kopiykas in URL, display conversion in UI
- Do NOT forget `scroll: false` option in `router.push` when updating filters to avoid scroll-to-top

### Dependencies

- Story 2.1 (Master Catalog with `master_fragrances` and `brands` tables)
- Story 2.2 (Catalog Page layout and product grid)
- Story 2.3 (Search — `q` param integration)
- `seller_listings` table from Story 3.1

### References

- [Source: ux-design-specification.md#Filter System] — mobile pills, desktop sidebar, filter types
- [Source: architecture.md#Search & Discovery] — FTS, filtering, sorting approaches
- [Source: prd.md#FR3] — filtering and sorting requirements
- [Source: epics.md#Story 2.4] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
