# Story 4.1: Cart State Management

Status: ready-for-dev

## Story

As a **покупець**,
I want to add products to a cart and manage my selections,
so that I can review my choices before purchasing.

## Acceptance Criteria

1. **Zustand Store** — `src/stores/cart.ts` manages cart state with Zustand. Each cart item contains: `listingId`, `sellerId`, `fragranceName`, `brand`, `price` (kopiykas), `quantity`, `volumeMl`, `type` ('bottle' | 'decant' | 'miniature'), `sellerName`, `imageUrl`. Store provides actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `getTotal`, `getItemCount`, `getItemsBySeller`.

2. **LocalStorage Persistence** — Cart state persists in localStorage via Zustand `persist` middleware. Cart survives page refreshes and browser restarts. Hydration handled gracefully (no flash of empty cart).

3. **Single Item → Micro-Checkout** — When a buyer clicks "Купити зараз" on a product card and there is no existing cart (0 items), the adaptive flow triggers micro-checkout (bottom sheet) directly — no cart page or drawer.

4. **Second Item → Toast + Cart Badge** — When a buyer adds a second item (or already has items in cart), clicking "Додати в кошик" adds the item to cart, shows a success toast "Додано в кошик", and the cart icon in the header updates with item count badge.

5. **CartDrawer** — A CartDrawer component (Sheet from shadcn) opens from the header cart icon. It displays each CartItem with: mini image (48px), product name, brand, seller name, volume, price (formatted from kopiykas), quantity controls (+/-), remove button (trash icon). Items are grouped by seller with delivery cost note per seller group. Total amount displayed at bottom.

6. **Quantity Validation** — When buyer increases quantity beyond available stock, the quantity caps at the available amount and a toast appears: "Доступно лише N шт." Quantity minimum is 1 (decreasing below 1 removes the item).

7. **Cart Icon Badge** — The header cart icon shows a numeric badge (item count) when cart has ≥ 1 item. Badge uses error red (#C75450) background with white text.

8. **Seller Grouping** — In the CartDrawer, items are visually grouped by seller. Each seller group shows: seller name + SellerBadge, individual items, subtotal for that seller, "Доставка НП: розраховується при оформленні" note.

## Tasks / Subtasks

- [ ] **Task 1: Install Zustand** (AC: #1)
  - [ ] Run `pnpm add zustand`
  - [ ] Verify no peer dependency conflicts
  - [ ] Verify `pnpm build` succeeds

- [ ] **Task 2: Cart Zustand Store** (AC: #1, #2)
  - [ ] Create `src/stores/cart.ts`
  - [ ] Define `CartItem` type with all required fields
  - [ ] Define `CartStore` interface with state + actions
  - [ ] Implement `addItem`: add new item or increment quantity if same `listingId` exists
  - [ ] Implement `removeItem(listingId)`: remove item from cart
  - [ ] Implement `updateQuantity(listingId, quantity)`: update quantity, remove if quantity < 1
  - [ ] Implement `clearCart()`: remove all items
  - [ ] Implement `getTotal()`: sum of all `price * quantity` (kopiykas)
  - [ ] Implement `getItemCount()`: total number of items (sum of quantities)
  - [ ] Implement `getItemsBySeller()`: group items by `sellerId`
  - [ ] Configure Zustand `persist` middleware with `localStorage` storage
  - [ ] Set storage key: `fragrance-cart`
  - [ ] Handle SSR hydration: `skipHydration` or custom `onRehydrateStorage`

- [ ] **Task 3: Cart Hook** (AC: #1)
  - [ ] Create `src/hooks/useCart.ts` wrapping Zustand store
  - [ ] Export typed hook: `useCart()` returning full store state + actions
  - [ ] Handle hydration state: `isHydrated` boolean to prevent flash of empty cart on SSR pages
  - [ ] Memoize derived values (total, itemCount, itemsBySeller)

- [ ] **Task 4: Adaptive Flow Logic** (AC: #3, #4)
  - [ ] In product page CTA "Купити зараз" handler:
    - [ ] Check `cart.getItemCount()`:
      - If 0 items → trigger micro-checkout (Story 4.4 placeholder: open CheckoutSheet)
      - If ≥ 1 item → call `cart.addItem(...)` + show toast "Додано в кошик"
  - [ ] Change CTA label contextually: "Купити зараз" (empty cart) vs "Додати в кошик" (has items)
  - [ ] In MultiSellerTable "Купити" per-row button: same adaptive logic

- [ ] **Task 5: CartDrawer Component** (AC: #5, #8)
  - [ ] Create `src/components/checkout/CartDrawer.tsx` using shadcn Sheet (right side or bottom on mobile)
  - [ ] Trigger: cart icon in header
  - [ ] Group items by seller using `getItemsBySeller()`:
    - [ ] Seller group header: seller name + SellerBadge (small variant)
    - [ ] Individual CartItem components under each group
    - [ ] Seller subtotal: sum of items in group (formatted from kopiykas)
    - [ ] Delivery note per group: "Доставка НП: розраховується при оформленні" (12px, Lichen)
  - [ ] Cart total at bottom: "Разом: X XXX ₴" (22px Inter 700)
  - [ ] "Оформити замовлення" Primary CTA button at bottom → link to checkout (Story 4.4)
  - [ ] Empty cart state inside drawer: "Кошик порожній" + CTA "Перейти до каталогу"

- [ ] **Task 6: CartItem Component** (AC: #5, #6)
  - [ ] Create `src/components/checkout/CartItem.tsx`
  - [ ] Display: mini image (48x48, rounded 8px) + product info (name, brand, volume, type) + price + quantity + remove
  - [ ] Product name: 14px Inter 500, `line-clamp-1`
  - [ ] Brand: 11px uppercase, Dark Sage
  - [ ] Volume + type: 12px, Lichen
  - [ ] Price: 16px Inter 700, Deep Forest, formatted from kopiykas
  - [ ] Quantity controls: `-` button + current quantity + `+` button (min 1, max = stock)
  - [ ] Remove button: trash icon, destructive ghost button
  - [ ] On quantity decrease to 0 → remove item with confirmation (or just remove)
  - [ ] On quantity increase beyond stock → cap at stock + toast "Доступно лише N шт."

- [ ] **Task 7: Cart Icon with Badge** (AC: #7)
  - [ ] Update Header component to include cart icon (ShoppingBag from lucide-react)
  - [ ] Show badge when `cart.getItemCount() > 0`
  - [ ] Badge: small circle, bg error (#C75450), white text, absolute positioned top-right of icon
  - [ ] On click → open CartDrawer
  - [ ] Handle SSR: don't show badge until hydrated (prevent flash)

- [ ] **Task 8: Toast Notifications** (AC: #4, #6)
  - [ ] On successful add to cart: success toast "Додано в кошик" (3s auto-dismiss)
  - [ ] On quantity cap: warning toast "Доступно лише {N} шт." (5s auto-dismiss)
  - [ ] On item removed: info toast "{name} видалено з кошика" (3s auto-dismiss)
  - [ ] Use shadcn toast component

- [ ] **Task 9: Stock Validation** (AC: #6)
  - [ ] `addItem` and `updateQuantity` accept `maxQuantity` parameter (from listing stock)
  - [ ] If requested quantity > maxQuantity → cap at maxQuantity, return `capped: true` for toast trigger
  - [ ] Store `maxQuantity` per CartItem for client-side validation
  - [ ] Note: real stock check happens server-side at checkout (Story 4.3) — this is optimistic client-side

- [ ] **Task 10: Integration Testing** (AC: all)
  - [ ] Verify cart persists across page navigation
  - [ ] Verify cart persists across browser refresh
  - [ ] Verify adding same listing twice increments quantity (not duplicates)
  - [ ] Verify removing last item of a seller removes seller group
  - [ ] Verify total calculation with multiple items from multiple sellers
  - [ ] Verify adaptive flow: 0 items → micro-checkout vs ≥ 1 → add to cart
  - [ ] Test hydration: SSR page renders correctly before/after Zustand hydration

## Dev Notes

### Zustand Store Implementation

```typescript
// src/stores/cart.ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type CartItem = {
  listingId: string;
  sellerId: string;
  fragranceName: string;
  brand: string;
  price: number; // kopiykas
  quantity: number;
  maxQuantity: number; // stock limit
  volumeMl: number;
  type: "bottle" | "decant" | "miniature";
  sellerName: string;
  imageUrl: string;
};

type SellerGroup = {
  sellerId: string;
  sellerName: string;
  items: CartItem[];
  subtotal: number; // kopiykas
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => {
    capped: boolean;
  };
  removeItem: (listingId: string) => void;
  updateQuantity: (listingId: string, quantity: number) => { capped: boolean };
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
  getItemsBySeller: () => SellerGroup[];
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (newItem) => {
        const quantity = newItem.quantity ?? 1;
        const cappedQty = Math.min(quantity, newItem.maxQuantity);
        const capped = cappedQty < quantity;

        set((state) => {
          const existing = state.items.find(
            (i) => i.listingId === newItem.listingId
          );
          if (existing) {
            const newQty = Math.min(
              existing.quantity + cappedQty,
              newItem.maxQuantity
            );
            return {
              items: state.items.map((i) =>
                i.listingId === newItem.listingId
                  ? { ...i, quantity: newQty }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { ...newItem, quantity: cappedQty }],
          };
        });

        return { capped };
      },

      removeItem: (listingId) => {
        set((state) => ({
          items: state.items.filter((i) => i.listingId !== listingId),
        }));
      },

      updateQuantity: (listingId, quantity) => {
        const item = get().items.find((i) => i.listingId === listingId);
        if (!item) return { capped: false };

        if (quantity < 1) {
          get().removeItem(listingId);
          return { capped: false };
        }

        const cappedQty = Math.min(quantity, item.maxQuantity);
        const capped = cappedQty < quantity;

        set((state) => ({
          items: state.items.map((i) =>
            i.listingId === listingId ? { ...i, quantity: cappedQty } : i
          ),
        }));

        return { capped };
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },

      getItemsBySeller: () => {
        const items = get().items;
        const groups = new Map<string, SellerGroup>();

        for (const item of items) {
          if (!groups.has(item.sellerId)) {
            groups.set(item.sellerId, {
              sellerId: item.sellerId,
              sellerName: item.sellerName,
              items: [],
              subtotal: 0,
            });
          }
          const group = groups.get(item.sellerId)!;
          group.items.push(item);
          group.subtotal += item.price * item.quantity;
        }

        return Array.from(groups.values());
      },
    }),
    {
      name: "fragrance-cart",
      storage: createJSONStorage(() => localStorage),
      // skipHydration: true, // Enable if using manual hydration
    }
  )
);
```

### Hydration-Safe Hook

```typescript
// src/hooks/useCart.ts
"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cart";

export function useCart() {
  const [isHydrated, setIsHydrated] = useState(false);
  const store = useCartStore();

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return {
    ...store,
    isHydrated,
    // Return 0 for counts before hydration to prevent flash
    itemCount: isHydrated ? store.getItemCount() : 0,
    total: isHydrated ? store.getTotal() : 0,
  };
}
```

### Adaptive Flow in Product Page

```typescript
// In product page CTA handler
const cart = useCart();

function handleBuyNow(listing: SellerOffer) {
  if (cart.itemCount === 0) {
    // Micro-checkout: open bottom sheet directly (Story 4.4)
    openCheckoutSheet(listing);
  } else {
    // Add to cart + toast
    const { capped } = cart.addItem({
      listingId: listing.listingId,
      sellerId: listing.sellerId,
      fragranceName: fragrance.name,
      brand: fragrance.brand,
      price: listing.price,
      maxQuantity: listing.quantity,
      volumeMl: listing.volumeMl,
      type: listing.type,
      sellerName: listing.sellerName,
      imageUrl: listing.images[0]?.url ?? fragrance.imageUrl,
    });

    if (capped) {
      toast.warning(`Доступно лише ${listing.quantity} шт.`);
    } else {
      toast.success("Додано в кошик");
    }
  }
}
```

### CartDrawer Layout

```
┌─────────────────────────────┐
│  Кошик (X)           [Close]│
├─────────────────────────────┤
│                              │
│  ── NicheParfumUA ✓ ──────  │
│  [img] Montale Intense Cafe  │
│        EDT · 100мл           │
│        2 850 ₴   [-] 1 [+]  │
│  [img] Creed Aventus         │
│        EDP · 50мл            │
│        4 200 ₴   [-] 1 [+]  │
│  Підсумок: 7 050 ₴           │
│  Доставка НП: розраховується │
│                              │
│  ── ParfumKyiv ★4.5 ──────  │
│  [img] Tom Ford Tobacco      │
│        Відливант · 10мл      │
│        580 ₴     [-] 2 [+]  │
│  Підсумок: 1 160 ₴           │
│  Доставка НП: розраховується │
│                              │
├─────────────────────────────┤
│  Разом: 8 210 ₴              │
│  [  Оформити замовлення  ]   │
└─────────────────────────────┘
```

### Component File Structure

```
src/stores/
└── cart.ts                    # Zustand store

src/hooks/
└── useCart.ts                 # Hydration-safe cart hook

src/components/checkout/
├── CartDrawer.tsx             # Sheet-based cart
├── CartItem.tsx               # Individual cart item
└── ... (future: CheckoutSheet, etc.)
```

### Anti-Patterns to Avoid

- Do NOT use React Context for cart — Zustand is the specified solution (1KB, no provider)
- Do NOT fetch cart data from server — cart is client-side only (localStorage)
- Do NOT store full listing data in cart — only the fields needed for display + checkout
- Do NOT use `useEffect` to sync cart to server — purely client-side until checkout
- Do NOT show cart badge during SSR — wait for hydration to prevent mismatch
- Do NOT allow quantity 0 in cart — remove the item instead
- Do NOT use floating point for price calculations — all kopiykas (integer arithmetic)
- Do NOT open cart drawer on every add — only toast notification for multi-item flow
- Do NOT block the micro-checkout flow — empty cart → direct checkout, not cart drawer
- Do NOT use `any` type for store — fully typed CartItem and CartState

### Dependencies

- **Requires:** Story 1.1 (shadcn/ui Sheet, Toast components), Story 3.3 (product page CTA)
- **New dependency:** `zustand` (install in Task 1)
- **Provides:** Cart state for Story 4.2 (delivery cost), Story 4.3 (payment), Story 4.4 (checkout flow)
- **shadcn/ui components used:** Sheet, Toast, Badge, Button, Separator

### References

- [Source: architecture.md#Core Architectural Decisions — D3] — Zustand for client state (cart, UI)
- [Source: architecture.md#Implementation Patterns] — money as kopiykas integer
- [Source: ux-design-specification.md#Conversion Optimization Patterns] — "Buy Now" micro-checkout for single item
- [Source: ux-design-specification.md#Component Strategy — CheckoutSheet] — bottom sheet / Vaul drawer
- [Source: epics.md#Story 4.1] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
