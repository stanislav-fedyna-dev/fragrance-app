/**
 * Server-side image processing for listing photos.
 * Story 3.2 — AC #6
 *
 * - Resize to max 1200px wide (preserve aspect ratio, no enlargement)
 * - Convert to WebP quality 80
 * - Generate 10px blur placeholder as base64 data URI
 */
import sharp from "sharp";

export interface ProcessedImage {
  processed: Buffer;
  blurPlaceholder: string;
  width: number;
  height: number;
}

export async function processListingImage(
  buffer: Buffer,
): Promise<ProcessedImage> {
  // Resize and convert to WebP
  const processed = await sharp(buffer)
    .resize({ width: 1200, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  // Get dimensions of processed image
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
