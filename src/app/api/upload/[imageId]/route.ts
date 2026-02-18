/**
 * Image Delete API Route — DELETE /api/upload/[imageId]
 * Story 3.2 — AC #8
 *
 * Deletes an image from R2 storage and DB.
 * Re-orders remaining images to compact positions.
 */
import { NextRequest, NextResponse } from "next/server";
import { eq, and, asc } from "drizzle-orm";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { listingImages, sellerListings } from "~/server/db/schema/listings";
import { deleteFromR2 } from "~/server/lib/r2";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ imageId: string }> },
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "seller") {
    return NextResponse.json(
      { error: "Необхідна авторизація продавця" },
      { status: 401 },
    );
  }

  const { imageId } = await params;

  // Find image and verify ownership through listing → seller chain
  const image = await db.query.listingImages.findFirst({
    where: eq(listingImages.id, imageId),
    with: {
      listing: {
        columns: { sellerId: true, id: true },
      },
    },
  });

  if (!image) {
    return NextResponse.json({ error: "Фото не знайдено" }, { status: 404 });
  }

  if (image.listing.sellerId !== session.user.id) {
    return NextResponse.json(
      { error: "Немає доступу до цього оголошення" },
      { status: 403 },
    );
  }

  // Extract R2 key from URL (everything after the public URL prefix)
  const urlObj = new URL(image.url);
  const r2Key = urlObj.pathname.startsWith("/")
    ? urlObj.pathname.slice(1)
    : urlObj.pathname;

  // Delete from R2 storage
  await deleteFromR2(r2Key);

  // Delete from DB and re-order remaining images in a transaction
  await db.transaction(async (tx) => {
    await tx.delete(listingImages).where(eq(listingImages.id, imageId));

    // Re-order remaining images (compact positions: 0, 1, 2, ...)
    const remainingImages = await tx.query.listingImages.findMany({
      where: eq(listingImages.listingId, image.listing.id),
      orderBy: asc(listingImages.position),
    });

    for (let i = 0; i < remainingImages.length; i++) {
      if (remainingImages[i]!.position !== i) {
        await tx
          .update(listingImages)
          .set({ position: i })
          .where(eq(listingImages.id, remainingImages[i]!.id));
      }
    }
  });

  return NextResponse.json({ success: true });
}
