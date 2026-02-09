import { describe, it, expect } from "vitest";
import { browseCatalogSchema } from "~/lib/validators/catalog";
import { CATALOG_PAGE_SIZE } from "~/types/catalog";
import { concentrationLabels, concentrationShortLabels, genderLabels } from "~/lib/concentration";
import { formatPrice } from "~/lib/format-price";

/**
 * Catalog browse validation & utility tests (Story 2.2).
 */

describe("browseCatalogSchema (AC #1, #6)", () => {
  it("defaults page=1, perPage=24", () => {
    const result = browseCatalogSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.perPage).toBe(24);
    }
  });

  it("accepts valid page and perPage", () => {
    const result = browseCatalogSchema.safeParse({ page: 3, perPage: 36 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(3);
      expect(result.data.perPage).toBe(36);
    }
  });

  it("rejects page < 1", () => {
    const result = browseCatalogSchema.safeParse({ page: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative page", () => {
    const result = browseCatalogSchema.safeParse({ page: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects perPage < 12", () => {
    const result = browseCatalogSchema.safeParse({ perPage: 11 });
    expect(result.success).toBe(false);
  });

  it("rejects perPage > 48", () => {
    const result = browseCatalogSchema.safeParse({ perPage: 49 });
    expect(result.success).toBe(false);
  });

  it("rejects non-integer page", () => {
    const result = browseCatalogSchema.safeParse({ page: 1.5 });
    expect(result.success).toBe(false);
  });

  it("rejects non-integer perPage", () => {
    const result = browseCatalogSchema.safeParse({ perPage: 24.5 });
    expect(result.success).toBe(false);
  });

  it("accepts perPage at min boundary (12)", () => {
    const result = browseCatalogSchema.safeParse({ perPage: 12 });
    expect(result.success).toBe(true);
  });

  it("accepts perPage at max boundary (48)", () => {
    const result = browseCatalogSchema.safeParse({ perPage: 48 });
    expect(result.success).toBe(true);
  });
});

describe("CATALOG_PAGE_SIZE constant", () => {
  it("equals 24", () => {
    expect(CATALOG_PAGE_SIZE).toBe(24);
  });
});

describe("concentrationLabels (Story 2.2)", () => {
  it("maps all concentration types to full labels", () => {
    expect(concentrationLabels.edt).toBe("Eau de Toilette");
    expect(concentrationLabels.edp).toBe("Eau de Parfum");
    expect(concentrationLabels.parfum).toBe("Parfum");
    expect(concentrationLabels.cologne).toBe("Cologne");
    expect(concentrationLabels.eau_fraiche).toBe("Eau Fraîche");
  });

  it("maps all concentration types to short labels", () => {
    expect(concentrationShortLabels.edt).toBe("EDT");
    expect(concentrationShortLabels.edp).toBe("EDP");
    expect(concentrationShortLabels.parfum).toBe("Parfum");
    expect(concentrationShortLabels.cologne).toBe("Cologne");
    expect(concentrationShortLabels.eau_fraiche).toBe("Fraîche");
  });
});

describe("genderLabels (Story 2.2)", () => {
  it("maps genders to Ukrainian labels", () => {
    expect(genderLabels.masculine).toBe("Чоловічий");
    expect(genderLabels.feminine).toBe("Жіночий");
    expect(genderLabels.unisex).toBe("Унісекс");
  });
});

describe("formatPrice for catalog display (AC #3)", () => {
  it("formats kopiykas to UAH with ₴ symbol", () => {
    expect(formatPrice(285000)).toBe("2 850 ₴");
  });

  it("formats zero price", () => {
    expect(formatPrice(0)).toBe("0 ₴");
  });

  it("formats small price (under 100 UAH)", () => {
    expect(formatPrice(5000)).toBe("50 ₴");
  });

  it("formats large price", () => {
    expect(formatPrice(1500000)).toBe("15 000 ₴");
  });
});
