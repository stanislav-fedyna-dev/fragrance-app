/**
 * Tests for upload API route validation logic.
 * Story 3.2 — AC #4, #6, #10
 *
 * Tests the validation constants and error conditions.
 * Full integration tests would require mocking Next.js request/response.
 */
import { describe, it, expect } from "vitest";

describe("Upload Route Constants", () => {
  it("max file size is 5MB", async () => {
    const { MAX_FILE_SIZE } = await import("~/lib/upload-constants");
    expect(MAX_FILE_SIZE).toBe(5 * 1024 * 1024);
  });

  it("allows only JPEG, PNG, WebP formats", async () => {
    const { ALLOWED_TYPES } = await import("~/lib/upload-constants");
    expect(ALLOWED_TYPES).toContain("image/jpeg");
    expect(ALLOWED_TYPES).toContain("image/png");
    expect(ALLOWED_TYPES).toContain("image/webp");
    expect(ALLOWED_TYPES).not.toContain("application/pdf");
    expect(ALLOWED_TYPES).not.toContain("image/gif");
  });

  it("max images per listing is 5", async () => {
    const { MAX_IMAGES_PER_LISTING } = await import("~/lib/upload-constants");
    expect(MAX_IMAGES_PER_LISTING).toBe(5);
  });

  it("validateFileSize returns error for oversized files", async () => {
    const { validateFileSize, MAX_FILE_SIZE } = await import("~/lib/upload-constants");
    expect(validateFileSize(MAX_FILE_SIZE + 1)).toBe("Максимальний розмір — 5 МБ");
    expect(validateFileSize(MAX_FILE_SIZE)).toBeNull();
    expect(validateFileSize(100)).toBeNull();
  });

  it("validateFileType returns error for disallowed types", async () => {
    const { validateFileType } = await import("~/lib/upload-constants");
    expect(validateFileType("image/jpeg")).toBeNull();
    expect(validateFileType("image/png")).toBeNull();
    expect(validateFileType("image/webp")).toBeNull();
    expect(validateFileType("application/pdf")).toBe("Дозволені формати: JPG, PNG, WebP");
    expect(validateFileType("image/gif")).toBe("Дозволені формати: JPG, PNG, WebP");
  });

  it("validateImageCount returns error when at max", async () => {
    const { validateImageCount } = await import("~/lib/upload-constants");
    expect(validateImageCount(5)).toBe("Максимум 5 фото на оголошення");
    expect(validateImageCount(6)).toBe("Максимум 5 фото на оголошення");
    expect(validateImageCount(4)).toBeNull();
    expect(validateImageCount(0)).toBeNull();
  });
});
