# Story 3.3: Product Card Page — Above the Fold

Status: ready-for-dev

## Story

As a **покупець**,
I want to see a product card with all essential info above the fold,
so that I can decide to buy within 30 seconds of landing.

## Acceptance Criteria

1. **Product Page Route** — Route `(public)/[slug]/page.tsx` renders via SSR/ISR. URL follows human-readable slug format (`/dior-sauvage-edp-100ml`). Page loads with LCP < 2.5s.

2. **Above the Fold Layout** — Within 698px viewport (iPhone 14 Telegram WebView), the following elements are visible in order: (1) image carousel, (2) brand label, (3) product name, (4) ConcentrationPills, (5) PriceBlock, (6) stock indicator, (7) TrustBadge, (8) SellerRow, (9) CTA button, (10) "Також продають" collapsed link.

3. **Image Carousel** — Product images display in a swipeable carousel with max-height 280px, dot indicators for navigation, and gradient background (#F2EDE7 → #E8E0D6). Falls back to Master Catalog default image when no seller photos exist.

4. **Brand & Product Name** — Brand label renders as 11px uppercase Inter 600, letter-spacing 2px, Dark Sage (#4A6B5A). Product name renders as 26px Playfair Display 600, Deep Forest (#14231A). Name truncated with `line-clamp: 2`.

5. **ConcentrationPills** — Horizontal pill group (EDT/EDP/Parfum/Extrait) renders as radio group. Active pill: Sage (#1B4D3E) bg + white text. Inactive: muted bg. Switching concentration triggers seller list + price update. Only pills with active listings are enabled; others show `opacity: 0.5`.

6. **PriceBlock** — Price displays at 30px Inter 700 Deep Forest, formatted from kopiykas (`(price / 100).toLocaleString('uk-UA')` + " ₴"). For decants, ₴/мл shown as secondary. "Найкраща пропозиція" micro-label (10px, Emerald #2D8B5A) appears when best offer algorithm selects the seller. Stock indicator ("Залишилось 3 з 8") appears for items with quantity ≤ 5.

7. **Best Offer Algorithm** — Default displayed offer is selected by: (a) filter sellers with rating ≥ 4.0 (or verified if few sales), (b) sort by price ascending, (c) first result = default offer. If no sellers meet rating threshold, fallback to any verified seller, then any seller with lowest price.

8. **TrustBadge** — Displays "🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год" with green gradient background. It is the only element with colored background between price and CTA — visual magnet. `role="status"`, `aria-label="Захист покупця"`.

9. **SellerRow** — Shows seller avatar (initials), name, rating (★), category badge, and arrow icon for navigation to seller profile. Row is tappable → navigates to `(public)/seller/[sellerId]/`.

10. **CTA Button** — "Купити зараз" full-width, Sage (#1B4D3E) bg, white text, 48px height, border-radius 14px. Max 1 Primary button per viewport.

11. **Also Selling Link** — "Також продають від X ₴ (N)" collapsed link below CTA. X = cheapest alternative price, N = total seller count. Tapping scrolls to MultiSellerTable below fold.

12. **StickyBottomBar** — Appears via IntersectionObserver when the CTA button scrolls out of viewport. Slide-up animation 200ms ease-out. Shows price (20px bold) + "Купити зараз" CTA (flex:1). Cream bg + top border + subtle shadow. Disappears on scroll back to original CTA.

13. **SEO & Metadata** — Page includes Product schema JSON-LD, OG tags (`og:title`, `og:image`, `og:description`), canonical URL, `lang="uk"`. OG title: "{Brand} {Name} — {Concentration} {Volume}". OG description: "від X ₴ · ✓ Захист покупця · Доставка НП".

14. **Skeleton Loading** — Shape-matched skeleton components display during data fetch. No generic spinners. Skeleton matches exact above-the-fold layout dimensions.

## Tasks / Subtasks

- [ ] **Task 1: Product Page Route & Data Fetching** (AC: #1, #13)
  - [ ] Create `src/app/(public)/[slug]/page.tsx` as Server Component with ISR (revalidate 300s / on-demand)
  - [ ] Create `src/app/(public)/[slug]/loading.tsx` with ProductCardSkeleton
  - [ ] Implement tRPC query `catalog.getProductBySlug` returning fragrance + listings + sellers data
  - [ ] Generate `generateStaticParams` for pre-rendering popular products
  - [ ] Implement `generateMetadata` for dynamic OG tags + canonical URL
  - [ ] Add Product schema JSON-LD via `<script type="application/ld+json">` in page

- [ ] **Task 2: Image Carousel Component** (AC: #3)
  - [ ] Create `src/components/product/ImageCarousel.tsx` using shadcn Carousel
  - [ ] Implement swipe navigation with dot indicators
  - [ ] Set `max-height: 280px` with `object-fit: contain` on mobile
  - [ ] Apply gradient background (#F2EDE7 → #E8E0D6) as neutral image zone
  - [ ] Fallback to Master Catalog `image_url` when `listing_images` is empty
  - [ ] Add `alt` text: "{Brand} {Name} — фото {index}" for each image
  - [ ] Use `next/image` with Cloudflare R2 loader, blur placeholder

- [ ] **Task 3: Brand Label & Product Name** (AC: #4)
  - [ ] Create `src/components/product/BrandLabel.tsx` — 11px uppercase Inter 600, letter-spacing 2px, Dark Sage
  - [ ] Create `src/components/product/ProductName.tsx` — 26px Playfair Display 600, Deep Forest, `line-clamp-2`
  - [ ] Ensure cyrillic rendering for Ukrainian brand/product names

- [ ] **Task 4: ConcentrationPills Component** (AC: #5)
  - [ ] Create `src/components/product/ConcentrationPills.tsx`
  - [ ] Render as `role="radiogroup"` with arrow key navigation
  - [ ] Active state: Sage bg + white text, border-radius 12px
  - [ ] Disabled pills: `opacity: 0.5`, `cursor: not-allowed`
  - [ ] On change → update URL searchParam `?concentration=edp` (shareable)
  - [ ] On change → re-fetch seller listings for selected concentration via tRPC
  - [ ] Derive available concentrations from `seller_listings` joined with `master_fragrances`

- [ ] **Task 5: PriceBlock Component** (AC: #6)
  - [ ] Create `src/components/product/PriceBlock.tsx`
  - [ ] Format price: `(price / 100).toLocaleString('uk-UA')` + " ₴" (30px Inter 700)
  - [ ] For decants: calculate and display ₴/мл as secondary text (12px, Dark Sage)
  - [ ] Show "Найкраща пропозиція" micro-label (10px, Emerald) when best offer selected
  - [ ] Show stock indicator "Залишилось {quantity} з {total}" when quantity ≤ 5

- [ ] **Task 6: Best Offer Algorithm** (AC: #7)
  - [ ] Implement `calculateBestOffer` function in `src/server/services/trust.ts` (or co-located util)
  - [ ] Step 1: Filter sellers with `rating >= 4.0` OR `verification_status = 'verified'` if < 5 sales
  - [ ] Step 2: Sort remaining by `price` ascending
  - [ ] Step 3: Return first result as default offer
  - [ ] Fallback chain: rated ≥ 4.0 → verified → lowest price any seller
  - [ ] Include unit tests for all fallback scenarios

- [ ] **Task 7: TrustBadge Component** (AC: #8)
  - [ ] Create `src/components/product/TrustBadge.tsx`
  - [ ] Content: "🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год"
  - [ ] Green gradient background (unique colored element between price and CTA)
  - [ ] `role="status"`, `aria-label="Захист покупця"`
  - [ ] Border-radius 16px, padding 12px 16px

- [ ] **Task 8: SellerRow Component** (AC: #9)
  - [ ] Create `src/components/product/SellerRow.tsx`
  - [ ] Display: Avatar (initials, circle) + seller name + rating (★ + number) + SellerBadge + arrow icon
  - [ ] Make row tappable → `<Link href="/(public)/seller/[sellerId]">`
  - [ ] `role="link"`, focusable, 44px min-height touch target
  - [ ] Rating color: 4.5+ Emerald, 4.0-4.4 Sage, 3.5-3.9 Warning, <3.5 Error

- [ ] **Task 9: CTA Button & Also Selling Link** (AC: #10, #11)
  - [ ] Render "Купити зараз" as Primary button: full-width, Sage bg, white text, 48px, radius 14px
  - [ ] On click: trigger micro-checkout flow (Story 4.4) or add-to-cart (Story 4.1)
  - [ ] Render "Також продають від {cheapestPrice} ₴ ({count})" below CTA
  - [ ] On tap → smooth scroll to MultiSellerTable (below fold, Story 3.4)
  - [ ] Disable CTA + show "Немає в продажу" when no active listings for selected concentration

- [ ] **Task 10: StickyBottomBar Component** (AC: #12)
  - [ ] Create `src/components/product/StickyBottomBar.tsx`
  - [ ] Implement IntersectionObserver on the main CTA button ref
  - [ ] When CTA exits viewport → show bar with slide-up animation (200ms ease-out)
  - [ ] When CTA enters viewport → hide bar with slide-down
  - [ ] Bar content: price (20px bold) + CTA "Купити зараз" (flex:1)
  - [ ] Styling: cream bg, top border (#E8E5DE), subtle shadow, safe-area-inset-bottom padding
  - [ ] `prefers-reduced-motion: reduce` → instant show/hide

- [ ] **Task 11: Product Page Composition & Skeleton** (AC: #2, #14)
  - [ ] Compose all above components in `(public)/[slug]/page.tsx` following visual weight cascade
  - [ ] Create `src/components/product/ProductCardSkeleton.tsx` matching exact above-the-fold layout
  - [ ] Verify total content height ≤ 698px on iPhone 14 viewport (375px width)
  - [ ] Test in Telegram WebView emulation
  - [ ] Apply `env(safe-area-inset-*)` for WebView safe areas

- [ ] **Task 12: OG Image & SEO** (AC: #13)
  - [ ] Create `src/app/(public)/[slug]/opengraph-image.tsx` for dynamic OG image generation
  - [ ] OG title format: "{Brand} {Name} — {Concentration} {Volume}мл"
  - [ ] OG description: "від {price} ₴ · ✓ Захист покупця · Доставка НП"
  - [ ] Product JSON-LD schema with: name, brand, image, offers (price, currency: UAH, availability)
  - [ ] Canonical URL: `{NEXT_PUBLIC_APP_URL}/{slug}`

## Dev Notes

### Route Structure

```
src/app/(public)/[slug]/
├── page.tsx              # Product card SSR page (Server Component)
├── loading.tsx           # Skeleton loader
└── opengraph-image.tsx   # Dynamic OG image
```

### tRPC Query — Product Data

```typescript
// src/server/api/routers/catalog.ts
catalog.getProductBySlug: publicProcedure
  .input(z.object({ slug: z.string() }))
  .query(async ({ ctx, input }) => {
    // Join: master_fragrances + fragrance_notes + seller_listings + seller_profiles + reviews (aggregated)
    // Return: fragrance data + active listings with seller info + best offer
  })
```

**Data shape expected by components:**

```typescript
type ProductPageData = {
  fragrance: {
    id: string;
    name: string;
    brand: string;
    slug: string;
    concentration: string; // 'EDT' | 'EDP' | 'Parfum' | 'Extrait'
    gender: string;
    year: number | null;
    perfumer: string | null;
    description: string | null;
    imageUrl: string;
    notes: { type: "top" | "heart" | "base"; name: string }[];
  };
  availableConcentrations: string[]; // concentrations with active listings
  bestOffer: SellerOffer | null;
  sellers: SellerOffer[];
  totalSellers: number;
  cheapestPrice: number; // kopiykas
};

type SellerOffer = {
  listingId: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string | null;
  sellerRating: number | null;
  sellerSalesCount: number;
  sellerBadge: string; // 'new' | 'verified' | 'reliable' | 'top'
  verificationStatus: string;
  type: "bottle" | "decant" | "miniature";
  condition: "new" | "used";
  volumeMl: number;
  remainingMl: number | null;
  price: number; // kopiykas
  pricePerMl: number; // kopiykas
  quantity: number;
  images: { url: string; position: number }[];
};
```

### Best Offer Algorithm Implementation

```typescript
// src/server/services/trust.ts (or product.ts)
export function calculateBestOffer(sellers: SellerOffer[]): SellerOffer | null {
  if (sellers.length === 0) return null;

  // Step 1: Prefer sellers with rating >= 4.0
  const highRated = sellers.filter(
    (s) => s.sellerRating !== null && s.sellerRating >= 4.0
  );

  if (highRated.length > 0) {
    return highRated.sort((a, b) => a.price - b.price)[0]!;
  }

  // Step 2: Fallback to verified sellers
  const verified = sellers.filter((s) => s.verificationStatus === "verified");

  if (verified.length > 0) {
    return verified.sort((a, b) => a.price - b.price)[0]!;
  }

  // Step 3: Any seller, lowest price
  return sellers.sort((a, b) => a.price - b.price)[0]!;
}
```

### Price Formatting Utility

```typescript
// src/lib/formatPrice.ts
export function formatPrice(kopiykas: number): string {
  return (kopiykas / 100).toLocaleString("uk-UA") + " ₴";
}

export function formatPricePerMl(kopiykas: number, volumeMl: number): string {
  const perMl = Math.round(kopiykas / volumeMl);
  return (perMl / 100).toLocaleString("uk-UA") + " ₴/мл";
}
```

### IntersectionObserver for StickyBottomBar

```typescript
// Inside StickyBottomBar.tsx
'use client';

import { useEffect, useRef, useState } from 'react';

export function StickyBottomBar({ price, onBuy }: Props) {
  const [isVisible, setIsVisible] = useState(false);
  const ctaRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const target = document.getElementById('product-cta-button');
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show sticky bar when CTA is NOT visible
        setIsVisible(!entry!.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E8E5DE] bg-cream pb-[env(safe-area-inset-bottom)] shadow-sm transition-transform duration-200 ease-out">
      {/* price + CTA */}
    </div>
  );
}
```

### Product Schema JSON-LD

```typescript
// In page.tsx
const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: `${fragrance.brand} ${fragrance.name}`,
  image: fragrance.imageUrl,
  brand: {
    "@type": "Brand",
    name: fragrance.brand,
  },
  offers: bestOffer
    ? {
        "@type": "Offer",
        price: (bestOffer.price / 100).toFixed(2),
        priceCurrency: "UAH",
        availability: "https://schema.org/InStock",
        seller: { "@type": "Organization", name: bestOffer.sellerName },
      }
    : {
        "@type": "Offer",
        availability: "https://schema.org/OutOfStock",
      },
};
```

### Component File Structure

```
src/components/product/
├── ImageCarousel.tsx
├── BrandLabel.tsx
├── ProductName.tsx
├── ConcentrationPills.tsx
├── PriceBlock.tsx
├── TrustBadge.tsx
├── SellerRow.tsx
├── StickyBottomBar.tsx
├── ProductCardSkeleton.tsx
└── ... (existing from Story 3.2)
```

### Visual Weight Cascade (Above the Fold Order)

```
1. ImageCarousel          — 280px max-height, center, gradient bg
2. BrandLabel             — 11px uppercase, Dark Sage, tracking 2px
3. ProductName            — 26px Playfair 600, Deep Forest, line-clamp-2
4. ConcentrationPills     — Horizontal pill group, 12px radius
5. PriceBlock             — 30px Inter 700 + ₴/мл + "Найкраща пропозиція"
6. Stock indicator        — "Залишилось 3 з 8" (Warning color)
7. TrustBadge             — Green gradient bg, 🛡️ icon
8. SellerRow              — Avatar + name + rating + badge + arrow
9. CTA "Купити зараз"    — Full-width, sage bg, 48px
10. "Також продають"     — 13px muted link
```

Total height budget: ≤ 698px (iPhone 14 Telegram WebView available height).

### Naming Conventions

| Element      | Convention         | Example                                |
| ------------ | ------------------ | -------------------------------------- |
| Components   | PascalCase         | `ImageCarousel.tsx`, `PriceBlock.tsx`  |
| Utils        | camelCase          | `formatPrice.ts`, `calculateBestOffer` |
| tRPC queries | camelCase          | `catalog.getProductBySlug`             |
| DB columns   | snake_case         | `seller_id`, `price`, `is_active`      |
| Zod schemas  | camelCase + Schema | `productSlugSchema`                    |

### ISR Configuration

```typescript
// page.tsx
export const revalidate = 300; // 5 minutes

// On-demand revalidation when listings change:
// revalidatePath(`/${slug}`) called from listing create/update/delete Server Actions
```

### Anti-Patterns to Avoid

- Do NOT use generic loading spinners — shape-matched skeletons only
- Do NOT store prices as floats — kopiykas (integer) everywhere
- Do NOT use inline styles — Tailwind classes only
- Do NOT hardcode Ukrainian text outside of component render — keep in component for future i18n
- Do NOT render Playfair Display in dashboard zones — only public pages
- Do NOT create separate pages for each concentration — use URL searchParams
- Do NOT use `any` type for seller/product data — use typed interfaces from tRPC inference
- Do NOT use popup-based flows — redirect-based only (WebView compatibility)
- Do NOT add fake urgency elements — only show real stock data

### Dependencies

- **Requires:** Story 2.1 (Master Catalog schema + seed), Story 3.1 (Listings schema), Story 3.2 (Photo upload), Story 1.5 (SellerBadge component)
- **Provides:** Product page route consumed by Story 3.4 (below fold), Story 3.5 (favorites heart), Story 4.1 (cart CTA)
- **shadcn/ui components used:** Carousel, Badge, Skeleton, Tooltip, Separator
- **External:** next/image (Cloudflare R2), next/font (Playfair Display + Inter)

### References

- [Source: ux-design-specification.md#Product Card Visual Rules] — one-viewport rule, visual weight cascade
- [Source: ux-design-specification.md#Product Card Layout Variations] — Variation A (Standard Flow) recommended
- [Source: ux-design-specification.md#Trust System Architecture] — buyer protection badge + seller badges
- [Source: ux-design-specification.md#Best Offer Algorithm] — rating ≥ 4.0 → price ascending
- [Source: architecture.md#Frontend Architecture] — RSC + ISR for public pages
- [Source: architecture.md#Implementation Patterns] — money as kopiykas, slug format
- [Source: epics.md#Story 3.3] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
