# Story 4.4: Checkout Flow та Order Confirmation

Status: ready-for-dev

## Story

As a **buyer**,
I want a smooth, mobile-first checkout experience that handles single and multi-item purchases, authenticates me seamlessly, and confirms my order with delivery details,
so that I can complete my purchase confidently and know exactly what to expect.

## Acceptance Criteria

1. **Single Item CheckoutSheet** — Clicking "Купити" on a single listing opens a bottom sheet (Vaul drawer on mobile, Sheet on desktop) containing: ProductSummary, CityInput, NPCombobox (Nova Poshta department), PaymentRadio, PayButton, TrustReminder. No full page navigation required.

2. **Multi-Item Checkout Page** — For cart with multiple items, user navigates to `(public)/checkout/page.tsx`. Page shows items grouped by seller, individual delivery costs per seller, combined total, single Monobank payment. Each seller group shows the seller name and their items.

3. **Auth Gate with Intent Preservation** — If user is not authenticated when initiating checkout, an OAuth modal appears. After successful authentication, checkout resumes with all previously entered data (city, department selection) preserved. No data loss on auth redirect.

4. **Product Summary in Checkout** — Shows product image (thumbnail), name, volume (ml), quantity, price per item in UAH (formatted from kopiykas), subtotal. For multi-item: per-seller subtotal + delivery cost + grand total.

5. **City Input** — Autocomplete input using Nova Poshta API city search. Debounced 300ms. Shows city name + region. Selected city stored for department filtering.

6. **Nova Poshta Department Combobox** — After city selection, combobox loads НП departments for that city. Filterable by typing. Shows department number and address. Selected department stored for order.

7. **Payment Method Radio** — Radio group with detected payment methods: Apple Pay (if available), Google Pay (if available), "Оплатити карткою" (always available). Default: first available digital wallet, fallback to card.

8. **Pay Button** — Primary CTA: "Оплатити {amount} ₴". Disabled until city + department selected. Shows loading spinner during payment processing. Amount formatted from kopiykas.

9. **Trust Reminder** — Below pay button: lock icon + "Безпечна оплата через Monobank. Дані картки не зберігаються." Subtle muted text.

10. **Success Page** — After payment success, redirect to `(public)/checkout/success/page.tsx` showing: checkmark icon, "Замовлення оплачено!" heading, order number, OrderTimeline component (first step: "Очікує підтвердження продавця"), estimated delivery date range, "Мої замовлення" link.

11. **Mobile WebView Compatibility** — All touch targets minimum 44x44px. Uses `visualViewport` API for keyboard-aware layout. Respects safe area insets via `env(safe-area-inset-*)`. Bottom sheet does not interfere with mobile browser chrome.

12. **Stock Validation** — Before showing payment options, stock is re-validated. If stock depleted during checkout, user sees "На жаль, товар закінчився" and checkout is blocked.

## Tasks / Subtasks

- [ ] **Task 1: CheckoutSheet Component (Single Item)** (AC: #1, #11)
  - [ ] Create `src/components/checkout/CheckoutSheet.tsx`
  - [ ] Use Vaul drawer (`import { Drawer } from 'vaul'`) on mobile viewports (<768px)
  - [ ] Use shadcn Sheet on desktop viewports (>=768px)
  - [ ] Detect viewport via `useMediaQuery` hook or CSS-based approach
  - [ ] Sheet content layout: vertical stack with sections
  - [ ] Ensure 44x44px minimum touch targets on all interactive elements
  - [ ] Add `env(safe-area-inset-bottom)` padding to bottom sheet
  - [ ] Manage sheet open/close state

- [ ] **Task 2: ProductSummary Component** (AC: #4)
  - [ ] Create `src/components/checkout/ProductSummary.tsx`
  - [ ] Props: `{ listing: { imageUrl, name, volumeMl, price }, quantity }`
  - [ ] Display: thumbnail (64x64 rounded), name, volume badge, quantity × price, subtotal
  - [ ] Price formatting via `formatUAH()` from kopiykas
  - [ ] For multi-item: accept array, render per-seller groups with subtotals

- [ ] **Task 3: CityInput Component** (AC: #5)
  - [ ] Create `src/components/checkout/CityInput.tsx`
  - [ ] Debounced input (300ms) calling Nova Poshta city search API
  - [ ] Use tRPC query: `novaPoshta.searchCities`
  - [ ] Dropdown shows city name + region (e.g., "Київ, Київська обл.")
  - [ ] On select: store city ref, trigger department loading
  - [ ] Show loading spinner in dropdown while fetching
  - [ ] Label: "Місто доставки"

- [ ] **Task 4: NPCombobox Component** (AC: #6)
  - [ ] Create `src/components/checkout/NPCombobox.tsx`
  - [ ] Load departments via `novaPoshta.getDepartments({ cityRef })` on city selection
  - [ ] Use shadcn Combobox (Popover + Command) pattern
  - [ ] Filterable — user types to narrow departments
  - [ ] Display: "Відділення №{number}, {address}"
  - [ ] Disabled state when no city selected
  - [ ] Label: "Відділення Нової Пошти"

- [ ] **Task 5: PaymentRadio Component** (AC: #7)
  - [ ] Create `src/components/checkout/PaymentMethodSelector.tsx`
  - [ ] Detect Apple Pay: `window.ApplePaySession?.canMakePayments()`
  - [ ] Detect Google Pay: Google Pay API `isReadyToPay` check
  - [ ] Render radio group with available methods
  - [ ] Each option: icon + label ("Apple Pay", "Google Pay", "Оплатити карткою")
  - [ ] Default selection: first digital wallet available, fallback to card
  - [ ] Use shadcn RadioGroup

- [ ] **Task 6: PayButton Component** (AC: #8, #9, #12)
  - [ ] Create `src/components/checkout/PayButton.tsx`
  - [ ] Display: "Оплатити {formatUAH(totalAmount)}"
  - [ ] Disabled until city + department + payment method selected
  - [ ] Loading state: spinner + "Обробка..." text
  - [ ] On click: call `payment.createCheckout` tRPC mutation
  - [ ] On success: redirect to Monobank `pageUrl`
  - [ ] On stock error: show "На жаль, товар закінчився" inline error
  - [ ] On payment error: show "Щось пішло не так. Спробуйте ще раз"
  - [ ] Below button: TrustReminder — lock icon + "Безпечна оплата через Monobank. Дані картки не зберігаються."

- [ ] **Task 7: Auth Gate with Intent Preservation** (AC: #3)
  - [ ] Create `src/hooks/useCheckoutAuth.ts`
  - [ ] Check auth status before payment initiation
  - [ ] If not authenticated: open OAuth modal (Google sign-in)
  - [ ] Store checkout intent in sessionStorage before auth redirect:
    ```typescript
    interface CheckoutIntent {
      listingId: string;
      quantity: number;
      deliveryCity: string;
      deliveryCityRef: string;
      deliveryDepartment: string;
      deliveryDepartmentRef: string;
      paymentMethod: string;
    }
    ```
  - [ ] After auth callback: check sessionStorage for intent → restore form state → resume checkout
  - [ ] Clear intent from sessionStorage after successful use

- [ ] **Task 8: Multi-Item Checkout Page** (AC: #2, #4)
  - [ ] Create `src/app/(public)/checkout/page.tsx`
  - [ ] Fetch cart items (from Story 4.x cart implementation or direct multi-item input)
  - [ ] Group items by seller
  - [ ] For each seller group:
    - Seller name/avatar
    - List of items with ProductSummary
    - Delivery cost for that seller's items
    - Group subtotal
  - [ ] Grand total = sum of all group subtotals + all delivery costs
  - [ ] Single CityInput + NPCombobox (same delivery address for all)
  - [ ] Single PaymentRadio + PayButton with grand total
  - [ ] Responsive: single column mobile, two-column desktop (items left, summary right)

- [ ] **Task 9: Checkout Success Page** (AC: #10)
  - [ ] Create `src/app/(public)/checkout/success/page.tsx`
  - [ ] Read `orderId` from searchParams
  - [ ] Fetch order details via tRPC: `order.getById`
  - [ ] Display:
    - Green checkmark icon (animated)
    - "Замовлення оплачено!" heading (Playfair Display)
    - Order number: "Замовлення #{orderNumber}"
    - OrderTimeline component showing first step: "Очікує підтвердження продавця" with current timestamp
    - Estimated delivery: "Орієнтовна доставка: {date range}" (3-5 business days from now)
    - Product summary (compact)
    - CTA: "Мої замовлення" → link to `(buyer)/orders/`
    - Secondary: "На головну" → link to `/`
  - [ ] If no orderId or invalid: redirect to `/`
  - [ ] Confetti animation (optional, subtle)

- [ ] **Task 10: Checkout Failure Page** (AC: #11)
  - [ ] Create `src/app/(public)/checkout/failure/page.tsx`
  - [ ] Display: error icon, "Оплату не завершено" heading
  - [ ] Message: "Банк відхилив транзакцію. Спробуйте іншу картку або повторіть спробу."
  - [ ] CTA: "Спробувати ще раз" → back to checkout
  - [ ] Secondary: "На головну" → link to `/`

- [ ] **Task 11: Mobile Optimizations** (AC: #11)
  - [ ] Create `src/hooks/useVisualViewport.ts` — track keyboard visibility
  - [ ] Adjust bottom sheet position when keyboard opens (push content up)
  - [ ] Add safe area padding:
    ```css
    .checkout-sheet {
      padding-bottom: calc(1rem + env(safe-area-inset-bottom));
    }
    ```
  - [ ] Test: all touch targets >= 44x44px (buttons, radio items, combobox items)
  - [ ] Test: no content hidden behind mobile browser chrome

- [ ] **Task 12: Verification** (AC: all)
  - [ ] Single item checkout: open sheet → fill city → select department → pay → success page
  - [ ] Multi-item checkout: navigate to checkout page → grouped by seller → correct totals → pay
  - [ ] Auth gate: unauthenticated user → auth modal → checkout resumes
  - [ ] Stock depletion: shows error, blocks payment
  - [ ] Mobile: bottom sheet, touch targets, keyboard behavior
  - [ ] Verify `pnpm build` passes
  - [ ] Verify `pnpm lint` passes

## Dev Notes

### Vaul Drawer Setup

Install Vaul for mobile bottom sheet:

```bash
pnpm add vaul
```

```typescript
// src/components/checkout/CheckoutSheet.tsx
'use client';

import { Drawer } from 'vaul';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '~/components/ui/sheet';
import { useMediaQuery } from '~/hooks/useMediaQuery';

interface CheckoutSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing: ListingForCheckout;
  quantity: number;
}

export function CheckoutSheet({ open, onOpenChange, listing, quantity }: CheckoutSheetProps) {
  const isMobile = useMediaQuery('(max-width: 767px)');

  if (isMobile) {
    return (
      <Drawer.Root open={open} onOpenChange={onOpenChange}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 bg-black/40" />
          <Drawer.Content className="fixed bottom-0 left-0 right-0 rounded-t-2xl bg-white pb-safe">
            <div className="mx-auto mt-4 h-1.5 w-12 rounded-full bg-muted" />
            <CheckoutForm listing={listing} quantity={quantity} />
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Оформлення замовлення</SheetTitle>
        </SheetHeader>
        <CheckoutForm listing={listing} quantity={quantity} />
      </SheetContent>
    </Sheet>
  );
}
```

### useMediaQuery Hook

```typescript
// src/hooks/useMediaQuery.ts
"use client";

import { useEffect, useState } from "react";

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [query]);

  return matches;
}
```

### Intent Preservation Pattern

```typescript
// src/hooks/useCheckoutAuth.ts
"use client";

import { useSession, signIn } from "next-auth/react";

const CHECKOUT_INTENT_KEY = "checkout_intent";

export function useCheckoutAuth() {
  const { data: session, status } = useSession();

  const saveIntent = (intent: CheckoutIntent) => {
    sessionStorage.setItem(CHECKOUT_INTENT_KEY, JSON.stringify(intent));
  };

  const restoreIntent = (): CheckoutIntent | null => {
    const raw = sessionStorage.getItem(CHECKOUT_INTENT_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(CHECKOUT_INTENT_KEY);
    return JSON.parse(raw);
  };

  const requireAuth = async (intent: CheckoutIntent) => {
    if (status === "authenticated") return true;
    saveIntent(intent);
    await signIn("google"); // Redirect to OAuth
    return false; // Won't reach here due to redirect
  };

  return { session, status, requireAuth, restoreIntent };
}
```

### Checkout Form State

```typescript
// src/hooks/useCheckoutForm.ts
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const checkoutSchema = z.object({
  deliveryCity: z.string().min(1, "Оберіть місто"),
  deliveryCityRef: z.string().min(1),
  deliveryDepartment: z.string().min(1, "Оберіть відділення"),
  deliveryDepartmentRef: z.string().min(1),
  paymentMethod: z.enum(["apple_pay", "google_pay", "card"]),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;
```

### Multi-Item Checkout Layout

```
┌─────────────────────────────────────┐
│  Оформлення замовлення               │
├─────────────────────────────────────┤
│  ┌─ Продавець: @seller1 ──────────┐ │
│  │  [img] Product A  1×1250₴      │ │
│  │  [img] Product B  2×890₴       │ │
│  │  Доставка: 75₴                  │ │
│  │  Підсумок: 3030₴               │ │
│  └────────────────────────────────┘ │
│  ┌─ Продавець: @seller2 ──────────┐ │
│  │  [img] Product C  1×2100₴      │ │
│  │  Доставка: 75₴                  │ │
│  │  Підсумок: 2175₴               │ │
│  └────────────────────────────────┘ │
│                                     │
│  Місто доставки: [CityInput]       │
│  Відділення НП:  [NPCombobox]      │
│                                     │
│  ○ Apple Pay                        │
│  ○ Google Pay                       │
│  ● Оплатити карткою                 │
│                                     │
│  [  Оплатити 5 205,00 ₴  ]        │
│  🔒 Безпечна оплата через Monobank │
└─────────────────────────────────────┘
```

### visualViewport API Hook

```typescript
// src/hooks/useVisualViewport.ts
"use client";

import { useEffect, useState } from "react";

export function useVisualViewport() {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const onResize = () => {
      const keyboardH = window.innerHeight - viewport.height;
      setKeyboardHeight(Math.max(0, keyboardH));
    };

    viewport.addEventListener("resize", onResize);
    return () => viewport.removeEventListener("resize", onResize);
  }, []);

  return { keyboardHeight };
}
```

### Anti-Patterns to Avoid

1. **Never navigate away for single-item checkout** — Use bottom sheet / drawer. Full page navigation is only for multi-item.
2. **Never lose checkout intent on auth** — Always persist to sessionStorage before OAuth redirect.
3. **Never show stale prices** — Re-fetch listing price from server during checkout initiation.
4. **Never allow payment without delivery info** — PayButton must be disabled until city + department selected.
5. **Never hardcode delivery cost** — Calculate via Nova Poshta API based on actual city/department.
6. **Never skip stock re-validation** — Check stock availability server-side before creating payment.
7. **Never use px-based touch targets below 44px** — Accessibility requirement for mobile.

### Dependencies

- **New:** `vaul` (bottom sheet drawer)
- **Existing:** shadcn/ui (Sheet, RadioGroup, Command/Combobox), tRPC, zod, next-auth
- **Depends on:** Story 4.3 (payment integration), Story 3.x (Nova Poshta API), Story 1.2 (auth)

### File Structure

```
src/components/checkout/CheckoutSheet.tsx
src/components/checkout/CheckoutForm.tsx
src/components/checkout/ProductSummary.tsx
src/components/checkout/CityInput.tsx
src/components/checkout/NPCombobox.tsx
src/components/checkout/PaymentMethodSelector.tsx
src/components/checkout/PayButton.tsx
src/components/checkout/TrustReminder.tsx
src/components/order/OrderTimeline.tsx
src/app/(public)/checkout/page.tsx
src/app/(public)/checkout/success/page.tsx
src/app/(public)/checkout/failure/page.tsx
src/hooks/useCheckoutAuth.ts
src/hooks/useCheckoutForm.ts
src/hooks/useMediaQuery.ts
src/hooks/useVisualViewport.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
