# Story 3.2: Listing Management та Photo Upload

Status: ready-for-dev

## Story

As a **верифікований продавець**,
I want to view, edit, deactivate my listings and upload photos for them,
so that I can manage my product offerings and make them more attractive to buyers.

## Acceptance Criteria

1. **Listings Dashboard** — Seller navigates to `(seller)/listings/` → sees all their listings in a table/card view: thumbnail image, fragrance name, type, price (formatted ₴), quantity, status (Активний/Неактивний), created date. Sorted by created_at DESC. Paginated (20 per page).

2. **Edit Listing** — Seller clicks "Редагувати" on a listing → navigates to `(seller)/listings/[id]/edit/`. Can modify: price, quantity, comment. Cannot change: fragrance, type, condition, volume (must create new listing for those). Saving triggers ISR revalidation of affected product page.

3. **Deactivate/Activate Listing** — Seller toggles listing `is_active` status. Deactivated listing: disappears from public catalog, visible in seller dashboard with "Неактивний" badge (muted styling). Reactivating makes it public again. Toggle via button or switch, no page navigation needed.

4. **Photo Upload Route** — API route `src/app/api/upload/route.ts` accepts multipart form data. Validates: max 5MB per file, image formats only (image/jpeg, image/png, image/webp). Returns uploaded file URL.

5. **Cloudflare R2 Storage** — Uploaded images stored in Cloudflare R2 bucket. File path: `listings/{listingId}/{uuid}.webp`. R2 client configured in `src/server/lib/r2.ts`.

6. **Image Processing** — Server-side via `sharp`: resize to max 1200px wide (preserve aspect ratio), convert to WebP (quality 80), generate blur placeholder (10px wide base64). Store processed image URL + blur placeholder hash.

7. **Listing Photo Upload UI** — On listing edit page (and optionally new listing page): drag-and-drop zone + file picker button. Preview thumbnails with reorder capability (drag to reorder). Position ordering stored in `listing_images.position`. Max 5 images per listing.

8. **Image Deletion** — Seller can remove an uploaded image. Deletes from `listing_images` table and R2 storage. Remaining images re-ordered.

9. **Fallback Image** — If seller has no uploaded photos for a listing → display the master catalog default image for that fragrance. UI shows "Додайте фото для кращого продажу" hint.

10. **Upload Validation Errors** — File too large → "Максимальний розмір — 5 МБ". Wrong format → "Дозволені формати: JPG, PNG, WebP". Too many images → "Максимум 5 фото на оголошення".

## Tasks / Subtasks

- [ ] **Task 1: Cloudflare R2 Client** (AC: #5)
  - [ ] Create `src/server/lib/r2.ts`:
    - Configure S3-compatible client using `@aws-sdk/client-s3`
    - Read R2_ENDPOINT, R2_ACCESS_KEY, R2_SECRET_KEY, R2_BUCKET_NAME from env
    - Export `uploadToR2(key: string, body: Buffer, contentType: string): Promise<string>` → returns public URL
    - Export `deleteFromR2(key: string): Promise<void>`
    - Key pattern: `listings/{listingId}/{uuid}.webp`
  - [ ] Add `@aws-sdk/client-s3` dependency: `pnpm add @aws-sdk/client-s3`
  - [ ] Ensure env vars validated in `src/env.ts` (optional for dev)

- [ ] **Task 2: Image Processing Utility** (AC: #6)
  - [ ] Create `src/server/lib/imageProcessing.ts`:
    - `processListingImage(buffer: Buffer): Promise<{ processed: Buffer; blurPlaceholder: string }>`
    - Resize: max width 1200px, maintain aspect ratio (sharp `.resize({ width: 1200, withoutEnlargement: true })`)
    - Convert to WebP: quality 80 (sharp `.webp({ quality: 80 })`)
    - Blur placeholder: resize to 10px wide → base64 encode → return as data URI
  - [ ] Import `sharp` (already installed from Story 1.1)

- [ ] **Task 3: Upload API Route** (AC: #4, #6, #10)
  - [ ] Create `src/app/api/upload/route.ts`:
    - POST handler: parse multipart form data (Next.js built-in `request.formData()`)
    - Validate auth: must be authenticated seller
    - Validate file: max 5MB (5 _ 1024 _ 1024 bytes), allowed MIME types
    - Validate listing ownership: `listingId` param → must belong to requesting seller
    - Validate image count: listing must have < 5 existing images
    - Process image via `processListingImage`
    - Upload to R2 via `uploadToR2`
    - Insert `listing_images` record with URL, position (next available), blur placeholder
    - Return `{ url, blurPlaceholder, id, position }`
  - [ ] Error responses:
    - 413: "Максимальний розмір — 5 МБ"
    - 415: "Дозволені формати: JPG, PNG, WebP"
    - 422: "Максимум 5 фото на оголошення"
    - 403: "Немає доступу до цього оголошення"

- [ ] **Task 4: Image Delete Endpoint** (AC: #8)
  - [ ] Create `src/app/api/upload/[imageId]/route.ts`:
    - DELETE handler
    - Validate auth + listing ownership (through image → listing → seller)
    - Delete from R2 storage
    - Delete `listing_images` record
    - Re-order remaining images (compact positions: 0, 1, 2, ...)
    - Return `{ success: true }`

- [ ] **Task 5: Seller Listings Dashboard Page** (AC: #1)
  - [ ] Create `src/app/(seller)/listings/page.tsx`:
    - Page title: "Мої оголошення"
    - "Нове оголошення" button (link to `/listings/new/`)
    - Fetch seller's listings via tRPC `seller.listMyListings`
  - [ ] Create `src/components/seller/ListingsTable.tsx`:
    - Responsive: table on desktop, cards on mobile
    - Columns/fields: thumbnail (first listing_image or fallback), fragrance name, type badge, price, qty, status badge, date
    - Status badge: "Активний" (green/emerald), "Неактивний" (gray/lichen)
    - Row actions: "Редагувати" link, activate/deactivate toggle
    - Pagination: 20 items per page, page navigation at bottom
  - [ ] Create tRPC query `seller.listMyListings`:
    - Protected procedure, seller role
    - Filter by `sellerId = session.user.id`
    - Include first listing image (position 0) and fragrance data
    - Paginated: `{ page, limit }` input
    - Return `{ listings, total, page, totalPages }`

- [ ] **Task 6: Edit Listing Page** (AC: #2)
  - [ ] Create `src/app/(seller)/listings/[id]/edit/page.tsx`:
    - Fetch listing by id via tRPC `seller.getMyListing`
    - Verify ownership (listing.sellerId === session.user.id)
    - Page title: "Редагувати оголошення"
    - Show fragrance info as read-only card (name, brand, image, concentration)
    - Show type, condition, volume as read-only fields
  - [ ] Create `src/components/seller/EditListingForm.tsx`:
    - Editable fields: Ціна (₴), Кількість, Коментар
    - Pre-filled with current values
    - React Hook Form + Zod resolver
    - Submit → tRPC mutation `seller.updateListing`
    - On success: toast "Оголошення оновлено!", revalidate product page
  - [ ] Create tRPC mutation `seller.updateListing`:
    - Input: `{ id: uuid, price?: number, quantity?: number, comment?: string }`
    - Verify ownership
    - Update `seller_listings` record + `updated_at`
    - Trigger ISR revalidation: `revalidatePath('/catalog/[slug]')`
    - Return updated listing

- [ ] **Task 7: Activate/Deactivate Toggle** (AC: #3)
  - [ ] Create tRPC mutation `seller.toggleListingActive`:
    - Input: `{ id: uuid }`
    - Verify ownership
    - Toggle `is_active` boolean
    - Update `updated_at`
    - Trigger ISR revalidation
    - Return `{ isActive: boolean }`
  - [ ] In ListingsTable: add toggle switch or button per row
    - Optimistic UI update with tRPC mutation
    - Toggle label: active → "Деактивувати", inactive → "Активувати"
    - Toast: "Оголошення деактивовано" / "Оголошення активовано"

- [ ] **Task 8: Photo Upload UI** (AC: #7, #9, #10)
  - [ ] Create `src/components/seller/ImageUploader.tsx`:
    - Drag-and-drop zone with dashed border: "Перетягніть фото або натисніть для вибору"
    - File input (hidden, triggered by click on zone): `accept="image/jpeg,image/png,image/webp"`
    - Multiple file selection support (but capped at remaining slots)
    - Upload progress indicator per file
    - On successful upload: show thumbnail preview
  - [ ] Create `src/components/seller/ImageGallery.tsx`:
    - Display uploaded images as sortable thumbnails grid
    - Drag to reorder (use `@dnd-kit/core` + `@dnd-kit/sortable`)
    - Each thumbnail: image preview, position number, delete button (X icon)
    - "Додайте фото для кращого продажу" hint when no images
    - Show master catalog fallback image with "Фото з каталогу (за замовчуванням)" label
  - [ ] Reorder: on drag end → update positions via tRPC mutation `seller.reorderListingImages`
  - [ ] Add `@dnd-kit/core` and `@dnd-kit/sortable`: `pnpm add @dnd-kit/core @dnd-kit/sortable`

- [ ] **Task 9: Image Reorder Mutation** (AC: #7)
  - [ ] Create tRPC mutation `seller.reorderListingImages`:
    - Input: `{ listingId: uuid, imageIds: uuid[] }` (ordered array)
    - Verify listing ownership
    - Update each `listing_images.position` to match array index
    - Return updated images

- [ ] **Task 10: Add blur_placeholder Column** (AC: #6)
  - [ ] Add `blur_placeholder` text column (nullable) to `listing_images` table
  - [ ] Store base64-encoded blur data URI
  - [ ] Use in Next.js `<Image>` component `blurDataURL` prop with `placeholder="blur"`

- [ ] **Task 11: Verification** (AC: all)
  - [ ] Seller dashboard shows all listings with correct data
  - [ ] Edit listing: change price → saved, verify in DB (kopiykas)
  - [ ] Deactivate listing → badge shows "Неактивний", listing hidden from public catalog
  - [ ] Reactivate → listing visible again in public catalog
  - [ ] Upload 1 JPEG image → processed to WebP, stored in R2, shown in gallery
  - [ ] Upload PNG and WebP → both processed correctly
  - [ ] Upload 6th image → error "Максимум 5 фото на оголошення"
  - [ ] Upload 6MB file → error "Максимальний розмір — 5 МБ"
  - [ ] Upload .pdf → error "Дозволені формати: JPG, PNG, WebP"
  - [ ] Drag to reorder images → positions updated
  - [ ] Delete image → removed from gallery and R2
  - [ ] Listing with no photos → shows master catalog fallback image

## Dev Notes

### Cloudflare R2 Client

```typescript
// src/server/lib/r2.ts
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { env } from "@/env";
import { randomUUID } from "crypto";

const r2Client = new S3Client({
  region: "auto",
  endpoint: env.R2_ENDPOINT,
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY,
    secretAccessKey: env.R2_SECRET_KEY,
  },
});

export async function uploadToR2(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  // Return public URL (configure R2 public access or custom domain)
  return `${env.R2_ENDPOINT}/${env.R2_BUCKET_NAME}/${key}`;
}

export async function deleteFromR2(key: string): Promise<void> {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: env.R2_BUCKET_NAME,
      Key: key,
    })
  );
}

export function generateImageKey(listingId: string): string {
  return `listings/${listingId}/${randomUUID()}.webp`;
}
```

### Image Processing

```typescript
// src/server/lib/imageProcessing.ts
import sharp from "sharp";

interface ProcessedImage {
  processed: Buffer;
  blurPlaceholder: string;
  width: number;
  height: number;
}

export async function processListingImage(
  buffer: Buffer
): Promise<ProcessedImage> {
  // Resize and convert to WebP
  const processed = await sharp(buffer)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  // Get dimensions
  const metadata = await sharp(processed).metadata();

  // Generate blur placeholder (tiny 10px wide image as base64)
  const blurBuffer = await sharp(buffer)
    .resize({ width: 10 })
    .webp({ quality: 20 })
    .toBuffer();

  const blurPlaceholder = `data:image/webp;base64,${blurBuffer.toString("base64")}`;

  return {
    processed,
    blurPlaceholder,
    width: metadata.width ?? 1200,
    height: metadata.height ?? 800,
  };
}
```

### Upload API Route

```typescript
// src/app/api/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerAuthSession } from "@/server/auth";
import { processListingImage } from "@/server/lib/imageProcessing";
import { uploadToR2, generateImageKey } from "@/server/lib/r2";
import { db } from "@/server/db";
import { listingImages, sellerListings } from "@/server/db/schema";
import { eq, and, count } from "drizzle-orm";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGES_PER_LISTING = 5;

export async function POST(request: NextRequest) {
  const session = await getServerAuthSession();
  if (!session?.user || session.user.role !== "seller") {
    return NextResponse.json(
      { error: "Необхідна авторизація продавця" },
      { status: 401 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const listingId = formData.get("listingId") as string | null;

  if (!file || !listingId) {
    return NextResponse.json(
      { error: "Файл та ID оголошення обов'язкові" },
      { status: 400 }
    );
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "Максимальний розмір — 5 МБ" },
      { status: 413 }
    );
  }

  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Дозволені формати: JPG, PNG, WebP" },
      { status: 415 }
    );
  }

  // Verify listing ownership
  const listing = await db.query.sellerListings.findFirst({
    where: and(
      eq(sellerListings.id, listingId),
      eq(sellerListings.sellerId, session.user.id)
    ),
  });
  if (!listing) {
    return NextResponse.json(
      { error: "Немає доступу до цього оголошення" },
      { status: 403 }
    );
  }

  // Validate image count
  const [{ value: imageCount }] = await db
    .select({ value: count() })
    .from(listingImages)
    .where(eq(listingImages.listingId, listingId));

  if (imageCount >= MAX_IMAGES_PER_LISTING) {
    return NextResponse.json(
      { error: "Максимум 5 фото на оголошення" },
      { status: 422 }
    );
  }

  // Process image
  const buffer = Buffer.from(await file.arrayBuffer());
  const { processed, blurPlaceholder } = await processListingImage(buffer);

  // Upload to R2
  const key = generateImageKey(listingId);
  const url = await uploadToR2(key, processed, "image/webp");

  // Save to DB
  const [image] = await db
    .insert(listingImages)
    .values({
      listingId,
      url,
      position: imageCount, // next position
      blurPlaceholder,
    })
    .returning();

  return NextResponse.json(image);
}
```

### Listing Images with blur_placeholder column

```typescript
// Update listing_images table definition
export const listingImages = pgTable("listing_images", {
  id: uuid("id").primaryKey().defaultRandom(),
  listingId: uuid("listing_id")
    .notNull()
    .references(() => sellerListings.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  position: integer("position").notNull(),
  blurPlaceholder: text("blur_placeholder"), // base64 data URI
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```

### Image Gallery with Blur Placeholder

```tsx
import Image from "next/image";

<Image
  src={image.url}
  alt={fragrance.name}
  width={400}
  height={400}
  placeholder={image.blurPlaceholder ? "blur" : "empty"}
  blurDataURL={image.blurPlaceholder ?? undefined}
  className="rounded-card object-cover"
/>;
```

### Drag-and-Drop Reorder Setup

```bash
pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

```tsx
// src/components/seller/ImageGallery.tsx
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableImage({ image }: { image: ListingImage }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <div className="group relative">
        <Image
          src={image.url}
          alt=""
          width={150}
          height={150}
          className="rounded-input object-cover"
        />
        <span className="bg-deep-forest/70 text-cream absolute top-1 left-1 rounded px-1.5 py-0.5 text-xs">
          {image.position + 1}
        </span>
        <button
          onClick={() => onDelete(image.id)}
          className="bg-error text-cream absolute top-1 right-1 rounded-full p-1 opacity-0 transition-opacity group-hover:opacity-100"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
```

### ISR Revalidation on Edit

```typescript
import { revalidatePath } from "next/cache";

// After updating listing
const fragrance = await db.query.masterFragrances.findFirst({
  where: eq(masterFragrances.id, listing.fragranceId),
  columns: { slug: true },
});
if (fragrance?.slug) {
  revalidatePath(`/catalog/${fragrance.slug}`);
}
```

### Listings Dashboard tRPC Query

```typescript
seller.listMyListings: protectedProcedure
  .input(z.object({
    page: z.number().int().positive().default(1),
    limit: z.number().int().positive().max(50).default(20),
  }))
  .query(async ({ input, ctx }) => {
    const offset = (input.page - 1) * input.limit

    const [listings, [{ total }]] = await Promise.all([
      ctx.db.query.sellerListings.findMany({
        where: eq(sellerListings.sellerId, ctx.session.user.id),
        with: {
          fragrance: { columns: { name: true, brand: true, imageUrl: true, slug: true } },
          images: {
            where: eq(listingImages.position, 0),
            limit: 1,
          },
        },
        orderBy: desc(sellerListings.createdAt),
        limit: input.limit,
        offset,
      }),
      ctx.db
        .select({ total: count() })
        .from(sellerListings)
        .where(eq(sellerListings.sellerId, ctx.session.user.id)),
    ])

    return {
      listings,
      total,
      page: input.page,
      totalPages: Math.ceil(total / input.limit),
    }
  })
```

### Edit Validation Schema

```typescript
export const updateListingSchema = z.object({
  id: z.string().uuid(),
  price: z.number().int().min(100, "Мінімальна ціна — 1 ₴").optional(),
  quantity: z.number().int().min(1, "Мінімальна кількість — 1").optional(),
  comment: z.string().max(500, "Максимум 500 символів").optional().nullable(),
});
```

### Anti-Patterns

- Do NOT process images on the client — all processing via sharp on the server
- Do NOT store original unprocessed images — only processed WebP in R2
- Do NOT allow sellers to edit other sellers' listings — always verify ownership
- Do NOT skip image count validation — enforce max 5 on both client and server
- Do NOT use `URL.createObjectURL` as permanent URLs — only for preview before upload
- Do NOT forget to delete from R2 when deleting from DB — always clean up both
- Do NOT allow editing fragrance/type/condition/volume on existing listing — immutable after creation
- Do NOT use `formidable` or `multer` — use Next.js built-in `request.formData()` for App Router
- Do NOT forget ISR revalidation after edits — stale product pages confuse buyers

### Dependencies

- Story 1.1 (sharp already installed)
- Story 1.2 (Auth — session, user role)
- Story 1.3 (RBAC — seller role middleware)
- Story 3.1 (seller_listings, listing_images tables, createListing flow)
- `@aws-sdk/client-s3` — add via `pnpm add @aws-sdk/client-s3`
- `@dnd-kit/core`, `@dnd-kit/sortable` — add via `pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`
- Cloudflare R2 bucket configured with public access or custom domain

### References

- [Source: architecture.md#File Storage (Cloudflare R2)] — R2 configuration, image processing pipeline
- [Source: architecture.md#Image Pipeline] — sharp processing, WebP, blur placeholders
- [Source: ux-design-specification.md#Seller Dashboard — Listings] — table layout, edit flow
- [Source: prd.md#FR4] — seller listing management requirements
- [Source: epics.md#Story 3.2] — acceptance criteria

## Dev Agent Record

### Agent Model Used

### Debug Log References

### Completion Notes List

### File List
