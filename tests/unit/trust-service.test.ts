import { describe, it, expect } from "vitest";
import {
  calculateBadge,
  type SellerBadgeCategory,
  type SellerBadgeInfo,
} from "~/server/services/trust";

/**
 * Trust Service tests (Story 1.5, AC #4, #5).
 *
 * Tests the badge calculation logic (pure function)
 * and type correctness for SellerBadgeCategory.
 */

describe("calculateBadge (Story 1.5, AC #4)", () => {
  describe("verified_new category", () => {
    it("returns verified_new for 0 sales, verified seller", () => {
      const result = calculateBadge(0, null);
      expect(result.category).toBe("verified_new");
      expect(result.label).toBe("Верифікований · Новий продавець");
      expect(result.icon).toBe("✓");
      expect(result.salesCount).toBe(0);
      expect(result.rating).toBeNull();
    });

    it("returns verified_new for 0 sales with rating null", () => {
      const result = calculateBadge(0, null);
      expect(result.category).toBe("verified_new");
    });
  });

  describe("verified category", () => {
    it("returns verified for 1 sale", () => {
      const result = calculateBadge(1, null);
      expect(result.category).toBe("verified");
      expect(result.label).toBe("Верифікований");
      expect(result.icon).toBe("✓");
      expect(result.salesCount).toBe(1);
    });

    it("returns verified for 19 sales", () => {
      const result = calculateBadge(19, 3.5);
      expect(result.category).toBe("verified");
      expect(result.label).toBe("Верифікований");
    });

    it("returns verified for 19 sales even with high rating", () => {
      const result = calculateBadge(19, 5.0);
      expect(result.category).toBe("verified");
    });

    it("returns verified for 5 sales with no rating", () => {
      const result = calculateBadge(5, null);
      expect(result.category).toBe("verified");
    });
  });

  describe("trusted category", () => {
    it("returns trusted for 20 sales and rating 4.0", () => {
      const result = calculateBadge(20, 4.0);
      expect(result.category).toBe("trusted");
      expect(result.label).toBe("Надійний продавець");
      expect(result.icon).toBe("✓");
      expect(result.salesCount).toBe(20);
      expect(result.rating).toBe(4.0);
    });

    it("returns trusted for 99 sales and rating 4.5", () => {
      const result = calculateBadge(99, 4.5);
      expect(result.category).toBe("trusted");
    });

    it("does NOT return trusted for 20 sales with rating below 4.0", () => {
      const result = calculateBadge(20, 3.9);
      expect(result.category).toBe("verified");
    });

    it("does NOT return trusted for 20 sales with null rating", () => {
      const result = calculateBadge(20, null);
      expect(result.category).toBe("verified");
    });

    it("returns trusted for 50 sales and rating 4.7 (below top threshold)", () => {
      const result = calculateBadge(50, 4.7);
      expect(result.category).toBe("trusted");
    });
  });

  describe("top category", () => {
    it("returns top for 100 sales and rating 4.8", () => {
      const result = calculateBadge(100, 4.8);
      expect(result.category).toBe("top");
      expect(result.label).toBe("Топ-продавець");
      expect(result.icon).toBe("⭐");
      expect(result.salesCount).toBe(100);
      expect(result.rating).toBe(4.8);
    });

    it("returns top for 500 sales and rating 5.0", () => {
      const result = calculateBadge(500, 5.0);
      expect(result.category).toBe("top");
    });

    it("does NOT return top for 100 sales with rating 4.7", () => {
      const result = calculateBadge(100, 4.7);
      expect(result.category).toBe("trusted");
    });

    it("does NOT return top for 99 sales even with rating 5.0", () => {
      const result = calculateBadge(99, 5.0);
      expect(result.category).toBe("trusted");
    });

    it("does NOT return top for 100 sales with null rating", () => {
      const result = calculateBadge(100, null);
      expect(result.category).toBe("verified");
    });
  });

  describe("edge cases", () => {
    it("boundary: 1 sale transitions from verified_new to verified", () => {
      const zero = calculateBadge(0, null);
      const one = calculateBadge(1, null);
      expect(zero.category).toBe("verified_new");
      expect(one.category).toBe("verified");
    });

    it("boundary: 20 sales + 4.0 rating transitions to trusted", () => {
      const below = calculateBadge(19, 4.0);
      const at = calculateBadge(20, 4.0);
      expect(below.category).toBe("verified");
      expect(at.category).toBe("trusted");
    });

    it("boundary: 100 sales + 4.8 rating transitions to top", () => {
      const below = calculateBadge(99, 4.8);
      const at = calculateBadge(100, 4.8);
      expect(below.category).toBe("trusted");
      expect(at.category).toBe("top");
    });

    it("preserves salesCount and rating in output", () => {
      const result = calculateBadge(42, 4.2);
      expect(result.salesCount).toBe(42);
      expect(result.rating).toBe(4.2);
    });
  });
});

describe("SellerBadgeCategory type (Story 1.5, AC #4)", () => {
  it("supports all expected categories", () => {
    const categories: SellerBadgeCategory[] = [
      "verified_new",
      "verified",
      "trusted",
      "top",
      "pending",
    ];
    expect(categories).toHaveLength(5);
  });
});

describe("SellerBadgeInfo type (Story 1.5, AC #5)", () => {
  it("has correct shape", () => {
    const badge: SellerBadgeInfo = {
      category: "verified",
      label: "Верифікований",
      icon: "✓",
      salesCount: 5,
      rating: 4.2,
    };
    expect(badge.category).toBe("verified");
    expect(badge.label).toBe("Верифікований");
    expect(badge.icon).toBe("✓");
    expect(badge.salesCount).toBe(5);
    expect(badge.rating).toBe(4.2);
  });

  it("allows null rating", () => {
    const badge: SellerBadgeInfo = {
      category: "verified_new",
      label: "Верифікований · Новий продавець",
      icon: "✓",
      salesCount: 0,
      rating: null,
    };
    expect(badge.rating).toBeNull();
  });
});
