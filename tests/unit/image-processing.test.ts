/**
 * Tests for image processing utility.
 * Story 3.2 — AC #6
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock sharp with chainable API
const mockToBuffer = vi.fn();
const mockMetadata = vi.fn();
const mockWebp = vi.fn();
const mockResize = vi.fn();

const createSharpChain = () => ({
  resize: mockResize.mockReturnThis(),
  webp: mockWebp.mockReturnThis(),
  toBuffer: mockToBuffer,
  metadata: mockMetadata,
});

vi.mock("sharp", () => ({
  default: vi.fn(() => createSharpChain()),
}));

describe("Image Processing", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Default: processed image returns a buffer
    mockToBuffer
      .mockResolvedValueOnce(Buffer.from("processed-webp")) // main image
      .mockResolvedValueOnce(Buffer.from("blur-tiny")); // blur placeholder

    // Metadata for processed image
    mockMetadata.mockResolvedValue({ width: 800, height: 600 });
  });

  it("resizes to max 1200px width without enlargement", async () => {
    const { processListingImage } = await import("~/server/lib/imageProcessing");
    const input = Buffer.from("fake-image");

    await processListingImage(input);

    expect(mockResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 1200, withoutEnlargement: true }),
    );
  });

  it("converts to WebP with quality 80", async () => {
    const { processListingImage } = await import("~/server/lib/imageProcessing");
    const input = Buffer.from("fake-image");

    await processListingImage(input);

    expect(mockWebp).toHaveBeenCalledWith(expect.objectContaining({ quality: 80 }));
  });

  it("generates blur placeholder as base64 data URI", async () => {
    const { processListingImage } = await import("~/server/lib/imageProcessing");
    const input = Buffer.from("fake-image");

    const result = await processListingImage(input);

    expect(result.blurPlaceholder).toMatch(/^data:image\/webp;base64,/);
    // Blur resize should be 10px wide
    expect(mockResize).toHaveBeenCalledWith(expect.objectContaining({ width: 10 }));
  });

  it("returns processed buffer, blur placeholder, and dimensions", async () => {
    const { processListingImage } = await import("~/server/lib/imageProcessing");
    const input = Buffer.from("fake-image");

    const result = await processListingImage(input);

    expect(result.processed).toBeInstanceOf(Buffer);
    expect(result.blurPlaceholder).toBeDefined();
    expect(result.width).toBe(800);
    expect(result.height).toBe(600);
  });
});
