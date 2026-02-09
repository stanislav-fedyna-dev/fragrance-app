import { describe, it, expect } from "vitest";
import { searchQuerySchema } from "~/lib/validators/catalog";

/**
 * Search query schema validation tests (Story 2.3, AC #9).
 */
describe("searchQuerySchema (AC #9)", () => {
  it("accepts valid query with 2+ chars", () => {
    const result = searchQuerySchema.safeParse({ query: "Di" });
    expect(result.success).toBe(true);
  });

  it("accepts query at max length (100)", () => {
    const result = searchQuerySchema.safeParse({ query: "a".repeat(100) });
    expect(result.success).toBe(true);
  });

  it("rejects query shorter than 2 chars", () => {
    const result = searchQuerySchema.safeParse({ query: "D" });
    expect(result.success).toBe(false);
  });

  it("rejects empty query", () => {
    const result = searchQuerySchema.safeParse({ query: "" });
    expect(result.success).toBe(false);
  });

  it("rejects query longer than 100 chars", () => {
    const result = searchQuerySchema.safeParse({ query: "a".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("accepts Cyrillic query", () => {
    const result = searchQuerySchema.safeParse({ query: "Діор" });
    expect(result.success).toBe(true);
  });

  it("accepts query with special characters (validation is for length only)", () => {
    const result = searchQuerySchema.safeParse({ query: "D&G" });
    expect(result.success).toBe(true);
  });

  it("rejects missing query field", () => {
    const result = searchQuerySchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("rejects non-string query", () => {
    const result = searchQuerySchema.safeParse({ query: 123 });
    expect(result.success).toBe(false);
  });
});
