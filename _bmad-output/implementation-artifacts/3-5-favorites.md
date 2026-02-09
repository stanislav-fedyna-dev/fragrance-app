# Story 3.5: Favorites

Status: ready-for-dev

## Story

As a **покупець**,
I want to save fragrances to my favorites,
so that I can easily find and compare them later.

## Acceptance Criteria

1. **Favorites DB Schema** — Table `favorites` created in Drizzle schema with columns: `id` (uuid, PK), `user_id` (FK → users), `fragrance_id` (FK → master_fragrances), `created_at` (timestamptz). Unique constraint on `(user_id, fragrance_id)` prevents duplicates.

2. **Heart Icon Toggle (Logged-in)** — A logged-in buyer taps the heart icon on a ProductCard or CatalogCard → Server Action `toggleFavorite` executes → optimistic UI update shows filled heart immediately → heart plays a scale bounce animation (300ms, spring easing). Tapping again removes from favorites with reverse animation.

3. **Heart Icon Toggle (Guest)** — A guest taps the heart icon → redirect to `/login?returnUrl={currentPage}&intent=favorite&fragranceId={id}` preserving intent. After login, the favorite is automatically added and the user returns to the original page.

4. **Favorites Page** — Route `(buyer)/favorites/page.tsx` displays all favorited fragrances in a CatalogCard grid (2 columns mobile, 3 tablet, 4 desktop). Cards show the cheapest active listing price for each fragrance.

5. **Empty State** — When favorites list is empty, display: animated heart icon + "Додайте аромати в обране" text + CTA button "Перейти до каталогу" linking to `/catalog`.

6. **No Active Sellers Badge** — A favorited fragrance with no active seller listings shows "Немає в продажу" badge overlay instead of price on the CatalogCard.

7. **Server Action** — `toggleFavorite` Server Action returns `ActionResult<{ isFavorited: boolean }>`. Insert on first tap, delete on second tap (toggle). Uses `ON CONFLICT DO NOTHING` for idempotency.

8. **Favorites Count** — Heart icon in the header shows a small count badge when the user has ≥ 1 favorite. Count fetched via tRPC `catalog.getFavoritesCount` (cached, invalidated on toggle).

## Tasks / Subtasks

- [ ] **Task 1: Favorites DB Schema** (AC: #1)
  - [ ] Add `favorites` table to `src/server/db/schema/catalog.ts` (or new `favorites.ts`)
  - [ ] Columns: `id` (uuid, default random), `user_id` (text, FK → users.id, NOT NULL), `fragrance_id` (text, FK → master_fragrances.id, NOT NULL), `created_at` (timestamptz, default now)
  - [ ] Add unique index: `idx_favorites_user_fragrance` on `(user_id, fragrance_id)`
  - [ ] Add index: `idx_favorites_user_id` for fast user favorites lookup
  - [ ] Run `pnpm db:push` to apply schema
  - [ ] Export table from `src/server/db/schema/index.ts`

- [ ] **Task 2: toggleFavorite Server Action** (AC: #2, #7)
  - [ ] Create `src/app/(buyer)/favorites/actions.ts` (or `src/server/actions/toggleFavorite.ts`)
  - [ ] Implement `toggleFavorite(fragranceId: string)` Server Action
  - [ ] Validate input with Zod: `z.object({ fragranceId: z.string().uuid() })`
  - [ ] Check auth: `auth()` from NextAuth — return error if not authenticated
  - [ ] Check if record exists: `SELECT FROM favorites WHERE user_id = ? AND fragrance_id = ?`
  - [ ] If exists → DELETE → return `{ success: true, data: { isFavorited: false } }`
  - [ ] If not exists → INSERT → return `{ success: true, data: { isFavorited: true } }`
  - [ ] Use `ON CONFLICT (user_id, fragrance_id) DO NOTHING` for race condition safety
  - [ ] Invalidate favorites count cache after toggle

- [ ] **Task 3: Heart Icon Component** (AC: #2, #3)
  - [ ] Create `src/components/product/FavoriteButton.tsx`
  - [ ] Props: `fragranceId: string`, `initialFavorited: boolean`, `size?: 'sm' | 'md'`
  - [ ] Filled heart (red) when favorited, outline heart when not
  - [ ] Scale bounce animation on toggle: `transform: scale(1.3)` → `scale(1)` over 300ms spring
  - [ ] `useOptimistic` hook for instant UI feedback before server response
  - [ ] On server error → revert optimistic update + show error toast
  - [ ] `aria-label`: "Додати в обране" / "Видалити з обраного"
  - [ ] `aria-pressed` reflecting current state
  - [ ] Touch target: min 44x44px

- [ ] **Task 4: Guest → Login Redirect** (AC: #3)
  - [ ] In FavoriteButton, check auth state (passed as prop or via `useSession`)
  - [ ] If not authenticated → `router.push(/login?returnUrl=...&intent=favorite&fragranceId=...)`
  - [ ] In login success callback: check for `intent=favorite` + `fragranceId` in URL
  - [ ] Auto-call `toggleFavorite` with preserved `fragranceId` after login
  - [ ] Redirect to `returnUrl` after auto-favorite

- [ ] **Task 5: Favorites Page** (AC: #4, #5, #6)
  - [ ] Create `src/app/(buyer)/favorites/page.tsx`
  - [ ] Create tRPC query `catalog.getUserFavorites` → returns fragrances with cheapest active listing price
  - [ ] Query: JOIN favorites → master_fragrances → LEFT JOIN seller_listings (active, cheapest per fragrance)
  - [ ] Render CatalogCard grid: 2-col mobile, 3-col tablet, 4-col desktop
  - [ ] Each card: fragrance image, brand, name, cheapest price OR "Немає в продажу" badge
  - [ ] Each card has FavoriteButton (pre-filled as favorited)
  - [ ] Cards link to `/(public)/[slug]`

- [ ] **Task 6: Empty State** (AC: #5)
  - [ ] Create empty state within favorites page
  - [ ] Animated heart icon (CSS pulse or scale animation, subtle)
  - [ ] Text: "Додайте аромати в обране" (16px Inter 500, Dark Sage)
  - [ ] CTA: "Перейти до каталогу" → Primary button → link to `/catalog`
  - [ ] Center vertically within content area

- [ ] **Task 7: "Немає в продажу" Badge** (AC: #6)
  - [ ] In CatalogCard, when no active listings exist for a fragrance
  - [ ] Show `<Badge variant="secondary">Немає в продажу</Badge>` instead of price
  - [ ] Badge: muted bg, Lichen text, 12px
  - [ ] CTA on card still links to product page (user might want to see details)

- [ ] **Task 8: Header Favorites Count Badge** (AC: #8)
  - [ ] Create tRPC query `catalog.getFavoritesCount` (protectedProcedure)
  - [ ] Returns `{ count: number }` for authenticated user
  - [ ] In Header component, show count badge on heart icon when count > 0
  - [ ] Badge: small red (#C75450) circle with white count number
  - [ ] Invalidate count on `toggleFavorite` via `trpc.catalog.getFavoritesCount.invalidate()`

- [ ] **Task 9: Integration with Product Card & Catalog** (AC: #2)
  - [ ] Add FavoriteButton to `(public)/[slug]/page.tsx` (product card — top-right of image area)
  - [ ] Add FavoriteButton to CatalogCard component (top-right of image)
  - [ ] Pass `initialFavorited` from server: check if current user has favorited (null for guests)
  - [ ] In catalog tRPC query, include `isFavorited` boolean per item for authenticated users
  - [ ] `prefers-reduced-motion: reduce` → no bounce animation, instant toggle

## Dev Notes

### Favorites Schema (Drizzle)

```typescript
// src/server/db/schema/catalog.ts (or favorites.ts)
import {
  pgTable,
  text,
  timestamp,
  uuid,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { masterFragrances } from "./catalog";

export const favorites = pgTable(
  "favorites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    fragranceId: text("fragrance_id")
      .notNull()
      .references(() => masterFragrances.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => ({
    userFragranceUnique: uniqueIndex("idx_favorites_user_fragrance").on(
      table.userId,
      table.fragranceId
    ),
    userIdIdx: index("idx_favorites_user_id").on(table.userId),
  })
);
```

### Server Action Pattern

```typescript
// src/app/(buyer)/favorites/actions.ts
"use server";

import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { favorites } from "@/server/db/schema";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const toggleFavoriteSchema = z.object({
  fragranceId: z.string().uuid(),
});

type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export async function toggleFavorite(
  input: z.infer<typeof toggleFavoriteSchema>
): Promise<ActionResult<{ isFavorited: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Увійдіть для додавання в обране",
      },
    };
  }

  const parsed = toggleFavoriteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Невірний ID аромату" },
    };
  }

  const existing = await db.query.favorites.findFirst({
    where: and(
      eq(favorites.userId, session.user.id),
      eq(favorites.fragranceId, parsed.data.fragranceId)
    ),
  });

  if (existing) {
    await db.delete(favorites).where(eq(favorites.id, existing.id));
    return { success: true, data: { isFavorited: false } };
  }

  await db
    .insert(favorites)
    .values({
      userId: session.user.id,
      fragranceId: parsed.data.fragranceId,
    })
    .onConflictDoNothing();

  return { success: true, data: { isFavorited: true } };
}
```

### Optimistic Update Pattern

```typescript
// src/components/product/FavoriteButton.tsx
'use client';

import { useOptimistic, useTransition } from 'react';
import { toggleFavorite } from '@/app/(buyer)/favorites/actions';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

type FavoriteButtonProps = {
  fragranceId: string;
  initialFavorited: boolean;
  isAuthenticated: boolean;
  size?: 'sm' | 'md';
};

export function FavoriteButton({ fragranceId, initialFavorited, isAuthenticated, size = 'md' }: FavoriteButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticFavorited, setOptimisticFavorited] = useOptimistic(initialFavorited);

  const handleClick = () => {
    if (!isAuthenticated) {
      // Redirect to login with intent preservation
      const returnUrl = encodeURIComponent(window.location.pathname);
      window.location.href = `/login?returnUrl=${returnUrl}&intent=favorite&fragranceId=${fragranceId}`;
      return;
    }

    startTransition(async () => {
      setOptimisticFavorited(!optimisticFavorited);
      const result = await toggleFavorite({ fragranceId });
      if (!result.success) {
        // Revert on error — useOptimistic handles this automatically on transition end
        // Show toast error
      }
    });
  };

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      aria-label={optimisticFavorited ? 'Видалити з обраного' : 'Додати в обране'}
      aria-pressed={optimisticFavorited}
      className={cn(
        'flex items-center justify-center rounded-full transition-transform',
        size === 'sm' ? 'h-8 w-8' : 'h-11 w-11',
        optimisticFavorited && 'animate-heart-bounce',
      )}
    >
      <Heart
        className={cn(
          size === 'sm' ? 'h-5 w-5' : 'h-6 w-6',
          optimisticFavorited ? 'fill-red-500 text-red-500' : 'text-dark-sage',
        )}
      />
    </button>
  );
}
```

### Heart Bounce Animation (Tailwind)

```css
/* src/app/globals.css */
@keyframes heart-bounce {
  0% {
    transform: scale(1);
  }
  30% {
    transform: scale(1.3);
  }
  60% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
}

.animate-heart-bounce {
  animation: heart-bounce 300ms ease-out;
}

@media (prefers-reduced-motion: reduce) {
  .animate-heart-bounce {
    animation: none;
  }
}
```

### Favorites Page Query

```typescript
// src/server/api/routers/catalog.ts
catalog.getUserFavorites: protectedProcedure
  .query(async ({ ctx }) => {
    // SELECT f.*, mf.*, MIN(sl.price) as cheapest_price, COUNT(sl.id) as active_listings_count
    // FROM favorites f
    // JOIN master_fragrances mf ON f.fragrance_id = mf.id
    // LEFT JOIN seller_listings sl ON sl.fragrance_id = mf.id AND sl.is_active = true
    // WHERE f.user_id = ctx.session.user.id
    // GROUP BY f.id, mf.id
    // ORDER BY f.created_at DESC
  })
```

### Intent Preservation Flow

```
1. Guest taps ❤️ on /dior-sauvage-edp-100ml
2. → Redirect to /login?returnUrl=/dior-sauvage-edp-100ml&intent=favorite&fragranceId=abc-123
3. User completes Google OAuth
4. Login callback checks URL params:
   - intent=favorite → auto-call toggleFavorite({ fragranceId: 'abc-123' })
   - redirect to returnUrl=/dior-sauvage-edp-100ml
5. Product page loads with heart already filled
```

### Anti-Patterns to Avoid

- Do NOT use localStorage for favorites — server-side only (synced across devices)
- Do NOT allow duplicate favorites — unique constraint + ON CONFLICT DO NOTHING
- Do NOT show favorites count for guests — only authenticated users
- Do NOT block UI on server response — always use optimistic updates
- Do NOT store listing_id in favorites — store fragrance_id (listings change, fragrance is stable)
- Do NOT use `any` for action results — typed `ActionResult<T>`
- Do NOT implement notification for "back in stock" — out of scope for this story
- Do NOT use popup for login prompt — redirect-based (WebView compatibility)

### Dependencies

- **Requires:** Story 1.2 (auth, users table), Story 2.1 (master_fragrances table), Story 2.2 (CatalogCard component), Story 3.3 (product page)
- **Provides:** FavoriteButton for product card and catalog, favorites page for buyer dashboard
- **shadcn/ui components used:** Badge, Button, Skeleton
- **Icons:** Heart from lucide-react

### References

- [Source: ux-design-specification.md#Empty States & Loading] — "Додайте аромати в обране"
- [Source: ux-design-specification.md#Micro-interactions & Animation] — heart scale bounce 300ms
- [Source: architecture.md#API & Communication Patterns] — Server Actions return ActionResult<T>
- [Source: architecture.md#Implementation Patterns] — snake_case DB, camelCase TS
- [Source: epics.md#Story 3.5] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
