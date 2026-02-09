# Story 5.3: ТТН Generation та Shipment

Status: ready-for-dev

## Story

As a **seller**,
I want to generate a Nova Poshta ТТН (tracking number) directly from the order detail page with pre-filled shipment data, and mark the order as shipped,
so that I can fulfill orders quickly without manually entering data into the Nova Poshta system.

## Acceptance Criteria

1. **TTNGenerator Component** — On the seller order detail page, when order status is `confirmed`, a TTNGenerator component appears. Pre-filled fields: sender (seller's НП data from profile), recipient (buyer's city + department from order), weight (default 0.5 kg, editable), declared value (order amount in UAH).

2. **Sender Data** — Seller's Nova Poshta sender info (city, department, contact name, phone) is read from the seller's profile. If not configured, show prompt: "Налаштуйте дані відправника в профілі" with link to seller settings.

3. **Recipient Data** — Automatically populated from order: buyer's delivery city, delivery department. Read-only (not editable by seller). Displayed as: city name + "Відділення №{number}".

4. **Editable Shipment Fields** — Weight: number input, default 0.5 kg, min 0.1, max 30, step 0.1. Declared value: pre-filled with order total in UAH (auto-calculated from kopiykas), editable.

5. **Create ТТН Action** — "Створити ТТН" button calls Nova Poshta API `InternetDocument/save` to create a shipment. On success: ТТН number saved to `orders.ttn`, order status updated to `shipped`, `order_events` record created with ТТН data, `order.shipped` event emitted, `check-ship-sla` BullMQ job cancelled.

6. **НП API Unavailable Fallback** — If Nova Poshta API is unavailable or returns an error, show fallback: manual ТТН input field. Validation: exactly 14 digits. "Ввести ТТН вручну" option always visible as alternative.

7. **Post-TTN UI** — After ТТН is generated/entered: display ТТН number (copyable), tracking status placeholder ("Очікує відправки"), print shipping label link (Nova Poshta printable document URL).

8. **Shipping Label** — After ТТН creation, show "Друкувати накладну" link that opens the Nova Poshta printable document in a new tab (URL format: `https://my.novaposhta.ua/orders/printDocument/orders[]/{documentRef}/type/pdf`).

## Tasks / Subtasks

- [ ] **Task 1: Nova Poshta Shipment API Integration** (AC: #5, #6)
  - [ ] Add to `src/server/lib/novaPoshta.ts`:
    ```typescript
    export async function createShipment(params: {
      senderCityRef: string;
      senderDepartmentRef: string;
      senderName: string;
      senderPhone: string;
      recipientCityRef: string;
      recipientDepartmentRef: string;
      recipientName: string;
      recipientPhone: string;
      weight: number;
      declaredValue: number; // UAH (not kopiykas)
      description: string;
    }): Promise<{
      success: boolean;
      ttn: string;
      documentRef: string;
      printUrl: string;
    }> {
      const response = await fetch("https://api.novaposhta.ua/v2.0/json/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: env.NP_API_KEY,
          modelName: "InternetDocument",
          calledMethod: "save",
          methodProperties: {
            PayerType: "Sender",
            PaymentMethod: "Cash",
            DateTime: format(new Date(), "dd.MM.yyyy"),
            CargoType: "Parcel",
            Weight: params.weight.toString(),
            ServiceType: "WarehouseWarehouse",
            SeatsAmount: "1",
            Description: params.description,
            Cost: params.declaredValue.toString(),
            CitySender: params.senderCityRef,
            Sender: "...", // Sender counterparty ref
            SenderAddress: params.senderDepartmentRef,
            ContactSender: "...", // Contact person ref
            SendersPhone: params.senderPhone,
            CityRecipient: params.recipientCityRef,
            Recipient: "...", // Recipient counterparty ref
            RecipientAddress: params.recipientDepartmentRef,
            ContactRecipient: "...", // Contact person ref
            RecipientsPhone: params.recipientPhone,
          },
        }),
      });
      // Parse response, return TTN + documentRef
    }
    ```
  - [ ] Handle НП API errors: timeout, validation errors, service unavailable
  - [ ] Add Zod schemas for request/response validation
  - [ ] Return print URL: `https://my.novaposhta.ua/orders/printDocument/orders[]/${documentRef}/type/pdf`

- [ ] **Task 2: TTNGenerator Component** (AC: #1, #2, #3, #4)
  - [ ] Create `src/components/seller/TTNGenerator.tsx`
  - [ ] Props: `{ order: SellerOrderDetail, sellerProfile: SellerProfile }`
  - [ ] Sender section (read-only, from seller profile):
    - "Відправник: {sellerName}"
    - "Місто: {sellerCity}"
    - "Відділення: {sellerDepartment}"
    - If seller НП data missing: show alert "Налаштуйте дані відправника" + link to `/seller/settings`
  - [ ] Recipient section (read-only, from order):
    - "Отримувач: {buyerName}"
    - "Місто: {order.deliveryCity}"
    - "Відділення: {order.deliveryDepartment}"
  - [ ] Editable fields:
    - Weight: `<Input type="number" defaultValue={0.5} min={0.1} max={30} step={0.1} />` with label "Вага (кг)"
    - Declared value: `<Input type="number" defaultValue={order.totalAmount / 100} />` with label "Оголошена вартість (₴)"
  - [ ] "Створити ТТН" primary button
  - [ ] "Ввести ТТН вручну" secondary link/button (always visible)

- [ ] **Task 3: Manual TTN Input** (AC: #6)
  - [ ] Create `src/components/seller/ManualTTNInput.tsx`
  - [ ] Input field for ТТН number
  - [ ] Validation: exactly 14 digits, regex `/^\d{14}$/`
  - [ ] Zod schema: `z.string().regex(/^\d{14}$/, 'ТТН має містити 14 цифр')`
  - [ ] "Зберегти ТТН" button
  - [ ] Error display: "ТТН має містити 14 цифр"
  - [ ] Used as fallback when НП API fails, or by seller choice

- [ ] **Task 4: TTN Post-Creation View** (AC: #7, #8)
  - [ ] Create `src/components/seller/TTNInfo.tsx`
  - [ ] Props: `{ ttn: string, documentRef?: string }`
  - [ ] Display:
    - "ТТН: {ttn}" with copy button (copies to clipboard)
    - Tracking status: "Очікує відправки" badge
    - "Друкувати накладну" link → opens НП print URL in new tab
  - [ ] Copy button feedback: "Скопійовано!" toast
  - [ ] Print link only shown if `documentRef` available (not for manual TTN)

- [ ] **Task 5: Ship Order tRPC Procedure** (AC: #5, #6)
  - [ ] Add to `src/server/api/routers/sellerOrder.ts`:

    ```typescript
    ship: protectedProcedure
      .input(
        z.object({
          orderId: z.string().uuid(),
          ttn: z.string().regex(/^\d{14}$/),
          documentRef: z.string().optional(),
          weight: z.number().min(0.1).max(30),
          declaredValue: z.number().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await ctx.db.transaction(async (tx) => {
          // 1. Verify order belongs to seller, status = confirmed
          const order = await tx.query.orders.findFirst({
            where: and(
              eq(orders.id, input.orderId),
              eq(orders.sellerId, ctx.session.user.id),
              eq(orders.status, "confirmed")
            ),
          });
          if (!order) throw new TRPCError({ code: "NOT_FOUND" });

          // 2. Update order: ttn, status = shipped, document_ref
          await tx
            .update(orders)
            .set({
              ttn: input.ttn,
              status: "shipped",
              documentRef: input.documentRef,
              updatedAt: new Date(),
            })
            .where(eq(orders.id, input.orderId));

          // 3. Create order_events
          await tx.insert(orderEvents).values({
            orderId: input.orderId,
            type: "order_shipped",
            data: {
              ttn: input.ttn,
              weight: input.weight,
              declaredValue: input.declaredValue,
              documentRef: input.documentRef,
            },
          });

          // 4. Cancel check-ship-sla job
          await ordersQueue.remove(`ship-sla-${input.orderId}`);

          // 5. Emit event
          eventBus.emit("order.shipped", {
            orderId: input.orderId,
            ttn: input.ttn,
          });

          // 6. Start tracking poll for this order
          await deliveryQueue.add(
            "poll-np-tracking",
            { orderId: input.orderId, ttn: input.ttn },
            { jobId: `track-${input.orderId}` }
          );
        });
      });
    ```

  - [ ] Add `createTTN` mutation for API-generated TTN:
    ```typescript
    createTTN: protectedProcedure
      .input(
        z.object({
          orderId: z.string().uuid(),
          weight: z.number().min(0.1).max(30).default(0.5),
          declaredValue: z.number().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Fetch order + seller profile
        // 2. Verify order belongs to seller, status = confirmed
        // 3. Call Nova Poshta createShipment API
        // 4. If success: call ship mutation internally
        // 5. If failure: return error for fallback to manual input
        // Return { ttn, documentRef, printUrl }
      });
    ```

- [ ] **Task 6: Database Additions** (AC: #5)
  - [ ] Add `document_ref` text column to `orders` table (migration)
  - [ ] Verify `ttn` column exists (added in Story 5.1)
  - [ ] Add seller НП profile fields if not present:
    ```typescript
    // In seller profile / users table
    npSenderCityRef: text('np_sender_city_ref'),
    npSenderDepartmentRef: text('np_sender_department_ref'),
    npSenderCity: text('np_sender_city'),
    npSenderDepartment: text('np_sender_department'),
    npSenderPhone: text('np_sender_phone'),
    npContactPersonRef: text('np_contact_person_ref'),
    ```
  - [ ] Run migration

- [ ] **Task 7: Integration with Order Detail Page** (AC: #1, #7)
  - [ ] Update `src/app/(seller)/orders/[orderId]/page.tsx`:
    - If `status === 'confirmed'` → show TTNGenerator
    - If `status === 'shipped'` or later AND `ttn` exists → show TTNInfo
    - Pass seller profile data to TTNGenerator
  - [ ] After successful TTN creation: re-fetch order data, switch to TTNInfo view
  - [ ] Optimistic update: immediately show TTNInfo after successful mutation

- [ ] **Task 8: Verification** (AC: all)
  - [ ] Confirmed order: TTNGenerator appears with pre-filled data
  - [ ] Missing seller НП data: shows setup prompt
  - [ ] Create ТТН via API: TTN saved, status shipped, event created
  - [ ] НП API error: fallback to manual input
  - [ ] Manual TTN: validates 14 digits, saves correctly
  - [ ] Post-TTN: shows TTN (copyable) + print link
  - [ ] Ship SLA job cancelled after shipment
  - [ ] Tracking poll job started
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Nova Poshta InternetDocument API

**Endpoint:** `https://api.novaposhta.ua/v2.0/json/`

**Create Shipment (InternetDocument/save):**

```typescript
{
  apiKey: env.NP_API_KEY,
  modelName: 'InternetDocument',
  calledMethod: 'save',
  methodProperties: {
    PayerType: 'Sender',
    PaymentMethod: 'Cash',
    DateTime: '09.02.2026',
    CargoType: 'Parcel',
    Weight: '0.5',
    ServiceType: 'WarehouseWarehouse',
    SeatsAmount: '1',
    Description: 'Парфумерія',
    Cost: '1250', // UAH, not kopiykas
    CitySender: 'city-ref-uuid',
    Sender: 'sender-counterparty-ref',
    SenderAddress: 'sender-department-ref',
    ContactSender: 'contact-person-ref',
    SendersPhone: '380501234567',
    CityRecipient: 'city-ref-uuid',
    Recipient: 'recipient-counterparty-ref',
    RecipientAddress: 'recipient-department-ref',
    ContactRecipient: 'contact-person-ref',
    RecipientsPhone: '380501234567',
  }
}
```

**Response (success):**

```json
{
  "success": true,
  "data": [
    {
      "Ref": "document-ref-uuid",
      "CostOnSite": 45,
      "EstimatedDeliveryDate": "11.02.2026",
      "IntDocNumber": "20450000012345",
      "TypeDocument": "InternetDocument"
    }
  ]
}
```

### Counterparty Management

Nova Poshta requires counterparty refs for sender/recipient. Seller must set up their counterparty once:

```typescript
// First-time setup (in seller settings, different story)
// 1. Create counterparty: Counterparty/save
// 2. Get contact person: ContactPerson/save
// 3. Store refs in seller profile

// For recipient (buyer): use generic counterparty
// Nova Poshta allows "ThirdPerson" or creating on-the-fly
```

For MVP, the simplest approach is:

1. Seller configures their sender counterparty refs once in settings
2. Recipient counterparty is created on-the-fly per shipment

### TTNGenerator Form Layout

```
┌─────────────────────────────────────┐
│  Створення ТТН                       │
├─────────────────────────────────────┤
│  Відправник                          │
│  Ім'я: Іван Петренко                │
│  Місто: Київ                         │
│  Відділення: №15, вул. Хрещатик     │
│                                      │
│  Отримувач                           │
│  Ім'я: Марія Коваленко              │
│  Місто: Львів                        │
│  Відділення: №3, вул. Шевченка      │
│                                      │
│  Вага (кг):     [ 0.5        ]      │
│  Оголошена      [ 1250       ]      │
│  вартість (₴):                       │
│                                      │
│  [ Створити ТТН ]                    │
│  Або: Ввести ТТН вручну             │
└─────────────────────────────────────┘
```

### Copy to Clipboard

```typescript
// src/lib/clipboard.ts
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers / insecure contexts
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand("copy");
    document.body.removeChild(textarea);
    return success;
  }
}
```

### Anti-Patterns to Avoid

1. **Never send kopiykas to Nova Poshta** — НП API expects UAH (e.g., 1250 not 125000). Always divide by 100.
2. **Never allow TTN creation for non-confirmed orders** — Validate status server-side.
3. **Never skip validation on manual TTN** — Must be exactly 14 digits, both client and server.
4. **Never store НП API key client-side** — All НП API calls go through tRPC server procedures.
5. **Never auto-create TTN without seller review** — Always show pre-filled form for seller to verify/edit weight.
6. **Never forget to cancel the ship-SLA job** — If TTN is created, the 48h shipping SLA job must be cancelled.

### Dependencies

- **New:** none
- **Existing:** Nova Poshta API client, tRPC, Drizzle, BullMQ, shadcn/ui (Input, Button, Card, Alert)
- **Depends on:** Story 4.3 (orders schema), Story 5.2 (seller order detail page, confirm flow), Story 3.x (Nova Poshta API base client)

### Database Changes

```typescript
// Add to orders table
documentRef: text('document_ref'), // Nova Poshta document reference for printing

// Seller profile additions (may be in users or seller_profiles table)
npSenderCityRef: text('np_sender_city_ref'),
npSenderDepartmentRef: text('np_sender_department_ref'),
npSenderCity: text('np_sender_city'),
npSenderDepartment: text('np_sender_department'),
npSenderPhone: text('np_sender_phone'),
npContactPersonRef: text('np_contact_person_ref'),
npSenderCounterpartyRef: text('np_sender_counterparty_ref'),
```

### File Structure

```
src/components/seller/TTNGenerator.tsx
src/components/seller/ManualTTNInput.tsx
src/components/seller/TTNInfo.tsx
src/server/lib/novaPoshta.ts          — createShipment addition
src/server/api/routers/sellerOrder.ts  — ship + createTTN mutations
src/lib/clipboard.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
