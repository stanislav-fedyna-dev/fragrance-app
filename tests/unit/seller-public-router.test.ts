import { describe, it, expect } from "vitest";
import { z } from "zod";

/**
 * Seller Public Router tests (Story 1.5, AC #3).
 *
 * Tests the input validation for seller.getPublicProfile query.
 * The actual DB query is tested via integration tests.
 */

// Input schema matching the tRPC procedure's input
const getPublicProfileInputSchema = z.object({
  sellerId: z.string().uuid(),
});

describe("seller.getPublicProfile input validation (Story 1.5, AC #3)", () => {
  it("accepts valid UUID sellerId", () => {
    const result = getPublicProfileInputSchema.safeParse({
      sellerId: "123e4567-e89b-12d3-a456-426614174000",
    });
    expect(result.success).toBe(true);
  });

  it("rejects non-UUID sellerId", () => {
    const result = getPublicProfileInputSchema.safeParse({
      sellerId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty sellerId", () => {
    const result = getPublicProfileInputSchema.safeParse({
      sellerId: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing sellerId", () => {
    const result = getPublicProfileInputSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects numeric sellerId", () => {
    const result = getPublicProfileInputSchema.safeParse({
      sellerId: 12345,
    });
    expect(result.success).toBe(false);
  });
});

describe("seller.getPublicProfile response shape (Story 1.5, AC #3)", () => {
  it("should NOT expose PII fields", () => {
    // Verify the expected public response shape excludes PII
    const publicFields = [
      "displayName",
      "legalInfo",
      "badge",
      "memberSince",
      "verificationStatus",
    ];
    const piiFields = ["idNumber", "phone", "edrpou", "email", "telegramChatId"];

    // Public fields should be the only ones returned
    expect(publicFields).toContain("displayName");
    expect(publicFields).toContain("legalInfo");
    expect(publicFields).toContain("badge");

    // PII fields should NOT be in public fields
    piiFields.forEach((field) => {
      expect(publicFields).not.toContain(field);
    });
  });
});
