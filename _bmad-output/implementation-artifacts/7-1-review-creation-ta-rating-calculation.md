# Story 7.1: Review Creation та Rating Calculation

Status: ready-for-dev

## Story

As a **buyer**,
I want to leave a star rating and optional text review after a completed order,
so that I can share my purchase experience and help other buyers make informed decisions about sellers.

## Acceptance Criteria

1. **Reviews Schema** — Drizzle schema `src/server/db/schema/reviews.ts` defines `reviews` table: id (uuid PK), order_id (uuid FK orders, unique — one review per order), buyer_id (uuid FK users), seller_id (uuid FK users), rating (integer, 1-5), text (text, nullable), is_visible (boolean, default true), created_at (timestamptz, default now). Indexes on `seller_id`, `buyer_id`, `order_id` (unique).

2. **Review Form** — Completed order page shows `ReviewForm` component: interactive `StarRating` (1-5, required — no submission without selection), textarea for optional text review (placeholder: "Розкажіть про свій досвід (необов'язково)"), submit button "Залишити відгук". Form only visible when order status is `completed` and no existing review.

3. **Star Rating Component** — `StarRating` component: 5 clickable/hoverable stars, hover preview shows filled stars up to hovered position, click sets rating. Selected state: filled gold stars. Unselected: outlined gray. Accessible: keyboard navigable, `aria-label` for each star.

4. **Review Submission** — Submit calls `review.create` tRPC mutation → validates input → creates `reviews` record → emits `review.created` event with `{ reviewId, orderId, sellerId, rating }`. Success toast: "Дякуємо за відгук!"

5. **Rating Recalculation** — On `review.created` event, trust service recalculates seller's average rating: arithmetic mean of all visible reviews (`is_visible = true`). Updated value stored in `seller_profiles.rating` and `seller_profiles.review_count`. Triggers ISR on-demand revalidation for seller's public profile and any listing pages showing seller info.

6. **Duplicate Review Prevention** — `order_id` unique constraint on `reviews` table. If buyer navigates to review page for an already-reviewed order, show read-only view of their existing review with "Ви вже залишили відгук" message. No edit/delete capability.

7. **ReviewList Component** — `ReviewList` displays reviews for a seller: each review shows buyer initials avatar (first letters of name, colored background), star rating (filled stars), optional text, date formatted "dd.MM.yyyy". Paginated with 10 reviews per page, "Завантажити ще" button for next page.

8. **Empty State** — ReviewList with zero reviews shows: "Ще немає відгуків. Будьте першим!" centered text with muted styling.

## Tasks / Subtasks

- [ ] **Task 1: Reviews Drizzle Schema** (AC: #1)
  - [ ] Create `src/server/db/schema/reviews.ts`:

    ```typescript
    import {
      pgTable,
      uuid,
      integer,
      text,
      boolean,
      timestamp,
      uniqueIndex,
      index,
    } from "drizzle-orm/pg-core";
    import { users } from "./users";
    import { orders } from "./orders";

    export const reviews = pgTable(
      "reviews",
      {
        id: uuid("id").defaultRandom().primaryKey(),
        orderId: uuid("order_id")
          .notNull()
          .references(() => orders.id)
          .unique(),
        buyerId: uuid("buyer_id")
          .notNull()
          .references(() => users.id),
        sellerId: uuid("seller_id")
          .notNull()
          .references(() => users.id),
        rating: integer("rating").notNull(), // 1-5
        text: text("text"),
        isVisible: boolean("is_visible").notNull().default(true),
        createdAt: timestamp("created_at", { withTimezone: true })
          .defaultNow()
          .notNull(),
      },
      (table) => ({
        orderIdIdx: uniqueIndex("reviews_order_id_idx").on(table.orderId),
        sellerIdIdx: index("reviews_seller_id_idx").on(table.sellerId),
        buyerIdIdx: index("reviews_buyer_id_idx").on(table.buyerId),
      })
    );
    ```

  - [ ] Export from schema barrel `src/server/db/schema/index.ts`
  - [ ] Add Drizzle relations: review → order, review → buyer (user), review → seller (user)
  - [ ] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit migrate`

- [ ] **Task 2: StarRating Component** (AC: #3)
  - [ ] Create `src/components/reviews/StarRating.tsx`:

    ```typescript
    'use client';

    import { useState } from 'react';
    import { Star } from 'lucide-react';
    import { cn } from '~/lib/utils';

    interface StarRatingProps {
      value: number;
      onChange?: (rating: number) => void;
      readonly?: boolean;
      size?: 'sm' | 'md' | 'lg';
    }

    export function StarRating({
      value,
      onChange,
      readonly = false,
      size = 'md',
    }: StarRatingProps) {
      const [hoverValue, setHoverValue] = useState(0);

      const sizes = { sm: 16, md: 24, lg: 32 };
      const starSize = sizes[size];

      return (
        <div
          className="flex gap-1"
          role="radiogroup"
          aria-label="Оцінка"
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= (hoverValue || value);
            return (
              <button
                key={star}
                type="button"
                disabled={readonly}
                onClick={() => onChange?.(star)}
                onMouseEnter={() => !readonly && setHoverValue(star)}
                onMouseLeave={() => !readonly && setHoverValue(0)}
                className={cn(
                  'transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 rounded',
                  readonly ? 'cursor-default' : 'cursor-pointer'
                )}
                role="radio"
                aria-checked={star === value}
                aria-label={`${star} ${star === 1 ? 'зірка' : star < 5 ? 'зірки' : 'зірок'}`}
              >
                <Star
                  size={starSize}
                  className={cn(
                    'transition-colors',
                    isFilled
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-none text-gray-300'
                  )}
                />
              </button>
            );
          })}
        </div>
      );
    }
    ```

- [ ] **Task 3: ReviewForm Component** (AC: #2, #4, #6)
  - [ ] Create `src/components/reviews/ReviewForm.tsx`:

    ```typescript
    'use client';

    import { useState } from 'react';
    import { StarRating } from './StarRating';
    import { Button } from '~/components/ui/button';
    import { Textarea } from '~/components/ui/textarea';
    import { api } from '~/trpc/react';
    import { toast } from 'sonner';

    interface ReviewFormProps {
      orderId: string;
      sellerId: string;
      existingReview?: {
        rating: number;
        text: string | null;
        createdAt: Date;
      };
    }

    export function ReviewForm({ orderId, sellerId, existingReview }: ReviewFormProps) {
      const [rating, setRating] = useState(0);
      const [text, setText] = useState('');

      const createReview = api.review.create.useMutation({
        onSuccess: () => {
          toast.success('Дякуємо за відгук!');
        },
        onError: (err) => {
          toast.error(err.message);
        },
      });

      // Read-only view for existing review
      if (existingReview) {
        return (
          <div className="rounded-lg border bg-muted/50 p-6">
            <p className="mb-3 text-sm font-medium text-muted-foreground">
              Ви вже залишили відгук
            </p>
            <StarRating value={existingReview.rating} readonly />
            {existingReview.text && (
              <p className="mt-3 text-sm">{existingReview.text}</p>
            )}
          </div>
        );
      }

      return (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rating === 0) return;
            createReview.mutate({
              orderId,
              sellerId,
              rating,
              text: text.trim() || undefined,
            });
          }}
          className="space-y-4"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Ваша оцінка *
            </label>
            <StarRating value={rating} onChange={setRating} size="lg" />
            {rating === 0 && (
              <p className="mt-1 text-xs text-muted-foreground">
                Оберіть від 1 до 5 зірок
              </p>
            )}
          </div>

          <div>
            <label htmlFor="review-text" className="mb-2 block text-sm font-medium">
              Ваш відгук
            </label>
            <Textarea
              id="review-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Розкажіть про свій досвід (необов'язково)"
              rows={4}
              maxLength={1000}
            />
          </div>

          <Button
            type="submit"
            disabled={rating === 0 || createReview.isPending}
          >
            {createReview.isPending ? 'Відправка...' : 'Залишити відгук'}
          </Button>
        </form>
      );
    }
    ```

- [ ] **Task 4: ReviewList Component** (AC: #7, #8)
  - [ ] Create `src/components/reviews/ReviewList.tsx`:

    ```typescript
    'use client';

    import { StarRating } from './StarRating';
    import { Button } from '~/components/ui/button';
    import { api } from '~/trpc/react';
    import { format } from 'date-fns';

    interface ReviewListProps {
      sellerId: string;
    }

    function BuyerAvatar({ name }: { name: string }) {
      const initials = name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      // Deterministic color from name
      const colors = [
        'bg-sage-100 text-sage-700',
        'bg-amber-100 text-amber-700',
        'bg-sky-100 text-sky-700',
        'bg-rose-100 text-rose-700',
        'bg-violet-100 text-violet-700',
      ];
      const colorIndex = name.charCodeAt(0) % colors.length;

      return (
        <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium ${colors[colorIndex]}`}>
          {initials}
        </div>
      );
    }

    export function ReviewList({ sellerId }: ReviewListProps) {
      const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
      } = api.review.getBySellerIdInfinite.useInfiniteQuery(
        { sellerId, limit: 10 },
        { getNextPageParam: (lastPage) => lastPage.nextCursor }
      );

      const reviews = data?.pages.flatMap((page) => page.items) ?? [];

      if (isLoading) {
        return <ReviewListSkeleton />;
      }

      if (reviews.length === 0) {
        return (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">
              Ще немає відгуків. Будьте першим!
            </p>
          </div>
        );
      }

      return (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="flex gap-3 border-b pb-4 last:border-0">
              <BuyerAvatar name={review.buyerName} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{review.buyerName}</span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(review.createdAt), 'dd.MM.yyyy')}
                  </span>
                </div>
                <StarRating value={review.rating} readonly size="sm" />
                {review.text && (
                  <p className="mt-2 text-sm text-foreground/80">{review.text}</p>
                )}
              </div>
            </div>
          ))}

          {hasNextPage && (
            <div className="pt-4 text-center">
              <Button
                variant="outline"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Завантаження...' : 'Завантажити ще'}
              </Button>
            </div>
          )}
        </div>
      );
    }
    ```

  - [ ] Create `ReviewListSkeleton` — 3 skeleton items with avatar circle + lines

- [ ] **Task 5: Review tRPC Router** (AC: #4, #6, #7)
  - [ ] Create `src/server/api/routers/review.ts`:

    ```typescript
    import { z } from "zod";
    import {
      protectedProcedure,
      publicProcedure,
      createTRPCRouter,
    } from "~/server/api/trpc";
    import { reviews } from "~/server/db/schema";
    import { eq, and, desc } from "drizzle-orm";
    import { TRPCError } from "@trpc/server";
    import { eventBus } from "~/server/events/bus";

    export const reviewRouter = createTRPCRouter({
      create: protectedProcedure
        .input(
          z.object({
            orderId: z.string().uuid(),
            sellerId: z.string().uuid(),
            rating: z.number().int().min(1).max(5),
            text: z.string().max(1000).optional(),
          })
        )
        .mutation(async ({ ctx, input }) => {
          // 1. Verify order belongs to buyer and is completed
          const order = await ctx.db.query.orders.findFirst({
            where: and(
              eq(orders.id, input.orderId),
              eq(orders.buyerId, ctx.session.user.id),
              eq(orders.status, "completed")
            ),
          });

          if (!order) {
            throw new TRPCError({
              code: "NOT_FOUND",
              message: "Замовлення не знайдено або ще не завершено",
            });
          }

          // 2. Check duplicate (unique constraint will catch too, but nice error)
          const existing = await ctx.db.query.reviews.findFirst({
            where: eq(reviews.orderId, input.orderId),
          });

          if (existing) {
            throw new TRPCError({
              code: "CONFLICT",
              message: "Ви вже залишили відгук для цього замовлення",
            });
          }

          // 3. Create review
          const [review] = await ctx.db
            .insert(reviews)
            .values({
              orderId: input.orderId,
              buyerId: ctx.session.user.id,
              sellerId: input.sellerId,
              rating: input.rating,
              text: input.text ?? null,
            })
            .returning();

          // 4. Emit event
          eventBus.emit("review.created", {
            reviewId: review.id,
            orderId: input.orderId,
            sellerId: input.sellerId,
            rating: input.rating,
          });

          return review;
        }),

      getByOrderId: protectedProcedure
        .input(z.object({ orderId: z.string().uuid() }))
        .query(async ({ ctx, input }) => {
          return await ctx.db.query.reviews.findFirst({
            where: and(
              eq(reviews.orderId, input.orderId),
              eq(reviews.buyerId, ctx.session.user.id)
            ),
          });
        }),

      getBySellerIdInfinite: publicProcedure
        .input(
          z.object({
            sellerId: z.string().uuid(),
            limit: z.number().int().min(1).max(50).default(10),
            cursor: z.string().uuid().optional(),
          })
        )
        .query(async ({ ctx, input }) => {
          const items = await ctx.db.query.reviews.findMany({
            where: and(
              eq(reviews.sellerId, input.sellerId),
              eq(reviews.isVisible, true),
              input.cursor ? lt(reviews.id, input.cursor) : undefined
            ),
            orderBy: [desc(reviews.createdAt)],
            limit: input.limit + 1,
            with: {
              buyer: { columns: { id: true, name: true } },
            },
          });

          let nextCursor: string | undefined;
          if (items.length > input.limit) {
            const next = items.pop();
            nextCursor = next?.id;
          }

          return {
            items: items.map((item) => ({
              id: item.id,
              rating: item.rating,
              text: item.text,
              createdAt: item.createdAt,
              buyerName: item.buyer.name,
            })),
            nextCursor,
          };
        }),
    });
    ```

  - [ ] Register router in `src/server/api/root.ts`

- [ ] **Task 6: Rating Recalculation in Trust Service** (AC: #5)
  - [ ] Create or update `src/server/services/trust.ts`:

    ```typescript
    import { db } from "~/server/db";
    import { reviews, sellerProfiles } from "~/server/db/schema";
    import { eq, and, avg, count, sql } from "drizzle-orm";
    import { revalidatePath } from "next/cache";

    export async function recalculateSellerRating(sellerId: string) {
      const result = await db
        .select({
          avgRating: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 2)`,
          reviewCount: sql<number>`COUNT(*)::int`,
        })
        .from(reviews)
        .where(
          and(eq(reviews.sellerId, sellerId), eq(reviews.isVisible, true))
        );

      const avgRating = result[0]?.avgRating ?? 0;
      const reviewCount = result[0]?.reviewCount ?? 0;

      await db
        .update(sellerProfiles)
        .set({
          rating: avgRating,
          reviewCount,
        })
        .where(eq(sellerProfiles.userId, sellerId));

      // ISR on-demand revalidation
      revalidatePath(`/seller/${sellerId}`);
      // Revalidate listing pages that show seller info (handled by tag)
      revalidateTag(`seller-${sellerId}`);

      return { avgRating, reviewCount };
    }
    ```

  - [ ] Register event handler:
    ```typescript
    eventBus.on("review.created", async (data) => {
      await recalculateSellerRating(data.sellerId);
    });
    ```

- [ ] **Task 7: Add rating/reviewCount to Seller Profiles** (AC: #5)
  - [ ] Add columns to `seller_profiles` schema if not present:
    ```typescript
    rating: numeric('rating', { precision: 3, scale: 2 }).default('0'),
    reviewCount: integer('review_count').notNull().default(0),
    ```
  - [ ] Run migration

- [ ] **Task 8: Review Page / Section in Order Detail** (AC: #2, #6)
  - [ ] Update buyer order detail page `src/app/(buyer)/orders/[orderId]/page.tsx`
  - [ ] When order status is `completed`:
    - Fetch existing review via `review.getByOrderId`
    - If exists → render `ReviewForm` with `existingReview` prop (read-only)
    - If not → render `ReviewForm` without `existingReview` (interactive)
  - [ ] Add route `src/app/(buyer)/orders/[orderId]/review/page.tsx` as dedicated review page (linked from review-request email)
  - [ ] Dedicated review page: fetch order, verify completed, show `ReviewForm`

- [ ] **Task 9: Verification** (AC: all)
  - [ ] `reviews` table created with unique constraint on `order_id`
  - [ ] StarRating: clickable, hoverable, keyboard navigable, accessible
  - [ ] ReviewForm: rating required, text optional, submits successfully
  - [ ] Duplicate review: shows read-only view with "Ви вже залишили відгук"
  - [ ] Review submission emits `review.created` event
  - [ ] Trust service recalculates average rating correctly
  - [ ] Seller profile `rating` and `review_count` updated after new review
  - [ ] ISR revalidation fires for seller profile page
  - [ ] ReviewList: shows reviews with avatars, stars, text, dates
  - [ ] ReviewList pagination: 10 per page, "Завантажити ще"
  - [ ] Empty state: "Ще немає відгуків. Будьте першим!"
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Review Types

```typescript
// src/types/review.ts
export interface ReviewSummary {
  id: string;
  rating: number;
  text: string | null;
  createdAt: Date;
  buyerName: string;
}

export interface ReviewFormData {
  orderId: string;
  sellerId: string;
  rating: number;
  text?: string;
}
```

### Rating Calculation — Arithmetic Mean

```typescript
// SQL: AVG of all visible reviews for seller
// ROUND to 2 decimal places
SELECT ROUND(AVG(rating)::numeric, 2) as avg_rating,
       COUNT(*)::int as review_count
FROM reviews
WHERE seller_id = $1 AND is_visible = true;

// Example: ratings [5, 4, 5, 3, 4] → AVG = 4.20
```

### ISR On-Demand Revalidation

```typescript
import { revalidatePath, revalidateTag } from "next/cache";

// Revalidate seller public profile page
revalidatePath(`/seller/${sellerId}`);

// Revalidate all pages that use seller data (listings, search results)
// Tag must be set in the fetch/cache call on those pages:
// unstable_cache(fn, [`seller-${sellerId}`], { tags: [`seller-${sellerId}`] })
revalidateTag(`seller-${sellerId}`);
```

### Star Rating Accessibility

```typescript
// Each star button has:
// - role="radio" (part of radiogroup)
// - aria-checked (selected state)
// - aria-label with Ukrainian text:
//   1 зірка, 2 зірки, 3 зірки, 4 зірки, 5 зірок

// Keyboard: Tab to focus group, Arrow keys to move, Enter/Space to select
```

### Buyer Initials Avatar

```typescript
// Generate from buyer name
// "Олександр Петренко" → "ОП"
// "Марія" → "МА" (first 2 chars if single name)
// Deterministic color: name.charCodeAt(0) % colorPalette.length
```

### Anti-Patterns to Avoid

1. **Never allow review without completed order** — Server-side check: `order.status === 'completed'` AND `order.buyerId === session.user.id`.
2. **Never allow editing or deleting reviews** — Once submitted, reviews are immutable from buyer side. Only admin can toggle `is_visible`.
3. **Never use floating-point for rating average** — Use PostgreSQL `ROUND(AVG()::numeric, 2)` for precision.
4. **Never calculate rating client-side** — Always recalculate server-side in trust service from source of truth (reviews table).
5. **Never show hidden reviews** — `is_visible = true` filter in all public queries.
6. **Never expose buyer email/phone in reviews** — Only show name (initials avatar) and review content.
7. **Never skip the unique constraint on order_id** — This is the primary defense against duplicate reviews; application-level check is secondary.

### Dependencies

- **New:** `lucide-react` (Star icon, likely already installed)
- **Existing:** `drizzle-orm`, `zod`, tRPC, shadcn/ui (Button, Textarea), `date-fns`, `sonner`
- **Depends on:** Story 4.3 (orders schema), Story 6.1 (event bus for review.created), Story 6.3 (review-request email links here)
- **Depended on by:** Story 7.2 (trust badges use rating/reviewCount)

### File Structure

```
src/server/db/schema/reviews.ts             — reviews table
src/server/api/routers/review.ts            — tRPC review procedures
src/server/services/trust.ts                — rating recalculation
src/components/reviews/StarRating.tsx        — star rating input/display
src/components/reviews/ReviewForm.tsx        — review creation form
src/components/reviews/ReviewList.tsx        — paginated review list
src/app/(buyer)/orders/[orderId]/page.tsx   — order detail with review (update)
src/app/(buyer)/orders/[orderId]/review/page.tsx — dedicated review page
src/types/review.ts                         — review TypeScript types
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
