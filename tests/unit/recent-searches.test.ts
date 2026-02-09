import { describe, it, expect, beforeEach } from "vitest";
import {
  getRecentSearches,
  addRecentSearch,
  clearRecentSearches,
} from "~/lib/recent-searches";

/**
 * Recent searches localStorage utility tests (Story 2.3, AC #8).
 */

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

beforeEach(() => {
  localStorageMock.clear();
});

describe("getRecentSearches (AC #8)", () => {
  it("returns empty array when nothing stored", () => {
    expect(getRecentSearches()).toEqual([]);
  });

  it("returns stored searches", () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior", "Chanel"]),
    );
    expect(getRecentSearches()).toEqual(["Dior", "Chanel"]);
  });

  it("returns empty array on invalid JSON", () => {
    localStorageMock.setItem("recentSearches", "not json");
    expect(getRecentSearches()).toEqual([]);
  });
});

describe("addRecentSearch (AC #8)", () => {
  it("adds search to empty list", () => {
    addRecentSearch("Dior");
    expect(getRecentSearches()).toEqual(["Dior"]);
  });

  it("adds to front of list (LIFO)", () => {
    addRecentSearch("Dior");
    addRecentSearch("Chanel");
    expect(getRecentSearches()).toEqual(["Chanel", "Dior"]);
  });

  it("deduplicates (moves existing to front)", () => {
    addRecentSearch("Dior");
    addRecentSearch("Chanel");
    addRecentSearch("Dior");
    expect(getRecentSearches()).toEqual(["Dior", "Chanel"]);
  });

  it("caps at 5 items", () => {
    for (const term of ["A", "B", "C", "D", "E", "F"]) {
      addRecentSearch(term);
    }
    const recent = getRecentSearches();
    expect(recent).toHaveLength(5);
    expect(recent[0]).toBe("F");
    expect(recent[4]).toBe("B");
  });

  it("trims whitespace", () => {
    addRecentSearch("  Dior  ");
    expect(getRecentSearches()).toEqual(["Dior"]);
  });

  it("ignores empty string", () => {
    addRecentSearch("");
    expect(getRecentSearches()).toEqual([]);
  });

  it("ignores whitespace-only string", () => {
    addRecentSearch("   ");
    expect(getRecentSearches()).toEqual([]);
  });
});

describe("clearRecentSearches (AC #8)", () => {
  it("clears all stored searches", () => {
    addRecentSearch("Dior");
    addRecentSearch("Chanel");
    clearRecentSearches();
    expect(getRecentSearches()).toEqual([]);
  });

  it("does not throw when nothing stored", () => {
    expect(() => clearRecentSearches()).not.toThrow();
  });
});
