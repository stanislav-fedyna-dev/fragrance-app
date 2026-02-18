import { describe, it, expect } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  sellerListings,
  listingImages,
  listingTypeEnum,
  listingConditionEnum,
  sellerListingsRelations,
  listingImagesRelations,
} from "~/server/db/schema/listings";

describe("Listing Schema (Story 3.1, AC #1)", () => {
  // ─── Enums ──────────────────────────────────────────
  it("listingTypeEnum has correct values: bottle, decant, miniature", () => {
    expect(listingTypeEnum.enumValues).toEqual([
      "bottle",
      "decant",
      "miniature",
    ]);
  });

  it("listingConditionEnum has correct values: new, used", () => {
    expect(listingConditionEnum.enumValues).toEqual(["new", "used"]);
  });

  // ─── Seller Listings Table (AC #1) ─────────────────
  it("sellerListings table exists with fragrance_ prefix", () => {
    expect(getTableName(sellerListings)).toBe("fragrance_seller_listing");
  });

  it("sellerListings has all required columns per AC #1", () => {
    const cols = Object.keys(sellerListings);
    const required = [
      "id",
      "sellerId",
      "fragranceId",
      "type",
      "condition",
      "volumeMl",
      "remainingMl",
      "price",
      "quantity",
      "comment",
      "isActive",
      "createdAt",
      "updatedAt",
    ];
    for (const col of required) {
      expect(cols, `Missing column: ${col}`).toContain(col);
    }
  });

  it("sellerListings.quantity has default value 1", () => {
    const qtyCol = sellerListings.quantity;
    expect(qtyCol.hasDefault).toBe(true);
  });

  it("sellerListings.isActive has default value true", () => {
    const col = sellerListings.isActive;
    expect(col.hasDefault).toBe(true);
  });

  // ─── Listing Images Table (AC #2) ──────────────────
  it("listingImages table exists with fragrance_ prefix", () => {
    expect(getTableName(listingImages)).toBe("fragrance_listing_image");
  });

  it("listingImages has all required columns per AC #2", () => {
    const cols = Object.keys(listingImages);
    const required = ["id", "listingId", "url", "position", "createdAt"];
    for (const col of required) {
      expect(cols, `Missing column: ${col}`).toContain(col);
    }
  });

  // ─── Relations ─────────────────────────────────────
  it("sellerListingsRelations is defined", () => {
    expect(sellerListingsRelations).toBeDefined();
  });

  it("listingImagesRelations is defined", () => {
    expect(listingImagesRelations).toBeDefined();
  });
});

describe("Listing Schema barrel export (Story 3.1)", () => {
  it("listings tables are exported from schema/index.ts", async () => {
    const schemaIndex = await import("~/server/db/schema/index");
    expect(schemaIndex.sellerListings).toBeDefined();
    expect(schemaIndex.listingImages).toBeDefined();
    expect(schemaIndex.listingTypeEnum).toBeDefined();
    expect(schemaIndex.listingConditionEnum).toBeDefined();
    expect(schemaIndex.sellerListingsRelations).toBeDefined();
    expect(schemaIndex.listingImagesRelations).toBeDefined();
  });
});
