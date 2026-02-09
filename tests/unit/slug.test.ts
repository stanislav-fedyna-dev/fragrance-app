import { describe, it, expect } from "vitest";
import { generateFragranceSlug } from "~/lib/slug";

describe("generateFragranceSlug (Story 2.1, AC #3)", () => {
  it('generates slug from Latin characters: "dior-sauvage-edp"', () => {
    expect(generateFragranceSlug("Dior", "Sauvage", "edp")).toBe(
      "dior-sauvage-edp",
    );
  });

  it("generates slug from Ukrainian characters", () => {
    const slug = generateFragranceSlug(
      "Нішеві Аромати",
      "Вечірній Бріз",
      "parfum",
    );
    expect(slug).toBe("nishevi-aromaty-vechirnij-briz-parfum");
  });

  it("handles mixed Latin and special characters", () => {
    expect(generateFragranceSlug("Tom Ford", "Lost Cherry", "edp")).toBe(
      "tom-ford-lost-cherry-edp",
    );
  });

  it("handles accented characters (Hermès, Guerlain)", () => {
    const slug = generateFragranceSlug("Hermès", "Terre d'Hermès", "edt");
    // accented è → e, apostrophe stripped
    expect(slug).toMatch(/^hermes-terre-d-hermes-edt$/);
  });

  it("removes consecutive hyphens", () => {
    expect(generateFragranceSlug("Brand  ", " Name  ", "edt")).toBe(
      "brand-name-edt",
    );
  });

  it("removes leading/trailing hyphens", () => {
    expect(generateFragranceSlug(" Dior ", " Sauvage ", "edp")).toBe(
      "dior-sauvage-edp",
    );
  });

  it("handles numbers in name (No.5)", () => {
    expect(generateFragranceSlug("Chanel", "No.5", "edp")).toBe(
      "chanel-no-5-edp",
    );
  });

  it("lowercases everything", () => {
    expect(generateFragranceSlug("DIOR", "SAUVAGE", "EDP")).toBe(
      "dior-sauvage-edp",
    );
  });

  it("handles Creed Aventus correctly", () => {
    expect(generateFragranceSlug("Creed", "Aventus", "edp")).toBe(
      "creed-aventus-edp",
    );
  });

  it("handles Ukrainian ь (soft sign) — removed", () => {
    const slug = generateFragranceSlug("Тест", "Сіль", "edt");
    expect(slug).toBe("test-sil-edt");
  });
});
