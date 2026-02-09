import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { SellerBadge } from "~/components/product/SellerBadge";

/**
 * SellerBadge component tests (Story 1.5, AC #1, #2, #4).
 */

describe("SellerBadge (Story 1.5, AC #1, #2, #4)", () => {
  describe("verified states (AC #1)", () => {
    it("renders verified_new badge with correct label", () => {
      render(<SellerBadge category="verified_new" />);
      expect(
        screen.getByText("✓ Верифікований · Новий продавець"),
      ).toBeDefined();
    });

    it("renders verified badge with correct label", () => {
      render(<SellerBadge category="verified" />);
      expect(screen.getByText("✓ Верифікований")).toBeDefined();
    });

    it("renders trusted badge with correct label", () => {
      render(<SellerBadge category="trusted" />);
      expect(screen.getByText("✓ Надійний продавець")).toBeDefined();
    });

    it("renders top badge with star icon", () => {
      render(<SellerBadge category="top" />);
      expect(screen.getByText("⭐ Топ-продавець")).toBeDefined();
    });
  });

  describe("pending state (AC #2)", () => {
    it("renders pending badge with neutral label", () => {
      render(<SellerBadge category="pending" />);
      expect(screen.getByText("Очікує верифікації")).toBeDefined();
    });
  });

  describe("badge categories (AC #4)", () => {
    it("renders all 5 badge categories", () => {
      const categories = [
        "verified_new",
        "verified",
        "trusted",
        "top",
        "pending",
      ] as const;

      categories.forEach((category) => {
        const { unmount } = render(<SellerBadge category={category} />);
        expect(screen.getByRole("status")).toBeDefined();
        unmount();
      });
    });
  });

  describe("size variants", () => {
    it("renders sm size by default", () => {
      render(<SellerBadge category="verified" />);
      const badge = screen.getByRole("status");
      expect(badge.className).toContain("h-6");
    });

    it("renders md size when specified", () => {
      render(<SellerBadge category="verified" size="md" />);
      const badge = screen.getByRole("status");
      expect(badge.className).toContain("h-8");
    });
  });

  describe("accessibility", () => {
    it('has role="status"', () => {
      render(<SellerBadge category="verified" />);
      expect(screen.getByRole("status")).toBeDefined();
    });

    it("has aria-label for verified seller", () => {
      render(<SellerBadge category="verified" />);
      const badge = screen.getByRole("status");
      expect(badge.getAttribute("aria-label")).toBe("Верифікований");
    });

    it("has aria-label for pending seller", () => {
      render(<SellerBadge category="pending" />);
      const badge = screen.getByRole("status");
      expect(badge.getAttribute("aria-label")).toBe("Очікує верифікації");
    });

    it("has aria-label for top seller", () => {
      render(<SellerBadge category="top" />);
      const badge = screen.getByRole("status");
      expect(badge.getAttribute("aria-label")).toBe("Топ-продавець");
    });
  });

  describe("styling", () => {
    it("verified states use emerald background classes", () => {
      render(<SellerBadge category="verified" />);
      const badge = screen.getByRole("status");
      expect(badge.className).toContain("bg-emerald");
    });

    it("pending state uses lichen background classes", () => {
      render(<SellerBadge category="pending" />);
      const badge = screen.getByRole("status");
      expect(badge.className).toContain("bg-lichen");
    });
  });
});
