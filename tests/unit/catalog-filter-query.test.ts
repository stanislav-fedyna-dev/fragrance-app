import { describe, it, expect } from "vitest";
import { catalogFiltersSchema } from "~/lib/catalogParams";

/**
 * Catalog filter query schema validation tests — Story 2.4, AC #3–#8, #10.
 * Tests input validation for filteredList tRPC query.
 */

describe("catalogFiltersSchema for tRPC input", () => {
  it("accepts empty input with defaults", () => {
    const result = catalogFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.brands).toEqual([]);
      expect(result.data.types).toEqual([]);
      expect(result.data.sort).toBe("recommended");
      expect(result.data.page).toBe(1);
    }
  });

  it("accepts brand filter — AC #3", () => {
    const result = catalogFiltersSchema.safeParse({
      brands: ["Dior", "Chanel", "Tom Ford"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.brands).toEqual(["Dior", "Chanel", "Tom Ford"]);
    }
  });

  it("accepts price range — AC #4", () => {
    const result = catalogFiltersSchema.safeParse({
      minPrice: 50000, // 500₴ in kopiykas
      maxPrice: 200000, // 2000₴
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.minPrice).toBe(50000);
      expect(result.data.maxPrice).toBe(200000);
    }
  });

  it("accepts gender filter — AC #5", () => {
    for (const gender of ["masculine", "feminine", "unisex"] as const) {
      const result = catalogFiltersSchema.safeParse({ gender });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid gender", () => {
    const result = catalogFiltersSchema.safeParse({ gender: "male" });
    expect(result.success).toBe(false);
  });

  it("accepts type filter — AC #6", () => {
    const result = catalogFiltersSchema.safeParse({
      types: ["bottle", "decant", "miniature"],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.types).toEqual(["bottle", "decant", "miniature"]);
    }
  });

  it("rejects invalid type", () => {
    const result = catalogFiltersSchema.safeParse({ types: ["spray"] });
    expect(result.success).toBe(false);
  });

  it("accepts volume range — AC #7", () => {
    const result = catalogFiltersSchema.safeParse({
      minVolume: 5,
      maxVolume: 100,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.minVolume).toBe(5);
      expect(result.data.maxVolume).toBe(100);
    }
  });

  it("accepts seller rating filter — AC #8", () => {
    const result = catalogFiltersSchema.safeParse({ minRating: 4.5 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.minRating).toBe(4.5);
    }
  });

  it("rejects rating > 5", () => {
    const result = catalogFiltersSchema.safeParse({ minRating: 5.1 });
    expect(result.success).toBe(false);
  });

  it("rejects rating < 0", () => {
    const result = catalogFiltersSchema.safeParse({ minRating: -1 });
    expect(result.success).toBe(false);
  });

  it("accepts all sort options — AC #10", () => {
    const sortValues = [
      "recommended",
      "price_asc",
      "price_desc",
      "rating_desc",
      "newest",
      "price_per_ml_asc",
    ] as const;
    for (const sort of sortValues) {
      const result = catalogFiltersSchema.safeParse({ sort });
      expect(result.success).toBe(true);
    }
  });

  it("rejects invalid sort", () => {
    const result = catalogFiltersSchema.safeParse({ sort: "alphabetical" });
    expect(result.success).toBe(false);
  });

  it("accepts search query combined with filters", () => {
    const result = catalogFiltersSchema.safeParse({
      q: "sauvage",
      brands: ["Dior"],
      sort: "price_asc",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe("sauvage");
      expect(result.data.brands).toEqual(["Dior"]);
    }
  });

  it("coerces string prices to numbers", () => {
    const result = catalogFiltersSchema.safeParse({
      minPrice: "50000",
      maxPrice: "200000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.minPrice).toBe(50000);
      expect(result.data.maxPrice).toBe(200000);
    }
  });

  it("rejects negative price", () => {
    const result = catalogFiltersSchema.safeParse({ minPrice: -100 });
    expect(result.success).toBe(false);
  });

  it("rejects negative volume", () => {
    const result = catalogFiltersSchema.safeParse({ minVolume: -10 });
    expect(result.success).toBe(false);
  });

  it("accepts page number", () => {
    const result = catalogFiltersSchema.safeParse({ page: 5 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(5);
    }
  });

  it("rejects page < 1", () => {
    const result = catalogFiltersSchema.safeParse({ page: 0 });
    expect(result.success).toBe(false);
  });
});
