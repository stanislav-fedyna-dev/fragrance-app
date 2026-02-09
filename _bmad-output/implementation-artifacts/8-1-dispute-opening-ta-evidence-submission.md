# Story 8.1: Dispute Opening та Evidence Submission

Status: ready-for-dev

## Story

As a **buyer**,
I want to open a dispute on a delivered order by selecting a reason, describing the issue, and uploading photographic evidence,
so that I can initiate a resolution process when the received product does not match expectations.

## Acceptance Criteria

1. **Disputes Schema** — Drizzle schema `src/server/db/schema/disputes.ts` defines `disputes` table with columns: `id` (UUID PK), `order_id` (FK orders), `buyer_id` (FK users), `seller_id` (FK users), `type` (enum: counterfeit, damaged, wrong_item, not_as_described), `status` (enum: open, seller_response, escalated, resolved, closed), `buyer_description` (text, NOT NULL), `buyer_evidence` (JSONB array of R2 URLs), `seller_response` (text, nullable), `seller_evidence` (JSONB, nullable), `resolution` (text, nullable), `resolution_type` (enum: refund_full, refund_partial, closed_buyer, closed_seller, nullable), `refund_amount` (integer, nullable, kopiykas), `resolved_by` (FK users, nullable), `created_at` (timestamp, default now), `updated_at` (timestamp, default now), `sla_deadline` (timestamp, NOT NULL).

2. **Open Dispute Button** — On the buyer order detail page `(buyer)/orders/[orderId]/`, when order status is `delivered` or `completed`, a "Відкрити спір" button is visible. Clicking navigates to `(buyer)/orders/[orderId]/dispute/new`.

3. **Dispute Eligibility Window** — The "Відкрити спір" button is disabled with a tooltip "Термін для відкриття спору минув" if more than 14 calendar days have passed since the order's `delivered_at` timestamp.

4. **DisputeForm Component** — Route `(buyer)/orders/[orderId]/dispute/new` renders a DisputeForm with: dispute type selector (radio group with Ukrainian labels), description textarea (min 20 characters, max 2000), photo upload zone (drag-and-drop or click, up to 5 images, max 5MB each, jpeg/png only). Submit button "Відкрити спір" disabled until type selected + description valid + at least 1 photo.

5. **Photo Upload via Presigned URLs** — On form submit, photos are uploaded to Cloudflare R2 at path `disputes/{disputeId}/{filename}` using presigned PUT URLs generated server-side. Upload happens client-side directly to R2 before the dispute record is created. Evidence URLs are stored as JSONB array in `buyer_evidence`.

6. **Dispute Creation** — On successful submit: disputes record created with status `open`, `sla_deadline` set to `now() + 48 hours`, order status updated to `dispute`. Event `dispute.opened` emitted, triggering Telegram notification to seller: "🔔 Відкрито спір по замовленню #{orderNumber}".

7. **SLA Countdown Display** — On the dispute detail page `(buyer)/orders/[orderId]/dispute/`, a countdown timer shows "Продавець має відповісти протягом {hours}:{minutes}". Color: green if > 24h remaining, yellow if 12–24h, red if < 12h.

8. **Validation** — Server-side: order must belong to buyer, order status must be delivered/completed, delivery date within 14 days, no existing open dispute for this order. Client-side: type required, description min 20 chars, at least 1 photo, each photo ≤ 5MB and jpeg/png.

9. **Dispute Type Labels** — Ukrainian labels for dispute types: counterfeit → "Підробка", damaged → "Пошкоджений товар", wrong_item → "Неправильний товар", not_as_described → "Не відповідає опису".

10. **Loading & Error States** — Upload progress bar per photo. On upload failure: toast "Помилка завантаження фото, спробуйте ще раз". On dispute creation failure: toast with error message. Successful creation redirects to dispute detail with toast "Спір успішно створено".

## Tasks / Subtasks

- [ ] **Task 1: Disputes Drizzle Schema** (AC: #1)
  - [ ] Create `src/server/db/schema/disputes.ts`
  - [ ] Define `disputeTypeEnum` pgEnum: `['counterfeit', 'damaged', 'wrong_item', 'not_as_described']`
  - [ ] Define `disputeStatusEnum` pgEnum: `['open', 'seller_response', 'escalated', 'resolved', 'closed']`
  - [ ] Define `disputeResolutionTypeEnum` pgEnum: `['refund_full', 'refund_partial', 'closed_buyer', 'closed_seller']`
  - [ ] Define `disputes` table:
    ```typescript
    export const disputes = pgTable("disputes", {
      id: uuid("id").defaultRandom().primaryKey(),
      orderId: uuid("order_id")
        .notNull()
        .references(() => orders.id),
      buyerId: uuid("buyer_id")
        .notNull()
        .references(() => users.id),
      sellerId: uuid("seller_id")
        .notNull()
        .references(() => users.id),
      type: disputeTypeEnum("type").notNull(),
      status: disputeStatusEnum("status").notNull().default("open"),
      buyerDescription: text("buyer_description").notNull(),
      buyerEvidence: jsonb("buyer_evidence")
        .$type<string[]>()
        .notNull()
        .default([]),
      sellerResponse: text("seller_response"),
      sellerEvidence: jsonb("seller_evidence").$type<string[]>(),
      resolution: text("resolution"),
      resolutionType: disputeResolutionTypeEnum("resolution_type"),
      refundAmount: integer("refund_amount"),
      resolvedBy: uuid("resolved_by").references(() => users.id),
      createdAt: timestamp("created_at").defaultNow().notNull(),
      updatedAt: timestamp("updated_at")
        .defaultNow()
        .notNull()
        .$onUpdate(() => new Date()),
      slaDeadline: timestamp("sla_deadline").notNull(),
    });
    ```
  - [ ] Define Drizzle relations: dispute → order, dispute → buyer, dispute → seller, dispute → resolvedBy
  - [ ] Export from `src/server/db/schema/index.ts`
  - [ ] Run `pnpm drizzle-kit generate` to create migration
  - [ ] Run `pnpm drizzle-kit migrate` to apply

- [ ] **Task 2: Dispute Type Definitions** (AC: #1, #9)
  - [ ] Create `src/types/dispute.ts`
  - [ ] Define TypeScript types matching schema:

    ```typescript
    export type DisputeType =
      | "counterfeit"
      | "damaged"
      | "wrong_item"
      | "not_as_described";
    export type DisputeStatus =
      | "open"
      | "seller_response"
      | "escalated"
      | "resolved"
      | "closed";
    export type DisputeResolutionType =
      | "refund_full"
      | "refund_partial"
      | "closed_buyer"
      | "closed_seller";

    export const disputeTypeLabels: Record<DisputeType, string> = {
      counterfeit: "Підробка",
      damaged: "Пошкоджений товар",
      wrong_item: "Неправильний товар",
      not_as_described: "Не відповідає опису",
    };

    export const disputeStatusLabels: Record<DisputeStatus, string> = {
      open: "Відкрито",
      seller_response: "Відповідь продавця",
      escalated: "Ескальовано",
      resolved: "Вирішено",
      closed: "Закрито",
    };

    export interface DisputeDetail {
      id: string;
      orderId: string;
      orderNumber: string;
      buyerId: string;
      sellerId: string;
      type: DisputeType;
      status: DisputeStatus;
      buyerDescription: string;
      buyerEvidence: string[];
      sellerResponse: string | null;
      sellerEvidence: string[] | null;
      resolution: string | null;
      resolutionType: DisputeResolutionType | null;
      refundAmount: number | null;
      createdAt: Date;
      updatedAt: Date;
      slaDeadline: Date;
    }
    ```

- [ ] **Task 3: Presigned URL Endpoint for Evidence Upload** (AC: #5)
  - [ ] Create tRPC mutation `dispute.getUploadUrls`
  - [ ] Input: `z.object({ disputeId: z.string().uuid(), files: z.array(z.object({ filename: z.string(), contentType: z.enum(['image/jpeg', 'image/png']), size: z.number().max(5 * 1024 * 1024) })).min(1).max(5) })`
  - [ ] Generate presigned PUT URLs for each file at R2 path `disputes/{disputeId}/{uuid}-{filename}`
  - [ ] Return array of `{ uploadUrl: string, publicUrl: string }` pairs
  - [ ] Use existing R2 client (from Story 3.2 pattern)
  - [ ] Presigned URL expiry: 15 minutes

- [ ] **Task 4: DisputeForm Component** (AC: #4, #5, #8, #9, #10)
  - [ ] Create `src/components/dispute/DisputeForm.tsx`
  - [ ] Props: `{ orderId: string, orderNumber: string }`
  - [ ] Dispute type selector: radio group using shadcn RadioGroup with Ukrainian labels from `disputeTypeLabels`
  - [ ] Description textarea: shadcn Textarea, min 20 chars, max 2000, counter "X / 2000"
  - [ ] Photo upload zone:
    - [ ] Drag-and-drop area with click-to-select
    - [ ] Accept only `image/jpeg, image/png`
    - [ ] Max 5 files, each ≤ 5MB
    - [ ] Preview thumbnails with remove button
    - [ ] Per-file upload progress bar
    - [ ] Validation: reject files > 5MB with toast "Файл {name} перевищує 5MB", reject non-jpeg/png with toast "Формат {ext} не підтримується"
  - [ ] Submit flow:
    1. Generate disputeId (UUID) client-side
    2. Request presigned URLs via `dispute.getUploadUrls`
    3. Upload photos in parallel with progress tracking
    4. Call `dispute.create` with evidence URLs
    5. On success: redirect to dispute detail, toast "Спір успішно створено"
  - [ ] Submit button: "Відкрити спір" — disabled until type + description (≥20 chars) + ≥1 photo
  - [ ] Zod form validation schema:
    ```typescript
    const disputeFormSchema = z.object({
      type: z.enum([
        "counterfeit",
        "damaged",
        "wrong_item",
        "not_as_described",
      ]),
      description: z
        .string()
        .min(20, "Мінімум 20 символів")
        .max(2000, "Максимум 2000 символів"),
      photos: z
        .array(z.instanceof(File))
        .min(1, "Додайте хоча б 1 фото")
        .max(5, "Максимум 5 фото"),
    });
    ```

- [ ] **Task 5: Open Dispute Button on Order Detail** (AC: #2, #3)
  - [ ] Modify `src/app/(buyer)/orders/[orderId]/page.tsx`
  - [ ] Add "Відкрити спір" button: visible when `status in ['delivered', 'completed']`
  - [ ] Button links to `(buyer)/orders/[orderId]/dispute/new`
  - [ ] Disabled state: if `deliveredAt + 14 days < now()`:
    ```typescript
    const isDisputeWindowExpired = order.deliveredAt
      ? differenceInCalendarDays(new Date(), order.deliveredAt) > 14
      : false;
    ```
  - [ ] When disabled: tooltip "Термін для відкриття спору минув"
  - [ ] When an open dispute already exists for this order: button hidden, show link "Переглянути спір" to existing dispute

- [ ] **Task 6: Dispute New Page** (AC: #4)
  - [ ] Create `src/app/(buyer)/orders/[orderId]/dispute/new/page.tsx`
  - [ ] Fetch order details, verify eligibility (delivered/completed, within 14 days, no existing dispute)
  - [ ] If not eligible: redirect to order detail with toast
  - [ ] Page title: "Відкрити спір — Замовлення #{orderNumber}"
  - [ ] Render DisputeForm
  - [ ] Back link: "← Назад до замовлення"

- [ ] **Task 7: Dispute Detail Page with SLA Countdown** (AC: #7)
  - [ ] Create `src/app/(buyer)/orders/[orderId]/dispute/page.tsx`
  - [ ] Fetch dispute via tRPC `dispute.getByOrderId`
  - [ ] Display: dispute type badge, buyer description, evidence photos (lightbox), status badge
  - [ ] SLA countdown component `SlaCountdown`:

    ```typescript
    function SlaCountdown({ deadline }: { deadline: Date }) {
      const [timeLeft, setTimeLeft] = useState(getTimeLeft(deadline));

      useEffect(() => {
        const interval = setInterval(() => {
          setTimeLeft(getTimeLeft(deadline));
        }, 60_000); // update every minute
        return () => clearInterval(interval);
      }, [deadline]);

      const colorClass = timeLeft.totalHours > 24
        ? 'text-green-600'
        : timeLeft.totalHours > 12
          ? 'text-yellow-600'
          : 'text-red-600';

      return (
        <p className={cn('text-sm font-medium', colorClass)}>
          Продавець має відповісти протягом {timeLeft.hours}:{timeLeft.minutes.toString().padStart(2, '0')}
        </p>
      );
    }
    ```

  - [ ] Evidence gallery: grid of thumbnails, click to open full-size in lightbox/dialog

- [ ] **Task 8: tRPC Dispute Router** (AC: #1, #5, #6, #7, #8)
  - [ ] Create `src/server/api/routers/dispute.ts`
  - [ ] `dispute.create` — mutation:
    ```typescript
    create: protectedProcedure
      .input(
        z.object({
          id: z.string().uuid(),
          orderId: z.string().uuid(),
          type: z.enum([
            "counterfeit",
            "damaged",
            "wrong_item",
            "not_as_described",
          ]),
          description: z.string().min(20).max(2000),
          evidenceUrls: z.array(z.string().url()).min(1).max(5),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Verify order belongs to buyer
        // 2. Verify order status is delivered/completed
        // 3. Verify delivery date within 14 days
        // 4. Verify no existing open dispute for this order
        // 5. Create disputes record: status 'open', sla_deadline = now + 48h
        // 6. Update order status to 'dispute'
        // 7. Emit 'dispute.opened' event → Telegram to seller
        // 8. Return dispute
      });
    ```
  - [ ] `dispute.getByOrderId` — query: fetch dispute by orderId, verify buyer owns order
  - [ ] `dispute.getUploadUrls` — mutation (see Task 3)
  - [ ] Register in `src/server/api/root.ts`

- [ ] **Task 9: Dispute Opened Event & Telegram Notification** (AC: #6)
  - [ ] Create BullMQ job `dispute.opened` in notifications queue
  - [ ] Job payload: `{ disputeId, sellerId, orderNumber, disputeType }`
  - [ ] Worker sends Telegram message to seller:
    ```
    🔔 Відкрито спір по замовленню #{orderNumber}
    Тип: {disputeTypeLabel}
    Відповідайте протягом 48 годин.
    ```
  - [ ] Link to dispute response page in message

- [ ] **Task 10: Verification** (AC: all)
  - [ ] Schema migration runs cleanly, all columns/enums present
  - [ ] Dispute button appears on delivered/completed orders
  - [ ] Dispute button disabled after 14 days with correct tooltip
  - [ ] DisputeForm validates: type required, description min 20 chars, at least 1 photo ≤ 5MB jpeg/png
  - [ ] Photos upload to R2 with progress, URLs stored correctly
  - [ ] Dispute record created with status open, sla_deadline = +48h
  - [ ] Order status updated to dispute
  - [ ] SLA countdown displays with correct color coding
  - [ ] Telegram notification sent to seller
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Dispute Type Definitions

```typescript
// src/types/dispute.ts
export type DisputeType =
  | "counterfeit"
  | "damaged"
  | "wrong_item"
  | "not_as_described";
export type DisputeStatus =
  | "open"
  | "seller_response"
  | "escalated"
  | "resolved"
  | "closed";
export type DisputeResolutionType =
  | "refund_full"
  | "refund_partial"
  | "closed_buyer"
  | "closed_seller";

export const disputeTypeLabels: Record<DisputeType, string> = {
  counterfeit: "Підробка",
  damaged: "Пошкоджений товар",
  wrong_item: "Неправильний товар",
  not_as_described: "Не відповідає опису",
};

export const disputeStatusLabels: Record<DisputeStatus, string> = {
  open: "Відкрито",
  seller_response: "Відповідь продавця",
  escalated: "Ескальовано",
  resolved: "Вирішено",
  closed: "Закрито",
};
```

### R2 Presigned URL Pattern

```typescript
// Use the same R2 client pattern established in Story 3.2
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const r2Client = new S3Client({
  region: "auto",
  endpoint: env.R2_ENDPOINT,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
});

async function getPresignedUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2Client, command, { expiresIn: 900 }); // 15 min
}
```

### Client-Side Upload with Progress

```typescript
// Upload a single file to R2 with progress tracking
async function uploadToR2(
  file: File,
  uploadUrl: string,
  onProgress: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed: ${xhr.status}`));
    });
    xhr.addEventListener("error", () => reject(new Error("Upload error")));
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.send(file);
  });
}
```

### SLA Deadline Calculation

```typescript
// Server-side: 48h from dispute creation
const slaDeadline = new Date(Date.now() + 48 * 60 * 60 * 1000);

// Client-side: remaining time helper
function getTimeLeft(deadline: Date) {
  const diff = deadline.getTime() - Date.now();
  if (diff <= 0) return { hours: 0, minutes: 0, totalHours: 0 };
  const totalHours = diff / (1000 * 60 * 60);
  const hours = Math.floor(totalHours);
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return { hours, minutes, totalHours };
}
```

### 14-Day Eligibility Check

```typescript
import { differenceInCalendarDays } from "date-fns";

// Server-side validation
function isDisputeWindowOpen(deliveredAt: Date): boolean {
  return differenceInCalendarDays(new Date(), deliveredAt) <= 14;
}
```

### Photo Upload Zone Styling

```typescript
// Drag-and-drop zone with shadcn-compatible styling
<div
  className={cn(
    'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors',
    isDragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25',
    photos.length >= 5 && 'pointer-events-none opacity-50',
  )}
  onDragOver={handleDragOver}
  onDragLeave={handleDragLeave}
  onDrop={handleDrop}
>
  <ImagePlus className="mb-2 h-8 w-8 text-muted-foreground" />
  <p className="text-sm text-muted-foreground">
    Перетягніть фото сюди або{' '}
    <button type="button" className="text-primary underline" onClick={openFilePicker}>
      виберіть файли
    </button>
  </p>
  <p className="mt-1 text-xs text-muted-foreground">
    До 5 фото, JPEG або PNG, макс. 5MB кожне
  </p>
</div>
```

### Anti-Patterns to Avoid

1. **Never generate disputeId server-side before upload** — Generate UUID client-side so presigned URLs can be requested before dispute record exists. Use the same ID when creating the record.
2. **Never upload photos through the API server** — Always use presigned URLs for direct client-to-R2 upload. Server never touches file bytes.
3. **Never allow disputes on non-delivered orders** — Validate order status server-side, not just client-side.
4. **Never skip the 14-day window check server-side** — Client can be bypassed; enforce on the server.
5. **Never allow duplicate disputes** — Check for existing open/seller_response/escalated disputes on the same order.
6. **Never store evidence as file paths** — Store full R2 public URLs in JSONB.
7. **Never show SLA in server-rendered time** — SLA countdown must be client-side (useEffect interval) to stay accurate.

### Dependencies

- **New:** none (R2 client and presigned URL pattern from Story 3.2)
- **Existing:** shadcn/ui (RadioGroup, Textarea, Button, Tooltip, Dialog), tRPC, Drizzle, BullMQ, Zod, date-fns
- **Depends on:** Story 4.4 (orders schema, order statuses), Story 3.2 (R2 upload pattern), Story 5.1 (order detail page)

### Database Changes

```typescript
// New table: disputes (see Task 1)
// New enums: dispute_type, dispute_status, dispute_resolution_type
// Modification: orders.status enum must include 'dispute' value
```

### File Structure

```
src/server/db/schema/disputes.ts
src/types/dispute.ts
src/components/dispute/DisputeForm.tsx
src/components/dispute/SlaCountdown.tsx
src/app/(buyer)/orders/[orderId]/dispute/new/page.tsx
src/app/(buyer)/orders/[orderId]/dispute/page.tsx
src/server/api/routers/dispute.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
