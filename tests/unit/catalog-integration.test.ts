import { describe, it, expect } from "vitest";
import {
  parseCatalogParams,
  serializeCatalogParams,
} from "~/lib/catalogParams";

/**
 * Catalog page integration tests — Story 2.4, AC #9, #11.
 * Tests URL sync roundtrip and filter preservation for pagination.
 */

describe("URL Sync — AC #9", () => {
  it("brand filter in URL: ?brand=Dior → results filtered", () => {
    const params = new URLSearchParams("brand=Dior");
    const filters = parseCatalogParams(params);
    expect(filters.brands).toEqual(["Dior"]);
  });

  it("price range in URL: ?minPrice=50000&maxPrice=200000", () => {
    const params = new URLSearchParams("minPrice=50000&maxPrice=200000");
    const filters = parseCatalogParams(params);
    expect(filters.minPrice).toBe(50000);
    expect(filters.maxPrice).toBe(200000);
  });

  it("combined filters in URL → all parsed correctly", () => {
    const params = new URLSearchParams(
      "brand=Dior,Chanel&type=decant&minPrice=50000&sort=price_asc&gender=masculine",
    );
    const filters = parseCatalogParams(params);
    expect(filters.brands).toEqual(["Dior", "Chanel"]);
    expect(filters.types).toEqual(["decant"]);
    expect(filters.minPrice).toBe(50000);
    expect(filters.sort).toBe("price_asc");
    expect(filters.gender).toBe("masculine");
  });

  it("URL → parse → serialize → URL preserves all filters", () => {
    const original =
      "brand=Dior%2CChanel&minPrice=50000&maxPrice=200000&gender=masculine&type=decant&sort=price_asc&minRating=4.5&page=2";
    const params = new URLSearchParams(original);
    const filters = parseCatalogParams(params);
    const serialized = serializeCatalogParams(filters);
    const reparsed = parseCatalogParams(new URLSearchParams(serialized));
    expect(reparsed).toEqual(filters);
  });
});

describe("Pagination with filters — AC #9", () => {
  it("pagination basePath preserves filters without page param", () => {
    const filters = parseCatalogParams(
      new URLSearchParams("brand=Dior&sort=price_asc&page=3"),
    );
    // Remove page for base path
    const paginationFilters = { ...filters };
    delete (paginationFilters as Record<string, unknown>).page;
    const baseQs = serializeCatalogParams(paginationFilters);
    expect(baseQs).toContain("brand=Dior");
    expect(baseQs).toContain("sort=price_asc");
    expect(baseQs).not.toContain("page=");
  });
});

describe("Empty params → defaults", () => {
  it("empty URL → recommended sort, page 1, no filters", () => {
    const filters = parseCatalogParams(new URLSearchParams());
    expect(filters.sort).toBe("recommended");
    expect(filters.page).toBe(1);
    expect(filters.brands).toEqual([]);
    expect(filters.types).toEqual([]);
    expect(filters.gender).toBeUndefined();
    expect(filters.minPrice).toBeUndefined();
  });
});

describe("Filter reset → clean /catalog", () => {
  it("default filters serialize to empty string", () => {
    const qs = serializeCatalogParams({
      brands: [],
      types: [],
      sort: "recommended",
      page: 1,
    });
    expect(qs).toBe("");
  });
});
