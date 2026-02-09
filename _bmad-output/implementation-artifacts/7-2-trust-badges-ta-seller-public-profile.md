# Story 7.2: Trust Badges та Seller Public Profile

Status: ready-for-dev

## Story

As a **buyer**,
I want to see trust badges, seller ratings, buyer protection guarantees, and a comprehensive seller public profile,
so that I can evaluate seller reliability and make confident purchasing decisions on the marketplace.

## Acceptance Criteria

1. **Trust Score Calculation** — Trust service `src/server/services/trust.ts` recalculates on every `review.created` and `order.completed` event. Tier logic based on total completed sales and average rating:
   - **0 sales, verified** → `"✓ Верифікований · Новий продавець"`
   - **1–19 sales** → `"✓ Верифікований · N продажів"`
   - **20–99 sales, rating ≥ 4.0** → `"✓ Надійний продавець · N продажів"`
   - **100+ sales, rating ≥ 4.8** → `"⭐ Топ-продавець · N продажів"`
     Falls back to lower tier if rating threshold not met (e.g., 50 sales but 3.8 rating → stays at "✓ Верифікований · 50 продажів").

2. **SellerBadge Component** — Displays the correct trust tier badge text + numerical rating as secondary text. Click or tooltip shows detailed breakdown (total sales, average rating, member since). Rating number color: ≥4.5 Emerald (`text-emerald-600`), 4.0–4.4 Sage (`text-sage-600`), 3.5–3.9 Warning (`text-amber-600`), <3.5 Error (`text-red-600`).

3. **Buyer Protection TrustBadge** — Static component displayed between price and CTA on product pages: `"🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год"`. This is the **only colored background element** in that zone — uses sage-50 background with sage-700 text. Not clickable, purely informational.

4. **Seller Public Profile Page** — Route `(public)/seller/[sellerId]/page.tsx` displays: seller name, legal entity info (ФОП/ПІБ, FR33 format), SellerBadge, numerical rating with star, total completed sales count, registration date (formatted "Учасник з {month} {year}"), ReviewList (from Story 7.1), active listings grid (reuse listing card component).

5. **Active Listings on Profile** — Seller profile shows a grid of their active listings (status = `active`, stock > 0). Uses the same ProductCard component from catalog. Paginated or "Показати всі" link to filtered catalog.

6. **Needs Review Flag** — If seller's trust score drops below 3.5 OR dispute rate exceeds 10% (disputes / total orders), the system sets `needs_review: true` flag on `seller_profiles`. This flag is for admin dashboard (future story) — does NOT block the seller or show warnings to buyers.

7. **Trust Data Caching** — Seller trust data (badge tier, rating, sales count) cached via `unstable_cache` with tag `seller-{sellerId}`. Revalidated on review.created and order.completed events. Product pages reference seller trust data through cache tags.

## Tasks / Subtasks

- [ ] **Task 1: Trust Tier Calculation Logic** (AC: #1)
  - [ ] Update `src/server/services/trust.ts`:

    ```typescript
    export type TrustTier = "new" | "verified" | "reliable" | "top";

    export interface TrustBadgeData {
      tier: TrustTier;
      label: string;
      rating: number;
      salesCount: number;
      memberSince: Date;
    }

    export function calculateTrustTier(
      salesCount: number,
      rating: number,
      isVerified: boolean
    ): { tier: TrustTier; label: string } {
      if (salesCount >= 100 && rating >= 4.8) {
        return {
          tier: "top",
          label: `⭐ Топ-продавець · ${salesCount} продажів`,
        };
      }

      if (salesCount >= 20 && rating >= 4.0) {
        return {
          tier: "reliable",
          label: `✓ Надійний продавець · ${salesCount} продажів`,
        };
      }

      if (salesCount >= 1) {
        return {
          tier: "verified",
          label: `✓ Верифікований · ${salesCount} продажів`,
        };
      }

      if (isVerified) {
        return {
          tier: "new",
          label: "✓ Верифікований · Новий продавець",
        };
      }

      return {
        tier: "new",
        label: "Новий продавець",
      };
    }
    ```

- [ ] **Task 2: Trust Service — Full Recalculation** (AC: #1, #6)
  - [ ] Extend `recalculateSellerRating` to also update trust tier and needs_review:

    ```typescript
    export async function recalculateSellerTrust(sellerId: string) {
      // 1. Get rating stats
      const ratingResult = await db
        .select({
          avgRating: sql<number>`COALESCE(ROUND(AVG(${reviews.rating})::numeric, 2), 0)`,
          reviewCount: sql<number>`COUNT(*)::int`,
        })
        .from(reviews)
        .where(
          and(eq(reviews.sellerId, sellerId), eq(reviews.isVisible, true))
        );

      // 2. Get sales count (completed orders)
      const salesResult = await db
        .select({
          salesCount: sql<number>`COUNT(*)::int`,
        })
        .from(orders)
        .where(
          and(eq(orders.sellerId, sellerId), eq(orders.status, "completed"))
        );

      // 3. Get dispute rate
      const disputeResult = await db
        .select({
          totalOrders: sql<number>`COUNT(*)::int`,
          disputedOrders: sql<number>`COUNT(*) FILTER (WHERE ${orders.hasDispute} = true)::int`,
        })
        .from(orders)
        .where(eq(orders.sellerId, sellerId));

      const avgRating = ratingResult[0]?.avgRating ?? 0;
      const reviewCount = ratingResult[0]?.reviewCount ?? 0;
      const salesCount = salesResult[0]?.salesCount ?? 0;
      const totalOrders = disputeResult[0]?.totalOrders ?? 0;
      const disputedOrders = disputeResult[0]?.disputedOrders ?? 0;
      const disputeRate = totalOrders > 0 ? disputedOrders / totalOrders : 0;

      // 4. Calculate tier
      const sellerProfile = await db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, sellerId),
      });
      const { tier, label } = calculateTrustTier(
        salesCount,
        avgRating,
        sellerProfile?.isVerified ?? false
      );

      // 5. Needs review flag
      const needsReview = avgRating < 3.5 || disputeRate > 0.1;

      // 6. Update seller profile
      await db
        .update(sellerProfiles)
        .set({
          rating: avgRating,
          reviewCount,
          salesCount,
          trustTier: tier,
          needsReview,
        })
        .where(eq(sellerProfiles.userId, sellerId));

      // 7. Revalidate caches
      revalidatePath(`/seller/${sellerId}`);
      revalidateTag(`seller-${sellerId}`);

      return { tier, label, avgRating, reviewCount, salesCount, needsReview };
    }
    ```

  - [ ] Register event handlers:

    ```typescript
    eventBus.on("review.created", async (data) => {
      await recalculateSellerTrust(data.sellerId);
    });

    eventBus.on("order.completed", async (data) => {
      await recalculateSellerTrust(data.sellerId);
    });
    ```

- [ ] **Task 3: Add Trust Columns to Seller Profiles** (AC: #1, #6)
  - [ ] Add columns to `seller_profiles` schema if not present:
    ```typescript
    salesCount: integer('sales_count').notNull().default(0),
    trustTier: text('trust_tier').notNull().default('new'), // 'new' | 'verified' | 'reliable' | 'top'
    needsReview: boolean('needs_review').notNull().default(false),
    ```
  - [ ] Run migration

- [ ] **Task 4: SellerBadge Component** (AC: #2)
  - [ ] Create `src/components/seller/SellerBadge.tsx`:

    ```typescript
    'use client';

    import { cn } from '~/lib/utils';
    import {
      Tooltip,
      TooltipContent,
      TooltipProvider,
      TooltipTrigger,
    } from '~/components/ui/tooltip';
    import { format } from 'date-fns';
    import { uk } from 'date-fns/locale';

    interface SellerBadgeProps {
      tier: 'new' | 'verified' | 'reliable' | 'top';
      label: string;
      rating: number;
      salesCount: number;
      memberSince: Date;
      showTooltip?: boolean;
    }

    function getRatingColor(rating: number): string {
      if (rating >= 4.5) return 'text-emerald-600';
      if (rating >= 4.0) return 'text-sage-600';
      if (rating >= 3.5) return 'text-amber-600';
      return 'text-red-600';
    }

    function getTierStyle(tier: SellerBadgeProps['tier']) {
      switch (tier) {
        case 'top':
          return 'bg-amber-50 text-amber-800 border-amber-200';
        case 'reliable':
          return 'bg-sage-50 text-sage-800 border-sage-200';
        case 'verified':
        case 'new':
        default:
          return 'bg-gray-50 text-gray-700 border-gray-200';
      }
    }

    export function SellerBadge({
      tier,
      label,
      rating,
      salesCount,
      memberSince,
      showTooltip = true,
    }: SellerBadgeProps) {
      const badge = (
        <div className={cn(
          'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium',
          getTierStyle(tier)
        )}>
          <span>{label}</span>
          {rating > 0 && (
            <span className={cn('text-xs font-semibold', getRatingColor(rating))}>
              {rating.toFixed(1)}
            </span>
          )}
        </div>
      );

      if (!showTooltip) return badge;

      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>{badge}</TooltipTrigger>
            <TooltipContent>
              <div className="space-y-1 text-sm">
                <p>Рейтинг: <strong>{rating.toFixed(2)}</strong> / 5.0</p>
                <p>Продажів: <strong>{salesCount}</strong></p>
                <p>
                  Учасник з{' '}
                  <strong>
                    {format(new Date(memberSince), 'LLLL yyyy', { locale: uk })}
                  </strong>
                </p>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }
    ```

- [ ] **Task 5: TrustBadge (Buyer Protection)** (AC: #3)
  - [ ] Create `src/components/product/TrustBadge.tsx`:
    ```typescript
    export function TrustBadge() {
      return (
        <div className="rounded-lg bg-sage-50 px-4 py-3 text-sm font-medium text-sage-700">
          🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год
        </div>
      );
    }
    ```
  - [ ] Place on product page between price section and CTA button
  - [ ] Verify it is the **only** colored background element in that zone
  - [ ] Not clickable, no hover effects — purely static informational

- [ ] **Task 6: Seller Public Profile Page** (AC: #4, #5)
  - [ ] Create `src/app/(public)/seller/[sellerId]/page.tsx`:

    ```typescript
    import { notFound } from 'next/navigation';
    import { db } from '~/server/db';
    import { sellerProfiles, users } from '~/server/db/schema';
    import { eq } from 'drizzle-orm';
    import { SellerBadge } from '~/components/seller/SellerBadge';
    import { ReviewList } from '~/components/reviews/ReviewList';
    import { SellerListingsGrid } from '~/components/seller/SellerListingsGrid';
    import { calculateTrustTier } from '~/server/services/trust';
    import { format } from 'date-fns';
    import { uk } from 'date-fns/locale';
    import { unstable_cache } from 'next/cache';

    const getSellerProfile = unstable_cache(
      async (sellerId: string) => {
        const profile = await db.query.sellerProfiles.findFirst({
          where: eq(sellerProfiles.userId, sellerId),
          with: {
            user: { columns: { id: true, name: true, createdAt: true } },
          },
        });
        return profile;
      },
      ['seller-profile'],
      { tags: ['seller-${sellerId}'] } // NOTE: template literal in actual code
    );

    export default async function SellerProfilePage({
      params,
    }: {
      params: { sellerId: string };
    }) {
      const profile = await getSellerProfile(params.sellerId);

      if (!profile || !profile.isVerified) {
        notFound();
      }

      const { label } = calculateTrustTier(
        profile.salesCount,
        profile.rating,
        profile.isVerified
      );

      return (
        <div className="mx-auto max-w-4xl px-4 py-8">
          {/* Seller Header */}
          <section className="mb-8">
            <h1 className="text-2xl font-bold">{profile.user.name}</h1>
            {profile.legalEntity && (
              <p className="mt-1 text-sm text-muted-foreground">
                {profile.legalEntity}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <SellerBadge
                tier={profile.trustTier}
                label={label}
                rating={profile.rating}
                salesCount={profile.salesCount}
                memberSince={profile.user.createdAt}
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 sm:max-w-md">
              <div>
                <p className="text-2xl font-bold">{profile.rating.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">Рейтинг</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{profile.salesCount}</p>
                <p className="text-xs text-muted-foreground">Продажів</p>
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {format(new Date(profile.user.createdAt), 'MMM yyyy', { locale: uk })}
                </p>
                <p className="text-xs text-muted-foreground">Учасник з</p>
              </div>
            </div>
          </section>

          {/* Active Listings */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-semibold">Оголошення</h2>
            <SellerListingsGrid sellerId={params.sellerId} />
          </section>

          {/* Reviews */}
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              Відгуки ({profile.reviewCount})
            </h2>
            <ReviewList sellerId={params.sellerId} />
          </section>
        </div>
      );
    }

    // SEO metadata
    export async function generateMetadata({ params }: { params: { sellerId: string } }) {
      const profile = await getSellerProfile(params.sellerId);
      if (!profile) return {};
      return {
        title: `${profile.user.name} — Продавець на ScentMarket`,
        description: `${profile.user.name} — рейтинг ${profile.rating.toFixed(1)}, ${profile.salesCount} продажів на ScentMarket`,
      };
    }
    ```

- [ ] **Task 7: SellerListingsGrid Component** (AC: #5)
  - [ ] Create `src/components/seller/SellerListingsGrid.tsx`:

    ```typescript
    'use client';

    import { api } from '~/trpc/react';
    import { ProductCard } from '~/components/catalog/ProductCard';
    import { Button } from '~/components/ui/button';
    import Link from 'next/link';

    interface SellerListingsGridProps {
      sellerId: string;
      limit?: number;
    }

    export function SellerListingsGrid({ sellerId, limit = 8 }: SellerListingsGridProps) {
      const { data, isLoading } = api.listing.getBySellerId.useQuery({
        sellerId,
        limit,
        status: 'active',
      });

      if (isLoading) {
        return <SellerListingsGridSkeleton />;
      }

      if (!data?.items.length) {
        return (
          <p className="text-sm text-muted-foreground">
            Наразі немає активних оголошень
          </p>
        );
      }

      return (
        <div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
          {data.hasMore && (
            <div className="mt-4 text-center">
              <Button variant="outline" asChild>
                <Link href={`/catalog?seller=${sellerId}`}>
                  Показати всі оголошення
                </Link>
              </Button>
            </div>
          )}
        </div>
      );
    }
    ```

  - [ ] Add `listing.getBySellerId` tRPC query if not exists

- [ ] **Task 8: Seller Trust tRPC Procedure** (AC: #2, #4)
  - [ ] Add to review or seller router:

    ```typescript
    getSellerTrustData: publicProcedure
      .input(z.object({ sellerId: z.string().uuid() }))
      .query(async ({ ctx, input }) => {
        const profile = await ctx.db.query.sellerProfiles.findFirst({
          where: eq(sellerProfiles.userId, input.sellerId),
          with: {
            user: { columns: { name: true, createdAt: true } },
          },
        });

        if (!profile) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        const { tier, label } = calculateTrustTier(
          profile.salesCount,
          profile.rating,
          profile.isVerified
        );

        return {
          tier,
          label,
          rating: profile.rating,
          salesCount: profile.salesCount,
          reviewCount: profile.reviewCount,
          memberSince: profile.user.createdAt,
          sellerName: profile.user.name,
          legalEntity: profile.legalEntity,
        };
      });
    ```

- [ ] **Task 9: Integrate SellerBadge on Product Page** (AC: #2, #3)
  - [ ] Update product page `src/app/(public)/fragrance/[id]/page.tsx` (or equivalent):
    - Show `SellerBadge` in seller info section
    - Show `TrustBadge` between price and CTA:
      ```
      Price: 1250.00 ₴
      ─────────────────
      🛡️ Оплата після перевірки · Повернення 14 днів · Відповідь 48 год
      ─────────────────
      [Купити] button
      ```
    - Seller name links to `/seller/{sellerId}`

- [ ] **Task 10: Needs Review Flag Logic** (AC: #6)
  - [ ] In `recalculateSellerTrust()`:

    ```typescript
    // Needs review conditions:
    // 1. Average rating < 3.5 (after having reviews)
    // 2. Dispute rate > 10%
    const needsReview =
      (reviewCount > 0 && avgRating < 3.5) ||
      (totalOrders >= 5 && disputeRate > 0.1); // Only flag after 5+ orders

    await db
      .update(sellerProfiles)
      .set({ needsReview })
      .where(eq(sellerProfiles.userId, sellerId));
    ```

  - [ ] `needs_review` flag is read-only for admin dashboard (future story), no buyer-facing effect
  - [ ] Consider: only evaluate dispute rate after 5+ total orders to avoid flagging on small sample

- [ ] **Task 11: Verification** (AC: all)
  - [ ] Trust tier: 0 sales → "Новий продавець", 5 sales → "Верифікований · 5 продажів"
  - [ ] Trust tier: 25 sales + 4.2 rating → "Надійний продавець · 25 продажів"
  - [ ] Trust tier: 150 sales + 4.9 rating → "Топ-продавець · 150 продажів"
  - [ ] Trust tier: 50 sales + 3.8 rating → falls back to "Верифікований · 50 продажів"
  - [ ] SellerBadge: correct tier label + rating with correct color
  - [ ] SellerBadge tooltip: shows rating, sales, member since
  - [ ] TrustBadge: rendered between price and CTA, sage background, not clickable
  - [ ] Seller profile page: shows all required info (name, legal entity, badge, stats, reviews, listings)
  - [ ] Active listings grid: shows ProductCards, links to catalog filtered by seller
  - [ ] Needs review flag: set when rating < 3.5 or dispute rate > 10%
  - [ ] Needs review flag: not shown to buyers
  - [ ] Cache revalidation on review.created and order.completed
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Trust Tier Decision Table

| Sales | Rating     | Verified | Result                                       |
| ----- | ---------- | -------- | -------------------------------------------- |
| 0     | —          | yes      | ✓ Верифікований · Новий продавець            |
| 0     | —          | no       | Новий продавець                              |
| 1–19  | any        | any      | ✓ Верифікований · N продажів                 |
| 20–99 | ≥4.0       | any      | ✓ Надійний продавець · N продажів            |
| 20–99 | <4.0       | any      | ✓ Верифікований · N продажів (fallback)      |
| 100+  | ≥4.8       | any      | ⭐ Топ-продавець · N продажів                |
| 100+  | <4.8, ≥4.0 | any      | ✓ Надійний продавець · N продажів (fallback) |
| 100+  | <4.0       | any      | ✓ Верифікований · N продажів (fallback)      |

### Rating Color Mapping

```typescript
// Used in SellerBadge and anywhere rating number is displayed
function getRatingColor(rating: number): string {
  if (rating >= 4.5) return "text-emerald-600"; // Excellent
  if (rating >= 4.0) return "text-sage-600"; // Good
  if (rating >= 3.5) return "text-amber-600"; // Warning
  return "text-red-600"; // Poor
}
```

### Ukrainian Pluralization for "продажів"

```typescript
// Ukrainian pluralization rules:
// 1 продаж, 2-4 продажі, 5-20 продажів, 21 продаж, 22-24 продажі...
function pluralizeSales(count: number): string {
  const lastTwo = count % 100;
  const lastOne = count % 10;

  if (lastTwo >= 11 && lastTwo <= 19) return `${count} продажів`;
  if (lastOne === 1) return `${count} продаж`;
  if (lastOne >= 2 && lastOne <= 4) return `${count} продажі`;
  return `${count} продажів`;
}

// Usage in trust tier labels for grammatically correct Ukrainian
```

### Legal Entity Format (FR33)

```typescript
// FR33 format: "ФОП Петренко О.В." or "ТОВ «Парфум Хаус»"
// Displayed on seller public profile for transparency
// Stored in seller_profiles.legal_entity
```

### TrustBadge Placement on Product Page

```
┌─────────────────────────────────┐
│ Product Image                    │
│                                  │
├──────────────────────────────────┤
│ Chanel No 5 EDP                  │
│ 50ml                             │
│ ★ 4.8 · SellerBadge             │
│                                  │
│ 1 250.00 ₴                      │
│                                  │
│ ┌────────────────────────────┐   │   ← TrustBadge
│ │ 🛡️ Оплата після перевірки  │   │   Only colored bg element
│ │ Повернення 14 днів         │   │   between price and CTA
│ │ Відповідь 48 год           │   │
│ └────────────────────────────┘   │
│                                  │
│ [     Купити     ]               │   ← CTA
└──────────────────────────────────┘
```

### Caching Strategy

```typescript
import { unstable_cache } from "next/cache";

// Cache seller trust data with tag for on-demand revalidation
const getSellerTrust = unstable_cache(
  async (sellerId: string) => {
    // ... fetch from DB
  },
  ["seller-trust"],
  { tags: [`seller-${sellerId}`], revalidate: 3600 } // also revalidate hourly as safety net
);

// On review.created / order.completed:
revalidateTag(`seller-${sellerId}`);
```

### Needs Review Flag — Admin Only

```typescript
// The needs_review flag is:
// ✅ Set automatically by trust service
// ✅ Visible on admin dashboard (future story)
// ✅ Used for admin moderation queue prioritization
// ❌ NOT shown to buyers
// ❌ NOT blocking seller from selling
// ❌ NOT displayed on seller profile page
```

### Anti-Patterns to Avoid

1. **Never calculate trust tier client-side** — Always resolve server-side via trust service. Client receives computed label.
2. **Never hardcode tier labels in components** — Use `calculateTrustTier()` function as single source of truth.
3. **Never show needs_review flag to buyers** — This is internal admin data only.
4. **Never block sellers based on trust score alone** — Flag for review, let admin decide.
5. **Never cache trust data without revalidation tags** — Must revalidate on every review and sale.
6. **Never use different rating color logic in different components** — Use shared `getRatingColor()` utility.
7. **Never display raw kopiykas values in trust/profile context** — Always format to UAH.
8. **Never show unverified sellers on public profile pages** — `notFound()` if not verified.

### Dependencies

- **New:** none
- **Existing:** `drizzle-orm`, `date-fns`, tRPC, shadcn/ui (Tooltip, Card, Badge, Button), `lucide-react`
- **Depends on:** Story 7.1 (reviews schema, ReviewList component, review.created event), Story 1.4/1.5 (seller_profiles, verification), Story 3.3/3.4 (ProductCard component)
- **Depended on by:** Admin dashboard (future — reads needs_review flag)

### File Structure

```
src/server/services/trust.ts                    — trust tier calculation + recalculation
src/components/seller/SellerBadge.tsx            — seller trust badge component
src/components/product/TrustBadge.tsx            — buyer protection badge
src/components/seller/SellerListingsGrid.tsx     — seller's active listings grid
src/app/(public)/seller/[sellerId]/page.tsx      — seller public profile page
src/server/db/schema/seller-profiles.ts          — new columns (migration)
src/lib/rating.ts                                — getRatingColor, pluralizeSales utilities
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
