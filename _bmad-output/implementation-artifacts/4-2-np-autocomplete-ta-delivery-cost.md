# Story 4.2: НП Autocomplete та Delivery Cost

Status: ready-for-dev

## Story

As a **покупець**,
I want to quickly find my Nova Poshta department and see delivery cost,
so that I can complete checkout without manual searching.

## Acceptance Criteria

1. **City Autocomplete** — Checkout city field triggers НП API search after 2+ characters with 300ms debounce. Returns matching cities displayed in a dropdown. Popular cities (Київ, Одеса, Харків, Дніпро, Львів, Запоріжжя, Вінниця, Полтава) are pre-cached in Redis with 24h TTL for instant results.

2. **Department Search** — After city selection, department list loads in a searchable combobox. User can filter by department number or street address. Placeholder text: "Пошук за номером або адресою".

3. **Delivery Cost Calculation** — After city and department selection, delivery cost is calculated via НП API using default weight 0.5kg. Result displayed as: "Доставка Нова Пошта: ~XX ₴". Cost stored in kopiykas.

4. **НП API Fallback** — When НП API is unavailable (timeout, error), the city and department fields fall back to manual text inputs. Warning displayed: "Автопідбір тимчасово недоступний". Users can type city name and department number manually.

5. **Previous Address Pre-fill** — If the buyer has a previous order, city and department are pre-filled from their last order's delivery data. User can change the pre-filled values.

6. **НП API Client** — `src/server/lib/novaposhta.ts` implements the НП API client with methods for city search, department list, and cost calculation. Uses `NP_API_KEY` from env.

7. **tRPC Delivery Router** — tRPC router `delivery` exposes three procedures: `delivery.searchCities`, `delivery.getDepartments`, `delivery.calculateCost`. All are `protectedProcedure` (require auth).

8. **Department List Performance** — For cities with 100+ departments, the combobox supports virtual scrolling or paginated results. The full list is fetched once per city and cached client-side.

## Tasks / Subtasks

- [ ] **Task 1: НП API Client** (AC: #6)
  - [ ] Create `src/server/lib/novaposhta.ts`
  - [ ] Add `NP_API_KEY` to env validation in `src/env.ts` (optional for local dev)
  - [ ] Implement `searchCities(query: string)` → НП API `Address/searchSettlements`
  - [ ] Implement `getDepartments(cityRef: string)` → НП API `Address/getWarehouses`
  - [ ] Implement `calculateCost(citySender: string, cityRecipient: string, weight: number)` → НП API `InternetDocument/getDocumentPrice`
  - [ ] Add request timeout (5s) and retry logic (1 retry with 2s delay)
  - [ ] Parse НП API response format: `{ success: boolean, data: [...], errors: [...] }`
  - [ ] Log errors via pino, capture to Sentry on repeated failures
  - [ ] Add TypeScript types for НП API request/response payloads

- [ ] **Task 2: Redis Caching for Popular Cities** (AC: #1)
  - [ ] Create helper in `src/server/lib/novaposhta.ts` or separate cache module
  - [ ] On first request, cache popular cities result in Redis: key `np:popular_cities`, TTL 24h
  - [ ] Cache city search results: key `np:cities:{query}`, TTL 24h
  - [ ] Cache department lists per city: key `np:departments:{cityRef}`, TTL 24h
  - [ ] Pre-warm cache for popular cities on app startup or via seed script
  - [ ] Use ioredis client from `src/server/lib/redis.ts`

- [ ] **Task 3: tRPC Delivery Router** (AC: #7)
  - [ ] Create `src/server/api/routers/delivery.ts`
  - [ ] Register in root router `src/server/api/root.ts`
  - [ ] `delivery.searchCities`: protectedProcedure, input `z.object({ query: z.string().min(2) })`
    - [ ] Check Redis cache first, fallback to НП API
    - [ ] Return: `{ ref: string, name: string, region: string }[]`
  - [ ] `delivery.getDepartments`: protectedProcedure, input `z.object({ cityRef: z.string() })`
    - [ ] Check Redis cache first, fallback to НП API
    - [ ] Return: `{ ref: string, number: string, address: string, phone: string }[]`
  - [ ] `delivery.calculateCost`: protectedProcedure, input `z.object({ citySender: z.string(), cityRecipient: z.string(), weight: z.number().default(0.5) })`
    - [ ] Return: `{ cost: number, estimatedDays: string }` (cost in kopiykas)
  - [ ] All procedures: try/catch НП API errors, return fallback indicator on failure

- [ ] **Task 4: City Autocomplete Component** (AC: #1, #4)
  - [ ] Create `src/components/checkout/CityAutocomplete.tsx`
  - [ ] Use shadcn Combobox (or Command + Popover pattern)
  - [ ] Debounce input: 300ms using custom `useDebounce` hook
  - [ ] Minimum 2 characters before triggering search
  - [ ] Show popular cities immediately on focus (from cache, instant)
  - [ ] Display city name + region in dropdown
  - [ ] On select: store `cityRef` + `cityName`, trigger department fetch
  - [ ] Loading state: skeleton items or spinner in dropdown
  - [ ] Fallback mode (AC #4): when tRPC returns API error → switch to plain text input with warning
  - [ ] Label: "Місто" (always visible, not floating)
  - [ ] Validation: required field, Zod: `z.string().min(1, 'Оберіть місто')`

- [ ] **Task 5: Department Combobox Component** (AC: #2, #8)
  - [ ] Create `src/components/checkout/DepartmentCombobox.tsx`
  - [ ] Depends on selected city (disabled until city selected)
  - [ ] Fetch departments via `delivery.getDepartments` on city change
  - [ ] Searchable: filter by department number OR street address
  - [ ] Placeholder: "Пошук за номером або адресою"
  - [ ] Display: "Відділення №{number}, {address}"
  - [ ] For large lists (100+): client-side filtering (all data fetched at once, cached)
  - [ ] On select: store `departmentRef` + `departmentNumber` + `departmentAddress`
  - [ ] Fallback mode: plain text input "Номер відділення" with warning
  - [ ] Label: "Відділення Нової Пошти"
  - [ ] Validation: required, Zod: `z.string().min(1, 'Оберіть відділення')`

- [ ] **Task 6: DeliveryCost Component** (AC: #3)
  - [ ] Create `src/components/checkout/DeliveryCost.tsx`
  - [ ] Triggers `delivery.calculateCost` when both city and department are selected
  - [ ] Display: "Доставка Нова Пошта: ~{cost} ₴" (cost formatted from kopiykas)
  - [ ] Show estimated delivery time if available: "(1-3 дні)"
  - [ ] Loading state: "Розрахунок вартості доставки..."
  - [ ] Error state: "Не вдалось розрахувати вартість" (delivery still possible)
  - [ ] Default sender city: configurable constant (or from seller's city in order context)
  - [ ] Default weight: 0.5kg (constant `DEFAULT_PERFUME_WEIGHT_KG = 0.5`)

- [ ] **Task 7: Fallback UI for НП API Unavailable** (AC: #4)
  - [ ] Detect НП API failure from tRPC error response
  - [ ] Switch city field to plain `<Input>` with label "Місто"
  - [ ] Switch department field to plain `<Input>` with label "Номер відділення Нової Пошти"
  - [ ] Show warning banner: "⚠️ Автопідбір тимчасово недоступний. Введіть дані вручну."
  - [ ] Warning styled: amber bg (#FEF3C7), amber text, 12px
  - [ ] Manual input still validated: city not empty, department not empty
  - [ ] Delivery cost not calculated in fallback mode (show "Вартість доставки буде уточнена")

- [ ] **Task 8: Previous Address Pre-fill** (AC: #5)
  - [ ] Create tRPC query `delivery.getLastDeliveryAddress` (protectedProcedure)
  - [ ] Query: `SELECT delivery_city, delivery_department FROM orders WHERE buyer_id = ? ORDER BY created_at DESC LIMIT 1`
  - [ ] If previous address exists → pre-fill city + department in checkout form
  - [ ] Show pre-filled values with "Остання адреса доставки" label
  - [ ] User can clear and change pre-filled values
  - [ ] If no previous orders → empty fields, no pre-fill

- [ ] **Task 9: useDebounce Hook** (AC: #1)
  - [ ] Create `src/hooks/useDebounce.ts` if not already present
  - [ ] Implement `useDebounce<T>(value: T, delay: number): T`
  - [ ] Used by CityAutocomplete for 300ms debounce

- [ ] **Task 10: Integration & Error Handling** (AC: all)
  - [ ] Integrate CityAutocomplete + DepartmentCombobox + DeliveryCost into checkout form
  - [ ] Verify flow: type city → select → departments load → select → cost calculates
  - [ ] Verify fallback: disable НП API → manual input mode activates
  - [ ] Verify pre-fill: user with previous order sees pre-filled address
  - [ ] Verify caching: second city search returns cached results (faster)
  - [ ] Test on 375px mobile viewport
  - [ ] Keyboard navigation through autocomplete results
  - [ ] Test with Ukrainian city names (cyrillic input)

## Dev Notes

### НП API Client

```typescript
// src/server/lib/novaposhta.ts
import { env } from "@/env";
import pino from "pino";

const logger = pino({ name: "novaposhta" });

const NP_API_URL = "https://api.novaposhta.ua/v2.0/json/";

type NPApiResponse<T> = {
  success: boolean;
  data: T[];
  errors: string[];
  warnings: string[];
};

async function npApiCall<T>(
  modelName: string,
  calledMethod: string,
  methodProperties: Record<string, unknown>
): Promise<T[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

  try {
    const response = await fetch(NP_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        apiKey: env.NP_API_KEY,
        modelName,
        calledMethod,
        methodProperties,
      }),
      signal: controller.signal,
    });

    const result = (await response.json()) as NPApiResponse<T>;

    if (!result.success) {
      logger.error({ errors: result.errors }, "НП API error");
      throw new Error(`НП API: ${result.errors.join(", ")}`);
    }

    return result.data;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      logger.error("НП API timeout");
      throw new Error("НП API timeout");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

// City types from НП API
type NPCity = {
  Ref: string;
  Description: string; // City name
  AreaDescription: string; // Region
};

export async function searchCities(query: string): Promise<NPCity[]> {
  return npApiCall<NPCity>("Address", "searchSettlements", {
    CityName: query,
    Limit: 20,
  });
}

// Department types
type NPDepartment = {
  Ref: string;
  Description: string;
  Number: string;
  ShortAddress: string;
  Phone: string;
  CityRef: string;
};

export async function getDepartments(cityRef: string): Promise<NPDepartment[]> {
  return npApiCall<NPDepartment>("Address", "getWarehouses", {
    CityRef: cityRef,
    Limit: 500,
  });
}

// Cost calculation
type NPDeliveryCost = {
  Cost: number;
  AssessedCost: number;
  CostRedelivery: number;
};

export async function calculateDeliveryCost(
  citySender: string,
  cityRecipient: string,
  weight: number = 0.5
): Promise<{ cost: number; estimatedDays: string }> {
  const result = await npApiCall<NPDeliveryCost>(
    "InternetDocument",
    "getDocumentPrice",
    {
      CitySender: citySender,
      CityRecipient: cityRecipient,
      Weight: String(weight),
      ServiceType: "WarehouseWarehouse",
      CargoType: "Parcel",
      SeatsAmount: "1",
    }
  );

  const data = result[0];
  if (!data) throw new Error("НП API: no cost data returned");

  return {
    cost: Math.round(data.Cost * 100), // UAH → kopiykas
    estimatedDays: "1-3 дні",
  };
}
```

### Redis Caching Layer

```typescript
// Inside novaposhta.ts or separate cache module
import { redis } from "@/server/lib/redis";

const CACHE_TTL = 60 * 60 * 24; // 24 hours

export async function searchCitiesCached(query: string): Promise<NPCity[]> {
  const cacheKey = `np:cities:${query.toLowerCase()}`;
  const cached = await redis.get(cacheKey);

  if (cached) {
    return JSON.parse(cached) as NPCity[];
  }

  const result = await searchCities(query);
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
  return result;
}

export async function getDepartmentsCached(
  cityRef: string
): Promise<NPDepartment[]> {
  const cacheKey = `np:departments:${cityRef}`;
  const cached = await redis.get(cacheKey);

  if (cached) {
    return JSON.parse(cached) as NPDepartment[];
  }

  const result = await getDepartments(cityRef);
  await redis.setex(cacheKey, CACHE_TTL, JSON.stringify(result));
  return result;
}

// Pre-warm popular cities cache
const POPULAR_CITIES = [
  "Київ",
  "Одеса",
  "Харків",
  "Дніпро",
  "Львів",
  "Запоріжжя",
  "Вінниця",
  "Полтава",
];

export async function warmPopularCitiesCache(): Promise<void> {
  for (const city of POPULAR_CITIES) {
    try {
      await searchCitiesCached(city);
    } catch (error) {
      logger.warn({ city, error }, "Failed to warm cache for city");
    }
  }
}
```

### tRPC Delivery Router

```typescript
// src/server/api/routers/delivery.ts
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import {
  searchCitiesCached,
  getDepartmentsCached,
  calculateDeliveryCost,
} from "@/server/lib/novaposhta";
import { TRPCError } from "@trpc/server";

export const deliveryRouter = createTRPCRouter({
  searchCities: protectedProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ input }) => {
      try {
        const cities = await searchCitiesCached(input.query);
        return cities.map((c) => ({
          ref: c.Ref,
          name: c.Description,
          region: c.AreaDescription,
        }));
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "НП API недоступний",
        });
      }
    }),

  getDepartments: protectedProcedure
    .input(z.object({ cityRef: z.string() }))
    .query(async ({ input }) => {
      try {
        const departments = await getDepartmentsCached(input.cityRef);
        return departments.map((d) => ({
          ref: d.Ref,
          number: d.Number,
          address: d.ShortAddress,
          phone: d.Phone,
        }));
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "НП API недоступний",
        });
      }
    }),

  calculateCost: protectedProcedure
    .input(
      z.object({
        citySender: z.string(),
        cityRecipient: z.string(),
        weight: z.number().positive().default(0.5),
      })
    )
    .query(async ({ input }) => {
      try {
        return await calculateDeliveryCost(
          input.citySender,
          input.cityRecipient,
          input.weight
        );
      } catch {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Не вдалось розрахувати вартість доставки",
        });
      }
    }),

  getLastDeliveryAddress: protectedProcedure.query(async ({ ctx }) => {
    const lastOrder = await ctx.db.query.orders.findFirst({
      where: eq(orders.buyerId, ctx.session.user.id),
      orderBy: [desc(orders.createdAt)],
      columns: {
        deliveryCity: true,
        deliveryCityRef: true,
        deliveryDepartment: true,
        deliveryDepartmentRef: true,
      },
    });

    return lastOrder ?? null;
  }),
});
```

### useDebounce Hook

```typescript
// src/hooks/useDebounce.ts
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

### Component File Structure

```
src/server/lib/
└── novaposhta.ts              # НП API client + Redis caching

src/server/api/routers/
└── delivery.ts                # tRPC delivery router

src/components/checkout/
├── CityAutocomplete.tsx       # City search combobox
├── DepartmentCombobox.tsx     # Department searchable select
├── DeliveryCost.tsx           # Delivery cost display
└── NPFallbackWarning.tsx      # Manual input warning banner

src/hooks/
├── useDebounce.ts             # Debounce hook (300ms)
└── useCart.ts                 # (from Story 4.1)
```

### НП API Reference

| Method         | НП Model         | НП CalledMethod   | Purpose                  |
| -------------- | ---------------- | ----------------- | ------------------------ |
| searchCities   | Address          | searchSettlements | City autocomplete        |
| getDepartments | Address          | getWarehouses     | Department list for city |
| calculateCost  | InternetDocument | getDocumentPrice  | Delivery cost            |

НП API docs: https://developers.novaposhta.ua/

### Constants

```typescript
// src/lib/constants.ts
export const DEFAULT_PERFUME_WEIGHT_KG = 0.5;
export const NP_DEBOUNCE_MS = 300;
export const NP_MIN_SEARCH_LENGTH = 2;
export const NP_CACHE_TTL_SECONDS = 60 * 60 * 24; // 24h
export const NP_API_TIMEOUT_MS = 5000;
export const NP_MAX_DEPARTMENTS = 500;
```

### Fallback Mode Flow

```
1. User types city → CityAutocomplete calls delivery.searchCities
2. tRPC returns TRPCError code='INTERNAL_SERVER_ERROR'
3. Component catches error → sets fallbackMode = true
4. UI switches:
   - City: Combobox → plain Input, label "Місто"
   - Department: Combobox → plain Input, label "Номер відділення НП"
   - Warning banner: "⚠️ Автопідбір тимчасово недоступний"
   - DeliveryCost: "Вартість доставки буде уточнена"
5. Manual values stored as strings, validated server-side at order creation
```

### Anti-Patterns to Avoid

- Do NOT call НП API on every keystroke — 300ms debounce mandatory
- Do NOT cache departments indefinitely — 24h TTL (departments change)
- Do NOT store delivery cost as float — kopiykas (integer)
- Do NOT make delivery router public — protectedProcedure only (prevent abuse)
- Do NOT block checkout if НП API is down — always provide manual fallback
- Do NOT make separate API calls per department search keystroke — fetch all departments once per city, filter client-side
- Do NOT hardcode НП API key — use env variable `NP_API_KEY`
- Do NOT skip pre-fill — check for last order address on checkout load
- Do NOT use generic error messages — specific: "НП API недоступний" vs generic "Помилка"
- Do NOT store raw НП API responses in Redis — map to clean types first

### Dependencies

- **Requires:** Story 1.1 (Redis, ioredis, env validation), Story 1.2 (auth — protectedProcedure), Story 4.1 (cart state for checkout context)
- **New env var:** `NP_API_KEY` (optional for local dev, see `.env.example`)
- **Provides:** Delivery components for Story 4.4 (checkout flow), delivery cost for cart/checkout
- **shadcn/ui components used:** Command (combobox), Input, Badge, Skeleton

### References

- [Source: architecture.md#Integration Points] — НП API client in `src/server/lib/novaposhta.ts`
- [Source: architecture.md#Caching] — Redis for НП directory 24h TTL
- [Source: architecture.md#Implementation Patterns] — money as kopiykas, error handling
- [Source: ux-design-specification.md#Flow 1: Buyer Purchase] — НП autocomplete in checkout
- [Source: ux-design-specification.md#Form Patterns] — debounce 300ms, min 2 chars, always-visible labels
- [Source: epics.md#Story 4.2] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
