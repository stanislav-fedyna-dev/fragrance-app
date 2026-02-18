/**
 * Upload validation constants and helpers.
 * Story 3.2 — AC #4, #10
 */

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGES_PER_LISTING = 5;

/** Returns error message or null if valid. */
export function validateFileSize(size: number): string | null {
  return size > MAX_FILE_SIZE ? "Максимальний розмір — 5 МБ" : null;
}

/** Returns error message or null if valid. */
export function validateFileType(type: string): string | null {
  return ALLOWED_TYPES.includes(type) ? null : "Дозволені формати: JPG, PNG, WebP";
}

/** Returns error message or null if valid. */
export function validateImageCount(currentCount: number): string | null {
  return currentCount >= MAX_IMAGES_PER_LISTING
    ? "Максимум 5 фото на оголошення"
    : null;
}
