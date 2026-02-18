/**
 * Upload API Route — POST /api/upload
 * Story 3.2 — AC #4, #6, #10
 *
 * Accepts multipart form data with file + listingId.
 * Validates auth, file size/type, listing ownership, image count.
 * Processes image via sharp, uploads to R2, saves to DB.
 */
import { NextRequest, NextResponse } from "next/server";
import { eq, and, count } from "drizzle-orm";

import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { listingImages, sellerListings } from "~/server/db/schema/listings";
import { processListingImage } from "~/server/lib/imageProcessing";
import { uploadToR2, generateImageKey } from "~/server/lib/r2";
import {
  validateFileSize,
  validateFileType,
  validateImageCount,
} from "~/lib/upload-constants";

export async function POST(request: NextRequest) {
  // Auth check
  const session = await auth();
  if (!session?.user || session.user.role !== "seller") {
    return NextResponse.json(
      { error: "Необхідна авторизація продавця" },
      { status: 401 },
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const listingId = formData.get("listingId") as string | null;

  if (!file || !listingId) {
    return NextResponse.json(
      { error: "Файл та ID оголошення обов'язкові" },
      { status: 400 },
    );
  }

  // Validate file size (AC #10)
  const sizeError = validateFileSize(file.size);
  if (sizeError) {
    return NextResponse.json({ error: sizeError }, { status: 413 });
  }

  // Validate file type (AC #10)
  const typeError = validateFileType(file.type);
  if (typeError) {
    return NextResponse.json({ error: typeError }, { status: 415 });
  }

  // Verify listing ownership
  const listing = await db.query.sellerListings.findFirst({
    where: and(
      eq(sellerListings.id, listingId),
      eq(sellerListings.sellerId, session.user.id),
    ),
  });
  if (!listing) {
    return NextResponse.json(
      { error: "Немає доступу до цього оголошення" },
      { status: 403 },
    );
  }

  // Validate image count (AC #10)
  const [{ value: imageCount }] = await db
    .select({ value: count() })
    .from(listingImages)
    .where(eq(listingImages.listingId, listingId));

  const countError = validateImageCount(imageCount);
  if (countError) {
    return NextResponse.json({ error: countError }, { status: 422 });
  }

  // Process image (AC #6)
  let processed: Buffer;
  let blurPlaceholder: string;
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await processListingImage(buffer);
    processed = result.processed;
    blurPlaceholder = result.blurPlaceholder;
  } catch {
    return NextResponse.json(
      { error: "Не вдалось обробити зображення" },
      { status: 500 },
    );
  }

  // Upload to R2 (AC #5)
  let url: string;
  try {
    const key = generateImageKey(listingId);
    url = await uploadToR2(key, processed, "image/webp");
  } catch {
    return NextResponse.json(
      { error: "Не вдалось завантажити зображення" },
      { status: 500 },
    );
  }

  // Save to DB
  const [image] = await db
    .insert(listingImages)
    .values({
      listingId,
      url,
      position: imageCount, // next available position
      blurPlaceholder,
    })
    .returning();

  return NextResponse.json(image);
}
