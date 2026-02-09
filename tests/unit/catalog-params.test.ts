import { describe, it, expect } from "vitest";
import {
  parseCatalogParams,
  serializeCatalogParams,
  catalogFiltersSchema,
  sortOptions,
  genderOptions,
  typeOptions,
  type CatalogFilters,
} from "~/lib/catalogParams";

/**
 * catalogParams unit tests — Story 2.4, AC #9.
 */

describe("parseCatalogParams", () => {
  it("returns defaults for empty params", () => {
    const params = new URLSearchParams();
    const result = parseCatalogParams(params);
    expect(result).toEqual({
      brands: [],
      types: [],
      sort: "recommended",
      page: 1,
    });
  });

  it("parses brand as comma-separated list", () => {
    const params = new URLSearchParams("brand=Dior,Chanel");
    const result = parseCatalogParams(params);
    expect(result.brands).toEqual(["Dior", "Chanel"]);
  });

  it("parses single brand", () => {
    const params = new URLSearchParams("brand=Dior");
    const result = parseCatalogParams(params);
    expect(result.brands).toEqual(["Dior"]);
  });

  it("parses price range as kopiykas", () => {
    const params = new URLSearchParams("minPrice=50000&maxPrice=200000");
    const result = parseCatalogParams(params);
    expect(result.minPrice).toBe(50000);
    expect(result.maxPrice).toBe(200000);
  });

  it("parses gender", () => {
    const params = new URLSearchParams("gender=masculine");
    const result = parseCatalogParams(params);
    expect(result.gender).toBe("masculine");
  });

  it("parses types as comma-separated list", () => {
    const params = new URLSearchParams("type=bottle,decant");
    const result = parseCatalogParams(params);
    expect(result.types).toEqual(["bottle", "decant"]);
  });

  it("parses volume range", () => {
    const params = new URLSearchParams("minVolume=5&maxVolume=100");
    const result = parseCatalogParams(params);
    expect(result.minVolume).toBe(5);
    expect(result.maxVolume).toBe(100);
  });

  it("parses minRating", () => {
    const params = new URLSearchParams("minRating=4.5");
    const result = parseCatalogParams(params);
    expect(result.minRating).toBe(4.5);
  });

  it("parses sort option", () => {
    const params = new URLSearchParams("sort=price_asc");
    const result = parseCatalogParams(params);
    expect(result.sort).toBe("price_asc");
  });

  it("defaults sort to recommended", () => {
    const params = new URLSearchParams();
    const result = parseCatalogParams(params);
    expect(result.sort).toBe("recommended");
  });

  it("parses search query", () => {
    const params = new URLSearchParams("q=sauvage");
    const result = parseCatalogParams(params);
    expect(result.q).toBe("sauvage");
  });

  it("parses page number", () => {
    const params = new URLSearchParams("page=3");
    const result = parseCatalogParams(params);
    expect(result.page).toBe(3);
  });

  it("parses full combined URL", () => {
    const params = new URLSearchParams(
      "brand=Dior,Chanel&type=decant&minPrice=50000&sort=price_asc&page=2&q=sauvage&gender=masculine&minRating=4.5&minVolume=5&maxVolume=50",
    );
    const result = parseCatalogParams(params);
    expect(result).toEqual({
      brands: ["Dior", "Chanel"],
      types: ["decant"],
      minPrice: 50000,
      gender: "masculine",
      sort: "price_asc",
      page: 2,
      q: "sauvage",
      minRating: 4.5,
      minVolume: 5,
      maxVolume: 50,
    });
  });

  it("ignores invalid gender", () => {
    const params = new URLSearchParams("gender=invalid");
    expect(() => parseCatalogParams(params)).toThrow();
  });

  it("ignores invalid sort", () => {
    const params = new URLSearchParams("sort=invalid");
    expect(() => parseCatalogParams(params)).toThrow();
  });
});

describe("serializeCatalogParams", () => {
  it("returns empty string for defaults", () => {
    const result = serializeCatalogParams({ brands: [], types: [], sort: "recommended", page: 1 });
    expect(result).toBe("");
  });

  it("serializes brands as comma-separated", () => {
    const result = serializeCatalogParams({ brands: ["Dior", "Chanel"] });
    expect(result).toContain("brand=Dior%2CChanel");
  });

  it("serializes price range", () => {
    const result = serializeCatalogParams({ minPrice: 50000, maxPrice: 200000 });
    expect(result).toContain("minPrice=50000");
    expect(result).toContain("maxPrice=200000");
  });

  it("serializes gender", () => {
    const result = serializeCatalogParams({ gender: "feminine" });
    expect(result).toContain("gender=feminine");
  });

  it("serializes types", () => {
    const result = serializeCatalogParams({ types: ["bottle", "decant"] });
    expect(result).toContain("type=bottle%2Cdecant");
  });

  it("serializes volume range", () => {
    const result = serializeCatalogParams({ minVolume: 5, maxVolume: 100 });
    expect(result).toContain("minVolume=5");
    expect(result).toContain("maxVolume=100");
  });

  it("serializes minRating", () => {
    const result = serializeCatalogParams({ minRating: 4.5 });
    expect(result).toContain("minRating=4.5");
  });

  it("omits sort=recommended (default)", () => {
    const result = serializeCatalogParams({ sort: "recommended" });
    expect(result).not.toContain("sort=");
  });

  it("includes non-default sort", () => {
    const result = serializeCatalogParams({ sort: "price_asc" });
    expect(result).toContain("sort=price_asc");
  });

  it("omits page=1 (default)", () => {
    const result = serializeCatalogParams({ page: 1 });
    expect(result).not.toContain("page=");
  });

  it("includes page > 1", () => {
    const result = serializeCatalogParams({ page: 3 });
    expect(result).toContain("page=3");
  });

  it("serializes search query", () => {
    const result = serializeCatalogParams({ q: "sauvage" });
    expect(result).toContain("q=sauvage");
  });

  it("roundtrips: parse → serialize → parse yields same filters", () => {
    const original = new URLSearchParams(
      "brand=Dior,Chanel&type=decant&minPrice=50000&maxPrice=200000&sort=price_asc&page=2&gender=masculine&minRating=4.5&minVolume=5&maxVolume=50&q=sauvage",
    );
    const parsed = parseCatalogParams(original);
    const serialized = serializeCatalogParams(parsed);
    const reparsed = parseCatalogParams(new URLSearchParams(serialized));
    expect(reparsed).toEqual(parsed);
  });
});

describe("catalogFiltersSchema", () => {
  it("coerces string numbers", () => {
    const result = catalogFiltersSchema.parse({
      minPrice: "50000",
      maxPrice: "200000",
      page: "3",
    });
    expect(result.minPrice).toBe(50000);
    expect(result.maxPrice).toBe(200000);
    expect(result.page).toBe(3);
  });

  it("rejects negative prices", () => {
    expect(() =>
      catalogFiltersSchema.parse({ minPrice: -100 }),
    ).toThrow();
  });

  it("rejects invalid rating > 5", () => {
    expect(() =>
      catalogFiltersSchema.parse({ minRating: 6 }),
    ).toThrow();
  });

  it("validates all sort options", () => {
    for (const sort of sortOptions) {
      const result = catalogFiltersSchema.parse({ sort });
      expect(result.sort).toBe(sort);
    }
  });

  it("validates all gender options", () => {
    for (const gender of genderOptions) {
      const result = catalogFiltersSchema.parse({ gender });
      expect(result.gender).toBe(gender);
    }
  });

  it("validates all type options", () => {
    for (const type of typeOptions) {
      const result = catalogFiltersSchema.parse({ types: [type] });
      expect(result.types).toEqual([type]);
    }
  });
});
