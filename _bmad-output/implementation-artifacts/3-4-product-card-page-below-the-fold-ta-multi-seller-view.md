# Story 3.4: Product Card Page — Below the Fold та Multi-Seller View

Status: ready-for-dev

## Story

As a **ентузіаст (Андрій)**,
I want to see fragrance notes, perfumer details, and compare all sellers,
so that I can make an informed purchase based on deep knowledge and best value.

## Acceptance Criteria

1. **Below Fold Content Order** — Scrolling below the above-the-fold section (Story 3.3) reveals, in order: (1) EmotionalDescription, (2) NotesPyramid, (3) FragranceMetadata, (4) MultiSellerTable, (5) Reviews placeholder, (6) "Схожі аромати" block.

2. **EmotionalDescription** — Displays emotional descriptor text in Playfair Display italic 16px with a gold (#C4A962) `border-left: 3px solid` and warm gradient background. Content from `master_fragrances.description` field (e.g., "Теплий, кавовий, ванільний — як кав'ярня взимку").

3. **NotesPyramid** — Renders three collapsible layers (collapsed by default) via shadcn Accordion: ВЕРХНІ НОТИ, СЕРЦЕВІ НОТИ, БАЗОВІ НОТИ. Layer labels: 10px uppercase Inter 600, letter-spacing 1.5px, Dark Sage. Note values separated by gold (#C4A962) separators (·). Data sourced from `fragrance_notes` table.

4. **FragranceMetadata** — Shows perfumer name, year of creation, and fragrance group/family. Each as label + value pair. Labels in 10px uppercase Dark Sage, values in 14px Inter.

5. **MultiSellerTable** — Expands the "Також продають" link from above the fold. Each row displays: seller avatar + name + rating (★) + SellerBadge + listing type (флакон/відливант) + volume + price + ₴/мл + "Купити" button. Default sort: ₴/мл ascending. Sort options: ціна, ₴/мл, рейтинг продавця. Accessible column headers for screen readers.

6. **MultiSellerTable Sort** — User can switch sort via dropdown/tabs: "₴/мл" (default), "Ціна", "Рейтинг". Sort is client-side for already-fetched data. Active sort indicated visually.

7. **Concentration Switching Updates** — When ConcentrationPills (from Story 3.3) changes, the MultiSellerTable seller list filters to only show listings matching the selected concentration. PriceBlock, best offer, ₴/мл all recalculate.

8. **Decant Note** — When decant listings are present in the table, a subtle info note appears: "Відливанти готуються продавцем. Рейтинг продавця — ваша головна гарантія". Styled as 12px Inter, Lichen (#8B9E90), with info icon.

9. **Reviews Placeholder** — A section titled "Відгуки" renders with empty state: "Ще немає відгуків. Будьте першим!" Placeholder for Epic 7 review functionality.

10. **Similar Fragrances Block** — "Схожі аромати" displays up to 6 fragrances from the same brand or perfumer (from Master Catalog) as compact CatalogCard grid (2 columns mobile, 3 desktop). Items without active sellers show "Скоро в продажу" badge.

11. **Lazy Loading** — NotesPyramid and MultiSellerTable are loaded via `dynamic(() => import(...))` to reduce initial bundle. Below-fold content does not block LCP.

## Tasks / Subtasks

- [ ] **Task 1: Below Fold Section Layout** (AC: #1, #11)
  - [ ] Add below-fold section to `src/app/(public)/[slug]/page.tsx` after above-the-fold content
  - [ ] Use `<Suspense>` boundaries for each below-fold section
  - [ ] Lazy load heavy components: `dynamic(() => import('@/components/product/NotesPyramid'))` etc.
  - [ ] Add section separators (Separator component) between blocks
  - [ ] Ensure below-fold content does not impact LCP metric

- [ ] **Task 2: EmotionalDescription Component** (AC: #2)
  - [ ] Create `src/components/product/EmotionalDescription.tsx`
  - [ ] Render text in Playfair Display italic 16px, Deep Forest
  - [ ] Apply `border-left: 3px solid #C4A962` (gold)
  - [ ] Subtle warm gradient background (cream → warm sand)
  - [ ] Padding: 16px left (after border), 12px vertical
  - [ ] Border-radius: 0 right, 12px top-right/bottom-right
  - [ ] Only render if `fragrance.description` is not null/empty
  - [ ] Max-width for readability on desktop

- [ ] **Task 3: NotesPyramid Component** (AC: #3)
  - [ ] Create `src/components/product/NotesPyramid.tsx`
  - [ ] Use shadcn Accordion with 3 items, all collapsed by default
  - [ ] Layer labels: "ВЕРХНІ НОТИ", "СЕРЦЕВІ НОТИ", "БАЗОВІ НОТИ"
  - [ ] Label styling: 10px uppercase Inter 600, letter-spacing 1.5px, Dark Sage (#4A6B5A)
  - [ ] Note values: 14px Inter 400, Deep Forest, separated by gold (·) dots
  - [ ] Gold separator between note values: `<span className="text-gold mx-1.5">·</span>`
  - [ ] `aria-expanded` managed by Accordion
  - [ ] Handle empty note categories gracefully (hide layer if no notes)

- [ ] **Task 4: FragranceMetadata Component** (AC: #4)
  - [ ] Create `src/components/product/FragranceMetadata.tsx`
  - [ ] Display rows: Парфумер, Рік, Парфумерна група
  - [ ] Label: 10px uppercase Dark Sage, letter-spacing 1px
  - [ ] Value: 14px Inter 400, Deep Forest
  - [ ] Layout: vertical list with 8px gap between rows
  - [ ] Only render rows where data is available (skip null values)
  - [ ] Render as definition list (`<dl>`, `<dt>`, `<dd>`) for semantics

- [ ] **Task 5: MultiSellerTable Component** (AC: #5, #6, #7)
  - [ ] Create `src/components/product/MultiSellerTable.tsx`
  - [ ] Table rows: avatar + seller name + rating (★) + SellerBadge + type (флакон/відливант/мініатюра) + volume + price + ₴/мл + "Купити" button
  - [ ] Default sort: ₴/мл ascending
  - [ ] Sort controls: dropdown or tab-style selector for "₴/мл", "Ціна", "Рейтинг"
  - [ ] Client-side sorting (data already fetched in Story 3.3 query)
  - [ ] "Купити" button per row → triggers add-to-cart or micro-checkout for that seller's listing
  - [ ] Highlight the best offer row with subtle accent background
  - [ ] `id="multi-seller-table"` for scroll-to from "Також продають" link
  - [ ] Responsive: on mobile, each row renders as a card rather than table row
  - [ ] Accept `concentration` prop to filter listings by selected concentration (from ConcentrationPills)
  - [ ] Re-render when concentration changes (lifted state or URL searchParam)

- [ ] **Task 6: ₴/мл Calculation** (AC: #5, #6)
  - [ ] Use `calculatePricePerMl` from `src/lib/calculatePricePerMl.ts` for each listing
  - [ ] Format: `(kopiykas / volumeMl / 100).toLocaleString('uk-UA')` + " ₴/мл"
  - [ ] Show as primary metric for decant listings, secondary for bottles

- [ ] **Task 7: Decant Info Note** (AC: #8)
  - [ ] Add conditional note below MultiSellerTable when any row has `type: 'decant'`
  - [ ] Text: "Відливанти готуються продавцем. Рейтинг продавця — ваша головна гарантія"
  - [ ] Styling: 12px Inter 400, Lichen (#8B9E90), info icon (ℹ️ or shadcn info icon)
  - [ ] Padding: 12px, border-radius 10px, bg warm-sand (#F2EDE7)

- [ ] **Task 8: Reviews Placeholder Section** (AC: #9)
  - [ ] Add "Відгуки" section heading (22px Playfair Display 600, Sage)
  - [ ] Empty state: "Ще немає відгуків. Будьте першим!" with muted styling
  - [ ] Reserve layout space for ReviewList component (Epic 7)
  - [ ] Add `id="reviews"` for future deep-linking

- [ ] **Task 9: Similar Fragrances Block** (AC: #10)
  - [ ] Add "Схожі аромати" section heading
  - [ ] Implement tRPC query `catalog.getSimilarFragrances` — same brand OR same perfumer, exclude current, limit 6
  - [ ] Render as CatalogCard grid (2-col mobile, 3-col desktop, compact variant)
  - [ ] Items without active sellers show "Скоро в продажу" badge overlay
  - [ ] Items with sellers show cheapest price
  - [ ] Each card links to `/(public)/[slug]`

- [ ] **Task 10: Integration & Mobile Testing** (AC: all)
  - [ ] Verify smooth scroll from "Також продають" link to MultiSellerTable
  - [ ] Verify ConcentrationPills switching updates MultiSellerTable
  - [ ] Test accordion collapse/expand on all NotesPyramid layers
  - [ ] Verify sort switcher on MultiSellerTable works correctly
  - [ ] Test on 375px mobile viewport + Telegram WebView emulation
  - [ ] Verify lazy loading: below-fold components not in initial JS bundle
  - [ ] `prefers-reduced-motion` disables accordion animation

## Dev Notes

### Component File Structure

```
src/components/product/
├── EmotionalDescription.tsx     # New
├── NotesPyramid.tsx             # New (lazy loaded)
├── FragranceMetadata.tsx        # New
├── MultiSellerTable.tsx         # New (lazy loaded)
├── SimilarFragrances.tsx        # New
├── ... (existing from Story 3.3)
```

### MultiSellerTable Data Shape

```typescript
type MultiSellerTableProps = {
  sellers: SellerOffer[]; // from Story 3.3 ProductPageData
  bestOfferId: string | null;
  concentration: string; // active concentration filter
  onBuy: (listingId: string) => void;
};
```

### Sort Implementation

```typescript
type SortOption = "pricePerMl" | "price" | "rating";

function sortSellers(
  sellers: SellerOffer[],
  sortBy: SortOption
): SellerOffer[] {
  return [...sellers].sort((a, b) => {
    switch (sortBy) {
      case "pricePerMl":
        return a.pricePerMl - b.pricePerMl;
      case "price":
        return a.price - b.price;
      case "rating":
        return (b.sellerRating ?? 0) - (a.sellerRating ?? 0);
    }
  });
}
```

### NotesPyramid Data Shape

```typescript
type NotesPyramidProps = {
  notes: {
    top: string[]; // верхні ноти
    heart: string[]; // серцеві ноти
    base: string[]; // базові ноти
  };
};

// Transform from flat fragrance_notes:
// { type: 'top' | 'heart' | 'base', name: string }[]
// → grouped by type
```

### Similar Fragrances Query

```typescript
// src/server/api/routers/catalog.ts
catalog.getSimilarFragrances: publicProcedure
  .input(z.object({
    fragranceId: z.string(),
    brand: z.string(),
    perfumer: z.string().nullable(),
    limit: z.number().default(6),
  }))
  .query(async ({ ctx, input }) => {
    // WHERE (brand = input.brand OR perfumer = input.perfumer)
    //   AND id != input.fragranceId
    // LEFT JOIN seller_listings to check if active sellers exist
    // ORDER BY has_active_listings DESC, name ASC
    // LIMIT 6
  })
```

### Responsive MultiSellerTable

```
Mobile (< 768px):
┌─────────────────────────────┐
│ [Avatar] Seller Name  ★ 4.8 │
│ ✓ Надійний продавець         │
│ Флакон · 100мл              │
│ 2 850 ₴  ·  28.50 ₴/мл     │
│ [    Купити    ]            │
└─────────────────────────────┘

Desktop (≥ 768px):
| Продавець      | Тип      | Об'єм | Ціна     | ₴/мл   |           |
|----------------|----------|-------|----------|--------|-----------|
| [A] NicheUA ★4.8 ✓ | Флакон | 100мл | 2 850 ₴ | 28.50 | [Купити] |
```

### Gold Separator in NotesPyramid

```tsx
// NotesPyramid layer content
<div className="flex flex-wrap items-center gap-y-1">
  {notes.map((note, i) => (
    <Fragment key={note}>
      {i > 0 && <span className="text-gold mx-1.5">·</span>}
      <span className="text-deep-forest text-sm">{note}</span>
    </Fragment>
  ))}
</div>
```

### Lazy Loading Pattern

```typescript
// In page.tsx
import dynamic from 'next/dynamic';

const NotesPyramid = dynamic(
  () => import('@/components/product/NotesPyramid'),
  { loading: () => <NotesPyramidSkeleton /> }
);

const MultiSellerTable = dynamic(
  () => import('@/components/product/MultiSellerTable'),
  { loading: () => <MultiSellerTableSkeleton /> }
);
```

### Smooth Scroll to MultiSellerTable

```typescript
// In "Також продають" link (from Story 3.3)
<button
  onClick={() => {
    document.getElementById('multi-seller-table')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }}
  className="text-sm text-dark-sage underline"
>
  Також продають від {formatPrice(cheapestPrice)} ({totalSellers})
</button>
```

### Anti-Patterns to Avoid

- Do NOT load NotesPyramid eagerly — lazy load to protect LCP
- Do NOT implement full review functionality — placeholder only (Epic 7)
- Do NOT sort server-side for MultiSellerTable — data already fetched, sort client-side
- Do NOT use `dangerouslySetInnerHTML` for emotional description — render as text
- Do NOT show empty NotesPyramid layers — hide layers with zero notes
- Do NOT use horizontal table scroll on mobile — use card layout instead
- Do NOT render "Схожі аромати" if fewer than 2 similar fragrances found
- Do NOT use gold (#C4A962) for text — use Dark Gold (#8B6914) if text on cream needed

### Dependencies

- **Requires:** Story 3.3 (above-the-fold page, route, data fetching), Story 2.1 (fragrance_notes data), Story 1.5 (SellerBadge)
- **Provides:** Complete product card page for Stories 4.1 (cart integration), 7.1 (reviews section)
- **shadcn/ui components used:** Accordion, Separator, Badge, Select (sort dropdown), Skeleton

### References

- [Source: ux-design-specification.md#Product Card Architecture] — below-the-fold layout order
- [Source: ux-design-specification.md#Component Strategy — NotesPyramid] — 3 layers, collapsed default
- [Source: ux-design-specification.md#Component Strategy — MultiSellerTable] — sort by ₴/мл default
- [Source: ux-design-specification.md#Component Strategy — EmotionalDescription] — Playfair italic + gold border
- [Source: ux-design-specification.md#Decant-Specific Patterns] — decant warning note
- [Source: architecture.md#Frontend Architecture] — lazy loading, dynamic imports
- [Source: epics.md#Story 3.4] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
