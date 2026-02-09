# Story 9.2: Seller Verification та Catalog Moderation

Status: ready-for-dev

## Story

As an **admin**,
I want to verify seller applications, moderate flagged listings and reported reviews, and manage pending fragrance catalog requests,
so that only legitimate sellers operate on the platform and the catalog maintains quality standards.

## Acceptance Criteria

1. **Seller Verification Queue** — Route `(admin)/sellers/verification/page.tsx` displays pending seller verification requests sorted oldest first (FIFO). Columns: seller name, business type (ФОП/ПІБ), uploaded documents indicator, application date. Paginated.

2. **Verification Detail** — Clicking a row opens `(admin)/sellers/verification/[sellerId]/page.tsx`. Shows: personal info (name, email, phone), business registration (ФОП number, bank account masked with last 4 digits visible), uploaded documents (viewable/downloadable), application date. Actions: "Верифікувати" and "Відхилити" (with reason).

3. **Approve Verification** — "Верифікувати" → confirmation dialog → sets `is_verified = true`, `verified_at = now()`, `verification_status = 'verified'`. Telegram to seller: "✅ Вашу заявку схвалено! Тепер ви можете створювати оголошення."

4. **Reject Verification** — "Відхилити" → dialog with reason textarea (required, min 10 chars) → sets `verification_status = 'rejected'`, stores reason. Email to seller with rejection reason. Seller can re-apply by updating documents and re-submitting.

5. **Listings Moderation Queue** — Route `(admin)/moderation/listings/page.tsx` displays flagged/reported listings. Columns: product name, seller name, flag reason, reporter name, report date. Sorted by report date ascending (oldest first).

6. **Listing Moderation Actions** — For each flagged listing: "Схвалити" (remove flag, listing stays active), "Приховати" (set `is_active = false`, not visible to buyers), "Видалити" (soft delete), "Запросити редагування" (send notification to seller with edit request reason).

7. **Reviews Moderation Queue** — Route `(admin)/moderation/reviews/page.tsx` displays reported reviews. Columns: review text preview, reviewer name, reviewed seller, report reason, report date. Sorted oldest first.

8. **Review Moderation Actions** — "Залишити" (dismiss report, review stays visible), "Приховати" (`is_visible = false`, review hidden but not deleted), "Видалити" (soft delete). On hide/delete: recalculate seller average rating.

9. **Fragrance Catalog Requests** — Route `(admin)/catalog/requests/page.tsx` shows pending fragrance requests from Story 2.5. Columns: fragrance name, brand, requested by (seller), date. Actions: "Схвалити" (create `master_fragrances` record, notify seller), "Відхилити" (with reason, notify seller), "Об'єднати" (link to existing master fragrance, notify seller).

10. **Moderation Counts in Sidebar** — Admin sidebar shows badge counts next to: "Верифікація" (pending count), "Оголошення" (flagged count), "Відгуки" (reported count), "Каталог" (pending requests count). Counts fetched via `admin.moderation.getCounts`.

## Tasks / Subtasks

- [ ] **Task 1: Seller Verification Queue Page** (AC: #1)
  - [ ] Create `src/app/(admin)/sellers/verification/page.tsx`
  - [ ] Page title: "Верифікація продавців"
  - [ ] tRPC query `admin.sellers.getPendingVerifications`:
    ```typescript
    getPendingVerifications: adminProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch seller_profiles where verification_status = 'pending'
        // Join users for name/email
        // Sort by created_at asc (FIFO)
        // Return { sellers, totalCount, totalPages }
      });
    ```
  - [ ] Table: seller name (link), business type badge, documents icon (✓ / ✗), date
  - [ ] Empty state: "Немає заявок на верифікацію" with checkmark

- [ ] **Task 2: Verification Detail Page** (AC: #2, #3, #4)
  - [ ] Create `src/app/(admin)/sellers/verification/[sellerId]/page.tsx`
  - [ ] tRPC query `admin.sellers.getVerificationDetail`
  - [ ] Layout sections:
    - **Особиста інформація:** name, email, phone
    - **Бізнес інформація:** business type (ФОП/ПІБ), registration number, bank account (masked: `****1234`)
    - **Документи:** list of uploaded documents with preview/download links
    - **Дата подачі:** formatted date
  - [ ] Bank account masking:
    ```typescript
    function maskBankAccount(account: string): string {
      return "****" + account.slice(-4);
    }
    ```
  - [ ] Action buttons: "Верифікувати" (green) + "Відхилити" (red)

- [ ] **Task 3: Approve Verification** (AC: #3)
  - [ ] "Верифікувати" → confirmation dialog: "Верифікувати продавця {name}?"
  - [ ] tRPC mutation `admin.sellers.approve`:
    ```typescript
    approve: adminProcedure
      .input(z.object({ sellerId: z.string().uuid() }))
      .mutation(async ({ ctx, input }) => {
        // 1. Update seller_profiles: is_verified = true, verified_at = now(),
        //    verification_status = 'verified'
        // 2. Telegram to seller: "✅ Вашу заявку схвалено! Тепер ви можете створювати оголошення."
        // 3. Log action in audit trail
      });
    ```
  - [ ] After approval: redirect back to queue with toast "Продавця верифіковано"

- [ ] **Task 4: Reject Verification** (AC: #4)
  - [ ] "Відхилити" → dialog with reason textarea (min 10 chars, required)
  - [ ] tRPC mutation `admin.sellers.reject`:
    ```typescript
    reject: adminProcedure
      .input(
        z.object({
          sellerId: z.string().uuid(),
          reason: z.string().min(10).max(1000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Update seller_profiles: verification_status = 'rejected',
        //    rejection_reason = reason
        // 2. Send email to seller with rejection reason
        // 3. Log action in audit trail
      });
    ```
  - [ ] Email template:
    - Subject: "Ваша заявка на верифікацію відхилена"
    - Body: "Причина: {reason}. Ви можете оновити документи та подати заявку повторно."

- [ ] **Task 5: Listings Moderation Queue** (AC: #5)
  - [ ] Create `src/app/(admin)/moderation/listings/page.tsx`
  - [ ] Page title: "Модерація оголошень"
  - [ ] tRPC query `admin.moderation.getFlaggedListings`:
    ```typescript
    getFlaggedListings: adminProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch listing_reports with status = 'pending'
        // Join listings, seller user, reporter user
        // Sort by created_at asc
      });
    ```
  - [ ] Table: product name (link to listing), seller, flag reason, reporter, date
  - [ ] Inline action buttons per row

- [ ] **Task 6: Listing Moderation Actions** (AC: #6)
  - [ ] tRPC mutations in `admin.moderation`:
    - `approveListing`: remove report flag, mark report as resolved
      ```typescript
      approveListing: adminProcedure
        .input(z.object({ reportId: z.string().uuid() }))
        .mutation(async ({ ctx, input }) => {
          // Mark report as resolved (status = 'dismissed')
          // Listing stays active
        });
      ```
    - `hideListing`: set `is_active = false` on listing
      ```typescript
      hideListing: adminProcedure
        .input(
          z.object({ listingId: z.string().uuid(), reason: z.string().min(10) })
        )
        .mutation(async ({ ctx, input }) => {
          // Set listing is_active = false
          // Mark related reports as resolved
          // Telegram to seller: "⚠️ Ваше оголошення '{name}' приховано. Причина: {reason}"
        });
      ```
    - `deleteListing`: soft delete listing
      ```typescript
      deleteListing: adminProcedure
        .input(
          z.object({ listingId: z.string().uuid(), reason: z.string().min(10) })
        )
        .mutation(async ({ ctx, input }) => {
          // Soft delete listing (deleted_at = now())
          // Mark related reports as resolved
          // Telegram to seller with reason
        });
      ```
    - `requestEditListing`: notify seller to edit
      ```typescript
      requestEditListing: adminProcedure
        .input(
          z.object({ listingId: z.string().uuid(), reason: z.string().min(10) })
        )
        .mutation(async ({ ctx, input }) => {
          // Create moderation_requests record
          // Telegram to seller: "✏️ Потрібно відредагувати оголошення '{name}': {reason}"
          // Mark report as 'pending_edit'
        });
      ```

- [ ] **Task 7: Reviews Moderation Queue** (AC: #7)
  - [ ] Create `src/app/(admin)/moderation/reviews/page.tsx`
  - [ ] Page title: "Модерація відгуків"
  - [ ] tRPC query `admin.moderation.getReportedReviews`:
    ```typescript
    getReportedReviews: adminProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch review_reports with status = 'pending'
        // Join reviews, reviewer user, seller user
        // Sort by created_at asc
      });
    ```
  - [ ] Table: review text (truncated to 100 chars), reviewer, seller, report reason, date

- [ ] **Task 8: Review Moderation Actions** (AC: #8)
  - [ ] tRPC mutations:
    - `dismissReviewReport`: mark report resolved, review stays
    - `hideReview`: set `is_visible = false`, recalculate seller rating
    - `deleteReview`: soft delete, recalculate seller rating
  - [ ] Rating recalculation:

    ```typescript
    async function recalculateSellerRating(sellerId: string) {
      const result = await db
        .select({
          avgRating: avg(reviews.rating),
          count: count(),
        })
        .from(reviews)
        .where(
          and(
            eq(reviews.sellerId, sellerId),
            eq(reviews.isVisible, true),
            isNull(reviews.deletedAt)
          )
        );

      await db
        .update(sellerProfiles)
        .set({
          averageRating: result[0]?.avgRating ?? 0,
          reviewCount: result[0]?.count ?? 0,
        })
        .where(eq(sellerProfiles.userId, sellerId));
    }
    ```

- [ ] **Task 9: Fragrance Catalog Requests** (AC: #9)
  - [ ] Create `src/app/(admin)/catalog/requests/page.tsx`
  - [ ] Page title: "Запити на додавання парфумів"
  - [ ] tRPC query `admin.catalog.getPendingRequests`:
    ```typescript
    getPendingRequests: adminProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
          limit: z.number().int().min(1).max(50).default(20),
        })
      )
      .query(async ({ ctx, input }) => {
        // Fetch fragrance_requests where status = 'pending'
        // Join requesting seller
        // Sort by created_at asc
      });
    ```
  - [ ] Table: fragrance name, brand, requested by (seller name), date
  - [ ] Actions per row:
    - "Схвалити" → dialog to confirm/edit fragrance details → create `master_fragrances` record → notify seller Telegram "✅ Парфум '{name}' додано до каталогу!"
    - "Відхилити" → reason dialog → update request status → notify seller
    - "Об'єднати" → search existing master fragrances → select match → link request to existing → notify seller "ℹ️ Парфум '{name}' вже є в каталозі як '{existingName}'"

- [ ] **Task 10: Approve Fragrance Request** (AC: #9)
  - [ ] tRPC mutation `admin.catalog.approveRequest`:
    ```typescript
    approveRequest: adminProcedure
      .input(
        z.object({
          requestId: z.string().uuid(),
          fragranceName: z.string().min(2),
          brandName: z.string().min(2),
          // Optional overrides for admin to correct details
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Fetch request
        // 2. Create master_fragrances record
        // 3. Update request: status = 'approved', master_fragrance_id = new ID
        // 4. Telegram to seller
      });
    ```

- [ ] **Task 11: Merge Fragrance Request** (AC: #9)
  - [ ] "Об'єднати" action opens search dialog
  - [ ] Search existing `master_fragrances` by name (autocomplete)
  - [ ] tRPC mutation `admin.catalog.mergeRequest`:
    ```typescript
    mergeRequest: adminProcedure
      .input(
        z.object({
          requestId: z.string().uuid(),
          existingFragranceId: z.string().uuid(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // 1. Update request: status = 'merged', master_fragrance_id = existingFragranceId
        // 2. Notify seller that fragrance already exists
      });
    ```

- [ ] **Task 12: Moderation Counts for Sidebar** (AC: #10)
  - [ ] tRPC query `admin.moderation.getCounts`:

    ```typescript
    getCounts: adminProcedure.query(async ({ ctx }) => {
      const [
        pendingVerifications,
        flaggedListings,
        reportedReviews,
        catalogRequests,
      ] = await Promise.all([
        db
          .select({ count: count() })
          .from(sellerProfiles)
          .where(eq(sellerProfiles.verificationStatus, "pending")),
        db
          .select({ count: count() })
          .from(listingReports)
          .where(eq(listingReports.status, "pending")),
        db
          .select({ count: count() })
          .from(reviewReports)
          .where(eq(reviewReports.status, "pending")),
        db
          .select({ count: count() })
          .from(fragranceRequests)
          .where(eq(fragranceRequests.status, "pending")),
      ]);

      return {
        pendingVerifications: pendingVerifications[0]?.count ?? 0,
        flaggedListings: flaggedListings[0]?.count ?? 0,
        reportedReviews: reportedReviews[0]?.count ?? 0,
        catalogRequests: catalogRequests[0]?.count ?? 0,
      };
    });
    ```

  - [ ] Update `AdminSidebar` from Story 9.1 to show badge counts:
    ```typescript
    <SidebarItem href="/admin/sellers/verification" badge={counts.pendingVerifications}>
      Верифікація
    </SidebarItem>
    ```

- [ ] **Task 13: Admin Moderation tRPC Router** (AC: all)
  - [ ] Create `src/server/api/routers/admin/moderation.ts`
  - [ ] Create `src/server/api/routers/admin/sellers.ts`
  - [ ] Create `src/server/api/routers/admin/catalog.ts`
  - [ ] Register all under `admin.*` namespace

- [ ] **Task 14: Verification** (AC: all)
  - [ ] Verification queue shows pending sellers in FIFO order
  - [ ] Verification detail shows all seller info, documents, masked bank
  - [ ] Approve: is_verified set, Telegram sent
  - [ ] Reject: reason stored, email sent, seller can re-apply
  - [ ] Listings moderation: flagged listings shown, all 4 actions work
  - [ ] Reviews moderation: reported reviews shown, hide/delete recalculates rating
  - [ ] Catalog requests: approve creates master fragrance, reject notifies, merge links
  - [ ] Sidebar badge counts update correctly
  - [ ] `pnpm build` passes
  - [ ] `pnpm lint` passes

## Dev Notes

### Document Viewer Component

```typescript
// For viewing seller documents (images/PDFs)
function DocumentViewer({ documents }: { documents: { url: string; name: string; type: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {documents.map((doc) => (
        <Card key={doc.url} className="overflow-hidden">
          {doc.type.startsWith('image/') ? (
            <Dialog>
              <DialogTrigger asChild>
                <img
                  src={doc.url}
                  alt={doc.name}
                  className="aspect-video object-cover cursor-pointer hover:opacity-80"
                />
              </DialogTrigger>
              <DialogContent className="max-w-3xl">
                <img src={doc.url} alt={doc.name} className="w-full" />
              </DialogContent>
            </Dialog>
          ) : (
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-4 hover:bg-muted"
            >
              <FileText className="h-8 w-8" />
              <span className="text-sm">{doc.name}</span>
            </a>
          )}
        </Card>
      ))}
    </div>
  );
}
```

### Moderation Action Buttons Pattern

```typescript
// Reusable inline action buttons for moderation queues
function ModerationActions({
  actions,
}: {
  actions: {
    label: string;
    variant: 'default' | 'destructive' | 'outline';
    onClick: () => void;
    requiresReason?: boolean;
  }[];
}) {
  return (
    <div className="flex gap-2">
      {actions.map((action) => (
        <Button
          key={action.label}
          variant={action.variant}
          size="sm"
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
```

### Fragrance Search for Merge

```typescript
// Autocomplete search for existing master_fragrances
const [mergeSearch, setMergeSearch] = useState('');
const debouncedMergeSearch = useDebounce(mergeSearch, 300);

const { data: searchResults } = trpc.admin.catalog.searchFragrances.useQuery(
  { query: debouncedMergeSearch },
  { enabled: debouncedMergeSearch.length >= 2 },
);

// Display in a Command/Combobox pattern (shadcn Command)
<Command>
  <CommandInput
    placeholder="Пошук парфуму..."
    value={mergeSearch}
    onValueChange={setMergeSearch}
  />
  <CommandList>
    {searchResults?.map((fragrance) => (
      <CommandItem
        key={fragrance.id}
        onSelect={() => handleMerge(fragrance.id)}
      >
        {fragrance.name} — {fragrance.brand}
      </CommandItem>
    ))}
  </CommandList>
</Command>
```

### Rating Recalculation Notes

When hiding or deleting a review:

1. Update the review record first (`is_visible = false` or `deleted_at = now()`)
2. Recalculate using only visible, non-deleted reviews
3. Update `seller_profiles.average_rating` and `seller_profiles.review_count`
4. Use a transaction to ensure atomicity

```typescript
await db.transaction(async (tx) => {
  // 1. Hide review
  await tx
    .update(reviews)
    .set({ isVisible: false })
    .where(eq(reviews.id, reviewId));

  // 2. Recalculate
  const stats = await tx
    .select({
      avg: avg(reviews.rating),
      count: count(),
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.sellerId, sellerId),
        eq(reviews.isVisible, true),
        isNull(reviews.deletedAt)
      )
    );

  // 3. Update seller profile
  await tx
    .update(sellerProfiles)
    .set({
      averageRating: Math.round((stats[0]?.avg ?? 0) * 100) / 100,
      reviewCount: stats[0]?.count ?? 0,
    })
    .where(eq(sellerProfiles.userId, sellerId));
});
```

### Anti-Patterns to Avoid

1. **Never sort verification queue by anything other than FIFO** — Oldest first ensures fairness.
2. **Never show full bank account numbers** — Always mask to last 4 digits.
3. **Never hard-delete reviews** — Use soft delete (`deleted_at`) to maintain audit trail.
4. **Never forget to recalculate rating after hiding/deleting reviews** — Always use transaction.
5. **Never create duplicate master_fragrances on approve** — Check for existing similar entries first.
6. **Never process moderation actions without logging** — All admin actions should be auditable.
7. **Never allow seller to see rejection reason in admin UI** — They receive it via email only; admin UI stores it internally.

### Dependencies

- **New:** none
- **Existing:** shadcn/ui (Table, Dialog, Command, Badge, Button, Card, Tabs), tRPC, Drizzle
- **Depends on:** Story 9.1 (admin layout, sidebar, adminProcedure), Story 1.4 (seller profiles schema), Story 2.5 (fragrance requests), Story 3.2 (listings schema)

### Assumed Schema References

```typescript
// seller_profiles must have: verification_status, is_verified, verified_at, rejection_reason
// listing_reports: id, listing_id, reporter_id, reason, status, created_at
// review_reports: id, review_id, reporter_id, reason, status, created_at
// fragrance_requests: id, name, brand, requested_by, status, master_fragrance_id, created_at
// reviews: id, seller_id, buyer_id, rating, text, is_visible, deleted_at
```

### File Structure

```
src/app/(admin)/sellers/verification/page.tsx
src/app/(admin)/sellers/verification/[sellerId]/page.tsx
src/app/(admin)/moderation/listings/page.tsx
src/app/(admin)/moderation/reviews/page.tsx
src/app/(admin)/catalog/requests/page.tsx
src/server/api/routers/admin/sellers.ts
src/server/api/routers/admin/moderation.ts
src/server/api/routers/admin/catalog.ts
```

---

## Dev Agent Record

### Implementation Notes

<!-- Agent fills during implementation -->

### Deviations from Plan

<!-- Document any changes from the original story -->

### Open Issues / Follow-ups

<!-- Track items discovered during implementation -->
