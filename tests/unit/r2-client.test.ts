/**
 * Tests for R2 storage client.
 * Story 3.2 — AC #5
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock @aws-sdk/client-s3
const sendMock = vi.fn().mockResolvedValue({});

vi.mock("@aws-sdk/client-s3", () => {
  class MockS3Client {
    send = sendMock;
    constructor() {}
  }
  return {
    S3Client: MockS3Client,
    PutObjectCommand: class { constructor(public input: any) {} },
    DeleteObjectCommand: class { constructor(public input: any) {} },
  };
});

// Mock env
vi.mock("~/env", () => ({
  env: {
    R2_ENDPOINT: "https://r2-endpoint.example.com",
    R2_ACCESS_KEY: "test-access-key",
    R2_SECRET_KEY: "test-secret-key",
    R2_BUCKET_NAME: "test-bucket",
    R2_PUBLIC_URL: "https://cdn.example.com",
  },
}));

describe("R2 Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("uploadToR2", () => {
    it("uploads buffer to R2 and returns public URL", async () => {
      const { uploadToR2 } = await import("~/server/lib/r2");

      const key = "listings/abc/test.webp";
      const body = Buffer.from("test-image-data");
      const contentType = "image/webp";

      const url = await uploadToR2(key, body, contentType);

      expect(sendMock).toHaveBeenCalledOnce();
      expect(url).toBe("https://cdn.example.com/listings/abc/test.webp");
    });
  });

  describe("deleteFromR2", () => {
    it("deletes object from R2 by key", async () => {
      const { deleteFromR2 } = await import("~/server/lib/r2");

      await deleteFromR2("listings/abc/test.webp");

      expect(sendMock).toHaveBeenCalledOnce();
    });
  });

  describe("generateImageKey", () => {
    it("generates key with listings/{listingId}/{uuid}.webp pattern", async () => {
      const { generateImageKey } = await import("~/server/lib/r2");

      const key = generateImageKey("listing-123");

      expect(key).toMatch(/^listings\/listing-123\/[0-9a-f-]+\.webp$/);
    });

    it("generates unique keys on each call", async () => {
      const { generateImageKey } = await import("~/server/lib/r2");

      const key1 = generateImageKey("listing-123");
      const key2 = generateImageKey("listing-123");

      expect(key1).not.toBe(key2);
    });
  });
});
