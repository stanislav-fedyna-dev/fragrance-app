import { describe, it, expect } from "vitest";
import { sanitizeSearchInput, buildTsQuery } from "~/lib/search-utils";

/**
 * Search utility tests (Story 2.3, AC #4).
 */
describe("sanitizeSearchInput", () => {
  it("keeps Latin characters", () => {
    expect(sanitizeSearchInput("Dior Sauvage")).toBe("Dior Sauvage");
  });

  it("keeps Cyrillic characters", () => {
    expect(sanitizeSearchInput("Діор Саваж")).toBe("Діор Саваж");
  });

  it("keeps digits", () => {
    expect(sanitizeSearchInput("Chanel No 5")).toBe("Chanel No 5");
  });

  it("strips FTS special characters (& | ! : * \\)", () => {
    expect(sanitizeSearchInput("Dior & Sauvage | test")).toBe(
      "Dior  Sauvage  test",
    );
  });

  it("strips parentheses and brackets", () => {
    expect(sanitizeSearchInput("Dior (Sauvage) [EDP]")).toBe(
      "Dior Sauvage EDP",
    );
  });

  it("keeps hyphens and apostrophes", () => {
    expect(sanitizeSearchInput("Yves Saint-Laurent")).toBe(
      "Yves Saint-Laurent",
    );
    expect(sanitizeSearchInput("L'eau d'Issey")).toBe("L'eau d'Issey");
  });

  it("trims whitespace", () => {
    expect(sanitizeSearchInput("  Dior  ")).toBe("Dior");
  });

  it("returns empty string for only special chars", () => {
    expect(sanitizeSearchInput("!@#$%^&*()")).toBe("");
  });

  it("handles mixed Latin and Cyrillic", () => {
    expect(sanitizeSearchInput("Dior Діор")).toBe("Dior Діор");
  });

  it("handles Ukrainian special letters", () => {
    expect(sanitizeSearchInput("їжак єнот ґава")).toBe("їжак єнот ґава");
  });
});

describe("buildTsQuery", () => {
  it("creates single-term prefix query", () => {
    expect(buildTsQuery("dior")).toBe("dior:*");
  });

  it("creates multi-term AND prefix query", () => {
    expect(buildTsQuery("dior sauvage")).toBe("dior:* & sauvage:*");
  });

  it("handles extra whitespace", () => {
    expect(buildTsQuery("dior   sauvage")).toBe("dior:* & sauvage:*");
  });

  it("returns empty string for empty input", () => {
    expect(buildTsQuery("")).toBe("");
  });

  it("returns empty string for whitespace-only input", () => {
    expect(buildTsQuery("   ")).toBe("");
  });

  it("handles Cyrillic terms", () => {
    expect(buildTsQuery("Діор Саваж")).toBe("Діор:* & Саваж:*");
  });
});
