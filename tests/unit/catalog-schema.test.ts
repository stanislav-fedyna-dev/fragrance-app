import { describe, it, expect } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  masterFragrances,
  fragranceNotes,
  fragranceRequests,
  concentrationEnum,
  genderEnum,
  noteTypeEnum,
  requestStatusEnum,
} from "~/server/db/schema/catalog";

describe("Catalog Schema (Story 2.1, AC #1)", () => {
  // ─── Enums ──────────────────────────────────────────
  it("concentrationEnum has correct values", () => {
    expect(concentrationEnum.enumValues).toEqual([
      "edt",
      "edp",
      "parfum",
      "cologne",
      "eau_fraiche",
    ]);
  });

  it("genderEnum has correct values", () => {
    expect(genderEnum.enumValues).toEqual([
      "masculine",
      "feminine",
      "unisex",
    ]);
  });

  it("noteTypeEnum has correct values", () => {
    expect(noteTypeEnum.enumValues).toEqual(["top", "heart", "base"]);
  });

  it("requestStatusEnum has correct values", () => {
    expect(requestStatusEnum.enumValues).toEqual([
      "pending",
      "approved",
      "rejected",
    ]);
  });

  // ─── Master Fragrances Table ────────────────────────
  it("masterFragrances table exists with fragrance_ prefix", () => {
    expect(getTableName(masterFragrances)).toBe("fragrance_master_fragrance");
  });

  it("masterFragrances has all required columns", () => {
    const cols = Object.keys(masterFragrances);
    const required = [
      "id",
      "name",
      "brand",
      "slug",
      "concentration",
      "gender",
      "year",
      "perfumer",
      "description",
      "imageUrl",
      "createdAt",
      "updatedAt",
    ];
    for (const col of required) {
      expect(cols).toContain(col);
    }
  });

  it("masterFragrances slug has unique constraint", () => {
    // Drizzle marks unique via .unique() — check isUnique flag on column config
    const slugCol = masterFragrances.slug;
    expect(slugCol.isUnique).toBe(true);
  });

  // ─── Fragrance Notes Table ──────────────────────────
  it("fragranceNotes table exists with fragrance_ prefix", () => {
    expect(getTableName(fragranceNotes)).toBe("fragrance_fragrance_note");
  });

  it("fragranceNotes has required columns", () => {
    const cols = Object.keys(fragranceNotes);
    expect(cols).toContain("id");
    expect(cols).toContain("fragranceId");
    expect(cols).toContain("type");
    expect(cols).toContain("name");
  });

  // ─── Fragrance Requests Table (AC #7) ───────────────
  it("fragranceRequests table exists with fragrance_ prefix", () => {
    expect(getTableName(fragranceRequests)).toBe("fragrance_fragrance_request");
  });

  it("fragranceRequests has required columns (Story 2.5, AC #8)", () => {
    const cols = Object.keys(fragranceRequests);
    const required = [
      "id",
      "fragranceName",
      "brand",
      "concentration",
      "notes",
      "requesterSellerId",
      "status",
      "adminNotes",
      "createdAt",
      "updatedAt",
    ];
    for (const col of required) {
      expect(cols).toContain(col);
    }
  });
});

describe("Catalog Schema barrel export", () => {
  it("catalog tables are exported from schema/index.ts", async () => {
    const schemaIndex = await import("~/server/db/schema/index");
    expect(schemaIndex.masterFragrances).toBeDefined();
    expect(schemaIndex.fragranceNotes).toBeDefined();
    expect(schemaIndex.fragranceRequests).toBeDefined();
    expect(schemaIndex.concentrationEnum).toBeDefined();
    expect(schemaIndex.genderEnum).toBeDefined();
    expect(schemaIndex.noteTypeEnum).toBeDefined();
    expect(schemaIndex.requestStatusEnum).toBeDefined();
  });
});
