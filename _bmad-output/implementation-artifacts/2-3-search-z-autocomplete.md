# Story 2.3: Search з Autocomplete

Status: ready-for-dev

## Story

As a **покупець**,
I want to search for fragrances and brands via an autocomplete search bar,
so that I can quickly find what I'm looking for without browsing the entire catalog.

## Acceptance Criteria

1. **Search Bar in Header** — Persistent search input in the global header. Desktop: visible input with placeholder "Пошук парфумів..." and search icon. Mobile: search icon button that expands to full-width input overlay.

2. **Autocomplete Trigger** — Autocomplete dropdown appears after 2+ characters typed, with a 300ms debounce. Shows loading skeleton during fetch.

3. **Grouped Results** — Autocomplete results grouped into "Парфуми" (products, max 5) and "Бренди" (brands, max 3). Each product result shows: name, brand, concentration, thumbnail. Each brand result shows: brand name, product count.

4. **PostgreSQL FTS + Fuzzy** — Search powered by PostgreSQL full-text search (`to_tsvector`/`to_tsquery`) combined with `pg_trgm` extension for typo tolerance. Trigram similarity threshold ≥ 0.3. Results ranked by `ts_rank` + trigram similarity composite score.

5. **Navigate to Catalog** — Pressing Enter or clicking "Показати всі результати" navigates to `/catalog?q={searchTerm}`. URL param `q` drives the catalog page search results.

6. **No Results — No Sellers** — If fragrance exists in master catalog but has zero active seller listings → show "Немає в продажу" with a "Повідомити мене" button (stores notification preference for future Story).

7. **No Results — Not Found** — If query matches nothing → show "Не знайшли? Запропонувати додати" link (navigates to fragrance request form from Story 2.5) + up to 3 alternative suggestions based on trigram similarity.

8. **Mobile Recent Searches** — On mobile, tapping search icon shows recent searches from `localStorage` (max 5 items, LIFO). Tapping a recent search fills the input and triggers autocomplete. "Очистити історію" link clears stored items.

9. **tRPC Query** — `catalog.search` tRPC query accepts `{ query: string }`, returns `{ products: ProductSearchResult[], brands: BrandSearchResult[] }`. Returns empty arrays for queries < 2 chars.

10. **Keyboard Navigation** — Arrow keys navigate autocomplete results, Enter selects highlighted result, Escape closes dropdown. Focus trap within autocomplete when open.

## Tasks / Subtasks

- [ ] **Task 1: PostgreSQL FTS + pg_trgm Setup** (AC: #4)
  - [ ] Create migration to enable `pg_trgm` extension: `CREATE EXTENSION IF NOT EXISTS pg_trgm`
  - [ ] Add GIN index on `master_fragrances.name` using `gin_trgm_ops`
  - [ ] Add GIN index on `master_fragrances` using `to_tsvector('simple', name || ' ' || brand)`
  - [ ] Add GIN index on `brands.name` using `gin_trgm_ops`
  - [ ] Create SQL helper function or Drizzle raw query for combined FTS + trigram scoring

- [ ] **Task 2: tRPC Search Query** (AC: #4, #9)
  - [ ] Create Zod schema `searchQuerySchema`: `{ query: z.string().min(2).max(100) }`
  - [ ] Implement `catalog.search` in `src/server/api/routers/catalog.ts`:
    - Accept `query` string
    - Sanitize input (strip special FTS chars)
    - Run parallel queries: products (FTS + trigram on master_fragrances JOIN seller_listings) and brands (trigram on brands)
    - Products: return top 5 by composite rank, include `{ id, name, brand, concentration, imageUrl, hasActiveListings, minPriceKopiykas }`
    - Brands: return top 3 by trigram similarity, include `{ id, name, productCount }`
    - Return `{ products, brands }`
  - [ ] Handle edge cases: empty query → empty arrays, special chars → escaped
  - [ ] Add Redis caching (60s TTL) for search results keyed by normalized query

- [ ] **Task 3: SearchBar Component — Desktop** (AC: #1, #2, #3, #10)
  - [ ] Create `src/components/search/SearchBar.tsx`
  - [ ] Input with search icon (left) and clear button (right, visible when input non-empty)
  - [ ] Placeholder: "Пошук парфумів..."
  - [ ] Integrate `useDebounce` hook (300ms) on input value
  - [ ] Call `catalog.search` via tRPC when debounced value ≥ 2 chars
  - [ ] Show `Skeleton` loading state during fetch
  - [ ] Render `SearchDropdown` below input on results

- [ ] **Task 4: SearchDropdown Component** (AC: #3, #6, #7, #10)
  - [ ] Create `src/components/search/SearchDropdown.tsx`
  - [ ] Group results: "Парфуми" section → product items, "Бренди" section → brand items
  - [ ] Product item: thumbnail (40x40), name (bold), brand, concentration badge
  - [ ] Brand item: brand name, "N парфумів" count
  - [ ] "Показати всі результати" footer link → `/catalog?q={query}`
  - [ ] No sellers state: "Немає в продажу · Повідомити мене" (button is noop placeholder for future story)
  - [ ] Not found state: "Не знайшли? Запропонувати додати" link + alternative suggestions list
  - [ ] Keyboard navigation: `onKeyDown` handler for ArrowUp/ArrowDown/Enter/Escape
  - [ ] Click outside → close dropdown (use `useClickOutside` hook or Radix Popover)

- [ ] **Task 5: Mobile Search Overlay** (AC: #1, #8)
  - [ ] Create `src/components/search/MobileSearchOverlay.tsx`
  - [ ] Header shows search icon button → tapping opens full-screen overlay (Sheet component)
  - [ ] Overlay: full-width input (auto-focused), back arrow to close
  - [ ] Below input: recent searches section (before typing)
  - [ ] Recent searches: read from `localStorage` key `recentSearches`, max 5 items
  - [ ] Each recent item: clock icon + text, tapping fills input
  - [ ] "Очистити історію" link → clears localStorage + UI
  - [ ] On search submit/result click → save query to recent searches (LIFO, dedup, cap at 5)
  - [ ] When typing 2+ chars → show SearchDropdown results (same as desktop)

- [ ] **Task 6: useDebounce Hook** (AC: #2)
  - [ ] Create `src/hooks/useDebounce.ts`
  - [ ] Accept value and delay (default 300ms), return debounced value
  - [ ] Cleanup timeout on unmount

- [ ] **Task 7: Catalog Page Integration** (AC: #5)
  - [ ] In catalog page (`src/app/(public)/catalog/page.tsx`), read `searchParams.q`
  - [ ] If `q` present → pass to product listing query as search filter
  - [ ] Show "Результати пошуку: «{q}»" heading when searching
  - [ ] "Скинути пошук" link → navigate to `/catalog` without `q`

- [ ] **Task 8: Header Integration** (AC: #1)
  - [ ] In `src/components/layout/Header.tsx`:
    - Desktop (≥768px): render `SearchBar` inline between logo and nav
    - Mobile (<768px): render search icon button → opens `MobileSearchOverlay`
  - [ ] SearchBar width: desktop min 320px, max 480px (flex-grow in header)

- [ ] **Task 9: Verification** (AC: all)
  - [ ] Type "Dior" → autocomplete shows Dior products + Dior brand
  - [ ] Type "sa" → shows Sauvage results after 300ms debounce
  - [ ] Press Enter → navigates to `/catalog?q=sa`
  - [ ] Type gibberish → "Не знайшли?" state
  - [ ] Mobile: tap search → overlay with recent searches
  - [ ] Keyboard: ArrowDown through results, Enter to select
  - [ ] Test with Cyrillic: "Діор" → fuzzy matches "Dior"

## Dev Notes

### PostgreSQL FTS + pg_trgm Setup

```sql
-- Migration: enable extensions
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- GIN indexes for full-text search
CREATE INDEX idx_fragrances_name_trgm ON master_fragrances USING gin (name gin_trgm_ops);
CREATE INDEX idx_fragrances_fts ON master_fragrances USING gin (
  to_tsvector('simple', coalesce(name, '') || ' ' || coalesce(brand, ''))
);
CREATE INDEX idx_brands_name_trgm ON brands USING gin (name gin_trgm_ops);
```

Use `'simple'` dictionary (not language-specific) since fragrance names are multilingual/brand names.

### Combined Search Query (Drizzle raw SQL)

```typescript
import { sql } from "drizzle-orm";

// Combined FTS + trigram search for products
const searchProducts = async (query: string, limit = 5) => {
  const sanitized = query.replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9\s]/g, "");
  const tsQuery = sanitized.split(/\s+/).filter(Boolean).join(" & ");

  return db.execute(sql`
    SELECT
      mf.id,
      mf.name,
      mf.brand,
      mf.concentration,
      mf.image_url,
      EXISTS(
        SELECT 1 FROM seller_listings sl
        WHERE sl.fragrance_id = mf.id AND sl.is_active = true
      ) AS has_active_listings,
      (
        SELECT MIN(sl.price) FROM seller_listings sl
        WHERE sl.fragrance_id = mf.id AND sl.is_active = true
      ) AS min_price_kopiykas,
      (
        ts_rank(to_tsvector('simple', coalesce(mf.name, '') || ' ' || coalesce(mf.brand, '')),
                to_tsquery('simple', ${tsQuery})) * 0.6
        + similarity(mf.name, ${sanitized}) * 0.4
      ) AS rank
    FROM master_fragrances mf
    WHERE
      to_tsvector('simple', coalesce(mf.name, '') || ' ' || coalesce(mf.brand, ''))
        @@ to_tsquery('simple', ${tsQuery})
      OR similarity(mf.name, ${sanitized}) > 0.3
    ORDER BY rank DESC
    LIMIT ${limit}
  `);
};
```

### tRPC Router

```typescript
// src/server/api/routers/catalog.ts
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

const searchQuerySchema = z.object({
  query: z.string().min(2).max(100),
});

export const catalogRouter = createTRPCRouter({
  search: publicProcedure
    .input(searchQuerySchema)
    .query(async ({ input, ctx }) => {
      const cacheKey = `search:${input.query.toLowerCase().trim()}`;
      const cached = await ctx.redis.get(cacheKey);
      if (cached) return JSON.parse(cached);

      const [products, brands] = await Promise.all([
        searchProducts(input.query),
        searchBrands(input.query),
      ]);

      const result = { products, brands };
      await ctx.redis.setex(cacheKey, 60, JSON.stringify(result));
      return result;
    }),
});
```

### useDebounce Hook

```typescript
// src/hooks/useDebounce.ts
import { useState, useEffect } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

### SearchBar Component Structure

```typescript
// src/components/search/SearchBar.tsx
"use client";

import { useState, useRef } from "react";
import { api } from "@/trpc/react";
import { useDebounce } from "@/hooks/useDebounce";
import { Input } from "@/components/ui/input";
import { SearchDropdown } from "./SearchDropdown";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = api.catalog.search.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 }
  );

  const handleSubmit = () => {
    if (query.trim()) {
      router.push(`/catalog?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  // ... keyboard navigation, click outside, render
}
```

### Recent Searches (localStorage)

```typescript
const RECENT_SEARCHES_KEY = "recentSearches";
const MAX_RECENT = 5;

export function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): void {
  const recent = getRecentSearches().filter((s) => s !== query);
  recent.unshift(query);
  localStorage.setItem(
    RECENT_SEARCHES_KEY,
    JSON.stringify(recent.slice(0, MAX_RECENT))
  );
}

export function clearRecentSearches(): void {
  localStorage.removeItem(RECENT_SEARCHES_KEY);
}
```

### Mobile Overlay Pattern

Use shadcn `Sheet` component with `side="top"` for full-width slide-down:

```tsx
<Sheet open={isOpen} onOpenChange={setIsOpen}>
  <SheetTrigger asChild>
    <Button variant="ghost" size="icon" className="md:hidden">
      <Search className="h-5 w-5" />
    </Button>
  </SheetTrigger>
  <SheetContent side="top" className="h-full">
    {/* Full-screen search with recent searches */}
  </SheetContent>
</Sheet>
```

### Return Types

```typescript
interface ProductSearchResult {
  id: string;
  name: string;
  brand: string;
  concentration: string;
  imageUrl: string | null;
  hasActiveListings: boolean;
  minPriceKopiykas: number | null;
}

interface BrandSearchResult {
  id: string;
  name: string;
  productCount: number;
}

interface SearchResponse {
  products: ProductSearchResult[];
  brands: BrandSearchResult[];
}
```

### Anti-Patterns

- Do NOT fetch on every keystroke — debounce is mandatory (300ms)
- Do NOT use `LIKE '%query%'` — use FTS + trigram for performance
- Do NOT store recent searches in a database — `localStorage` only for MVP
- Do NOT show autocomplete for 0-1 character queries — minimum 2 chars
- Do NOT return inactive listings in search results
- Do NOT use language-specific FTS dictionaries — `'simple'` handles multilingual brand names
- Do NOT forget to sanitize FTS query input (strip operators like `&`, `|`, `!`)
- Do NOT block the main thread with large result sets — limit to 5 products + 3 brands

### Dependencies

- Story 2.1 (Master Catalog with `master_fragrances` table) must be complete
- Story 2.2 (Catalog Page) must exist for `/catalog?q=` integration
- `pg_trgm` extension must be enabled in PostgreSQL
- Redis must be available for search caching

### References

- [Source: architecture.md#Search & Discovery] — FTS + pg_trgm approach
- [Source: ux-design-specification.md#Search Autocomplete] — autocomplete UI spec, mobile overlay
- [Source: prd.md#FR3] — search functionality requirements
- [Source: epics.md#Story 2.3] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
