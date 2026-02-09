# Story 1.5: Verified Badge та Seller Profile Page

Status: ready-for-dev

## Story

As a **покупець**,
I want to see a seller's verification status and basic profile,
so that I can trust the seller before making a purchase.

## Acceptance Criteria

1. **Verified Badge** — Verified seller (`verification_status: 'verified'`) shows green "✓ Верифікований" badge via `SellerBadge` component.

2. **Pending Badge** — Pending seller (`verification_status: 'pending'`) shows neutral "Очікує верифікації" indicator.

3. **Public Profile Page** — Public seller profile at `(public)/seller/[sellerId]/page.tsx` displays: seller name, verification badge, registration date, FOP/PIB (FR33 legal requirement), placeholder sections for ratings and listings (populated in future epics).

4. **Badge Categories** — SellerBadge supports 4 categories based on sales + rating: "✓ Верифікований · Новий продавець" (0 sales), "✓ Верифікований" (1-19 sales), "✓ Надійний продавець" (20-99 sales, rating 4.0+), "⭐ Топ-продавець" (100+ sales, rating 4.8+).

5. **Trust Service** — Badge calculation logic lives in `src/server/services/trust.ts` with fallback to basic "Верифікований" when no sales data exists.

6. **SSR + SEO** — Profile page uses SSR for SEO. Semantic HTML, `<title>`, `<meta description>`, OG tags. Sage Modern design system.

## Tasks / Subtasks

- [ ] **Task 1: Trust Service** (AC: #4, #5)
  - [ ] Create `src/server/services/trust.ts`:
    - `getSellerBadge(sellerId: string)` → returns `{ category, label, icon }`
    - Queries seller_profiles + aggregated sales count + average rating
    - Category logic:
      - `verified_new`: 0 sales, verified → "✓ Верифікований · Новий продавець"
      - `verified`: 1-19 sales → "✓ Верифікований"
      - `trusted`: 20-99 sales AND rating ≥ 4.0 → "✓ Надійний продавець"
      - `top`: 100+ sales AND rating ≥ 4.8 → "⭐ Топ-продавець"
    - Fallback: if no sales data or not verified → basic "Верифікований" (if verified) or "Очікує верифікації" (if pending)
  - [ ] Create type `SellerBadgeCategory = 'verified_new' | 'verified' | 'trusted' | 'top' | 'pending'`
  - [ ] Export `getSellerPublicProfile(sellerId: string)` — fetches profile + badge + placeholder stats

- [ ] **Task 2: SellerBadge Component** (AC: #1, #2, #4)
  - [ ] Create `src/components/product/SellerBadge.tsx`:
    - Props: `{ category: SellerBadgeCategory, salesCount?: number, rating?: number, size?: 'sm' | 'md' }`
    - Renders badge with icon + label + optional sales count
    - Verified states: emerald background (#2D8B5A), cream text
    - Pending state: lichen background (#8B9E90), deep-forest text
    - Top seller: gold icon (⭐), emerald background
    - Size variants: `sm` (product cards, inline) / `md` (profile page, standalone)
  - [ ] Semantic HTML: use `<span role="status">` with aria-label
  - [ ] Export for reuse across product cards, seller rows, profile page

- [ ] **Task 3: Seller Profile Page** (AC: #3, #6)
  - [ ] Create `(public)/seller/[sellerId]/page.tsx` (Server Component):
    - Fetch seller profile via trust service
    - 404 if seller not found or not verified/pending
    - Layout:
      - Avatar placeholder (initials circle, 64px, sage bg)
      - Seller name (Playfair 22px)
      - SellerBadge (md size)
      - FOP/PIB info block (FR33 legal): "ФОП {companyName}" or "{fullName}"
      - Registration date: "На платформі з {month} {year}"
      - Divider
      - Stats placeholder: "Рейтинг" (—), "Продажів" (—), "Відгуків" (—) — greyed out with "Скоро"
      - Divider
      - Listings placeholder: "Товари продавця" section with empty state "Поки немає оголошень"
  - [ ] Mobile-first layout: single column, 16px padding

- [ ] **Task 4: generateMetadata for SEO** (AC: #6)
  - [ ] Implement `generateMetadata()` in profile page:
    - `<title>`: "{sellerName} — Продавець на fragrance | Аромати та парфумерія"
    - `<meta description>`: "{badgeLabel}. На платформі з {date}."
    - OG tags: og:title, og:description, og:type = 'profile'
    - Canonical URL
  - [ ] Handle 404 case: `notFound()` for invalid sellerId

- [ ] **Task 5: tRPC Seller Public Router** (AC: #3)
  - [ ] Create or extend `src/server/api/routers/seller.ts`:
    - `seller.getPublicProfile` query (publicProcedure):
      - Input: `{ sellerId: z.string().uuid() }`
      - Returns: name, type (fop/individual), companyName or fullName, verificationStatus, createdAt, badge info
    - Do NOT expose: idNumber, phone, edrpou (PII)
  - [ ] For SSR: call trust service directly in server component (no tRPC needed for RSC)

- [ ] **Task 6: Verification** (AC: all)
  - [ ] Test: Verified seller shows green "✓ Верифікований" badge
  - [ ] Test: Pending seller shows neutral badge
  - [ ] Test: Badge categories render correctly for each threshold
  - [ ] Test: Profile page renders with SSR (view source has content)
  - [ ] Test: 404 for non-existent seller
  - [ ] Test: FOP/PIB displayed correctly per FR33
  - [ ] Test: Mobile layout at 375px

## Dev Notes

### Trust Service

```typescript
// src/server/services/trust.ts

export type SellerBadgeCategory = 'verified_new' | 'verified' | 'trusted' | 'top' | 'pending'

export interface SellerBadgeInfo {
  category: SellerBadgeCategory
  label: string
  icon: string          // '✓' or '⭐'
  salesCount: number
  rating: number | null
}

export async function getSellerBadge(
  db: DrizzleClient,
  sellerId: string
): Promise<SellerBadgeInfo> {
  const profile = await db.query.sellerProfiles.findFirst({
    where: eq(sellerProfiles.userId, sellerId),
  })

  if (!profile || profile.verificationStatus === 'pending') {
    return {
      category: 'pending',
      label: 'Очікує верифікації',
      icon: '',
      salesCount: 0,
      rating: null,
    }
  }

  if (profile.verificationStatus === 'rejected') {
    return {
      category: 'pending',
      label: 'Верифікацію відхилено',
      icon: '',
      salesCount: 0,
      rating: null,
    }
  }

  // For MVP: salesCount and rating will be 0/null until Epics 5 & 7
  // Query placeholders — actual tables created in later stories
  const salesCount = 0  // TODO: query from orders when available
  const rating = null   // TODO: query from reviews when available

  return calculateBadge(salesCount, rating)
}

function calculateBadge(salesCount: number, rating: number | null): SellerBadgeInfo {
  if (salesCount >= 100 && rating !== null && rating >= 4.8) {
    return { category: 'top', label: 'Топ-продавець', icon: '⭐', salesCount, rating }
  }
  if (salesCount >= 20 && rating !== null && rating >= 4.0) {
    return { category: 'trusted', label: 'Надійний продавець', icon: '✓', salesCount, rating }
  }
  if (salesCount >= 1) {
    return { category: 'verified', label: 'Верифікований', icon: '✓', salesCount, rating }
  }
  return { category: 'verified_new', label: 'Верифікований · Новий продавець', icon: '✓', salesCount, rating }
}
```

### SellerBadge Component Design

```
┌──────────────────────────────────┐
│ ✓ Верифікований · Новий продавець │  ← verified_new (emerald bg)
└──────────────────────────────────┘

┌─────────────────────┐
│ ✓ Верифікований      │  ← verified (emerald bg)
└─────────────────────┘

┌──────────────────────────┐
│ ✓ Надійний продавець      │  ← trusted (emerald bg, bolder)
└──────────────────────────┘

┌────────────────────────┐
│ ⭐ Топ-продавець        │  ← top (gold icon, emerald bg)
└────────────────────────┘

┌─────────────────────────┐
│ Очікує верифікації       │  ← pending (lichen bg)
└─────────────────────────┘
```

- **sm size**: height 24px, text 11px Inter 500, padding 4px 8px, border-radius pill (12px)
- **md size**: height 32px, text 13px Inter 600, padding 6px 12px, border-radius pill (12px)
- Icon + text gap: 4px

### Seller Profile Page Layout (Mobile)

```
┌──────────────────────────────────┐
│ ← Назад                          │  ← header (from public layout)
├──────────────────────────────────┤
│                                  │
│        ┌────┐                    │
│        │ СФ │  ← initials, 64px  │
│        └────┘                    │
│     Stanislav F.                 │  ← Playfair 22px 600
│  ┌─────────────────────┐        │
│  │ ✓ Верифікований      │        │  ← SellerBadge md
│  └─────────────────────┘        │
│  ФОП "Ароматний Світ"            │  ← Inter 14px, dark-sage
│  На платформі з січня 2026       │  ← Inter 12px, lichen
│                                  │
│  ─────────────────────           │
│                                  │
│  Рейтинг    Продажів    Відгуків │
│    —           —           —     │  ← placeholder, greyed
│                                  │
│  ─────────────────────           │
│                                  │
│  Товари продавця                 │
│  Поки немає оголошень            │  ← empty state
│                                  │
└──────────────────────────────────┘
```

### FR33 Compliance (ЗУ "Про електронну комерцію")

Display FOP/PIB on public profile:
- FOP: "ФОП {companyName}" (do NOT show ЄДРПОУ publicly)
- Individual: "{fullName}" (do NOT show idNumber publicly)

This is a legal requirement. Never expose: ЄДРПОУ, passport/ID numbers, phone, email on public page.

### Seller Public Profile Query (RSC)

```typescript
// (public)/seller/[sellerId]/page.tsx
import { db } from '@/server/db'
import { getSellerBadge } from '@/server/services/trust'
import { sellerProfiles } from '@/server/db/schema/users'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: Props) {
  const profile = await getSellerProfile(params.sellerId)
  if (!profile) return {}
  return {
    title: `${profile.displayName} — Продавець на fragrance`,
    description: `${profile.badge.label}. На платформі з ${profile.memberSince}.`,
    openGraph: {
      title: `${profile.displayName} — Продавець на fragrance`,
      description: `${profile.badge.label}. На платформі з ${profile.memberSince}.`,
      type: 'profile',
    },
  }
}

async function getSellerProfile(sellerId: string) {
  const profile = await db.query.sellerProfiles.findFirst({
    where: eq(sellerProfiles.userId, sellerId),
    with: { user: true },
  })
  if (!profile) return null

  const badge = await getSellerBadge(db, sellerId)

  return {
    displayName: profile.type === 'fop'
      ? profile.companyName
      : profile.fullName ?? profile.user.name,
    legalInfo: profile.type === 'fop'
      ? `ФОП "${profile.companyName}"`
      : profile.fullName,
    badge,
    memberSince: formatMemberSince(profile.createdAt),
    verificationStatus: profile.verificationStatus,
  }
}
```

### Anti-Patterns

- Do NOT expose PII (ЄДРПОУ, passport, phone, email) on public profile page
- Do NOT query orders/reviews tables yet — they don't exist. Use placeholder values (0, null)
- Do NOT implement rating stars or review list yet — just placeholder sections
- Do NOT implement listings grid yet — just empty state
- Do NOT make badge calculation depend on data from unbuilt epics — use fallback values
- Do NOT use client components for the profile page — SSR Server Component for SEO

### Dependencies

- Story 1.4 must be complete (seller_profiles, seller_documents tables)
- Story 1.3 must be complete (public layout, RBAC)

### References

- [Source: architecture.md#Frontend Architecture] — SSR for public pages
- [Source: ux-design-specification.md#Trust Badge System] — badge categories, visual design
- [Source: ux-design-specification.md#Color System: Sage Modern] — emerald for trust, lichen for neutral
- [Source: prd.md#FR5, FR33] — verified badge, FOP/PIB display
- [Source: epics.md#Story 1.5] — acceptance criteria

## Dev Agent Record

### Agent Model Used
### Completion Notes List
### File List
