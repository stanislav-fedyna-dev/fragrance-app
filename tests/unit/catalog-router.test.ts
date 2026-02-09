import { describe, it, expect } from "vitest";
import {
  createFragranceSchema,
  updateFragranceSchema,
  listFragrancesSchema,
} from "~/lib/validators/catalog";

/**
 * Catalog router input validation tests (Story 2.1, AC #5).
 */

describe("createFragranceSchema (AC #5)", () => {
  it("accepts valid fragrance input", () => {
    const result = createFragranceSchema.safeParse({
      name: "Sauvage",
      brand: "Dior",
      concentration: "edp",
      gender: "masculine",
      year: 2018,
      perfumer: "François Demachy",
      description: "Свіжий аромат",
      notes: [
        { type: "top", name: "Бергамот" },
        { type: "heart", name: "Лаванда" },
        { type: "base", name: "Амброксан" },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("accepts minimal input (only required fields)", () => {
    const result = createFragranceSchema.safeParse({
      name: "Test",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
      notes: [],
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notes).toEqual([]);
    }
  });

  it("rejects empty name", () => {
    const result = createFragranceSchema.safeParse({
      name: "",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty brand", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "",
      concentration: "edt",
      gender: "unisex",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid concentration", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "invalid",
      gender: "unisex",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid gender", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "edt",
      gender: "other",
    });
    expect(result.success).toBe(false);
  });

  it("rejects year < 1900", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
      year: 1800,
    });
    expect(result.success).toBe(false);
  });

  it("rejects year > 2030", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
      year: 2031,
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid concentration values", () => {
    for (const c of ["edt", "edp", "parfum", "cologne", "eau_fraiche"]) {
      const result = createFragranceSchema.safeParse({
        name: "Test",
        brand: "Brand",
        concentration: c,
        gender: "unisex",
        notes: [],
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects note with empty name", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
      notes: [{ type: "top", name: "" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects note with invalid type", () => {
    const result = createFragranceSchema.safeParse({
      name: "Name",
      brand: "Brand",
      concentration: "edt",
      gender: "unisex",
      notes: [{ type: "middle", name: "Test" }],
    });
    expect(result.success).toBe(false);
  });
});

describe("updateFragranceSchema (AC #5)", () => {
  it("accepts partial update (concentration only)", () => {
    const result = updateFragranceSchema.safeParse({
      id: "some-uuid",
      concentration: "parfum",
    });
    expect(result.success).toBe(true);
  });

  it("accepts nullable fields", () => {
    const result = updateFragranceSchema.safeParse({
      id: "some-uuid",
      year: null,
      perfumer: null,
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing id", () => {
    const result = updateFragranceSchema.safeParse({
      concentration: "edp",
    });
    expect(result.success).toBe(false);
  });

  it("does NOT include name/brand/slug (immutable fields)", () => {
    const shape = updateFragranceSchema.shape;
    expect("name" in shape).toBe(false);
    expect("brand" in shape).toBe(false);
    expect("slug" in shape).toBe(false);
  });
});

describe("listFragrancesSchema (AC #5)", () => {
  it("defaults page=1, perPage=25", () => {
    const result = listFragrancesSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.perPage).toBe(25);
    }
  });

  it("accepts custom page and perPage", () => {
    const result = listFragrancesSchema.safeParse({ page: 3, perPage: 50 });
    expect(result.success).toBe(true);
  });

  it("rejects perPage > 100", () => {
    const result = listFragrancesSchema.safeParse({ perPage: 101 });
    expect(result.success).toBe(false);
  });

  it("rejects page < 1", () => {
    const result = listFragrancesSchema.safeParse({ page: 0 });
    expect(result.success).toBe(false);
  });

  it("accepts search string", () => {
    const result = listFragrancesSchema.safeParse({ search: "sauvage" });
    expect(result.success).toBe(true);
  });
});
