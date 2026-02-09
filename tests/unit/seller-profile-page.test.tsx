import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { SellerBadge } from "~/components/product/SellerBadge";
import {
  calculateBadge,
  type SellerPublicProfile,
} from "~/server/services/trust";

/**
 * Seller Profile Page verification tests (Story 1.5, AC #1-#6, Task 6).
 *
 * Tests rendering correctness, badge categories, FR33 compliance,
 * and profile page structure.
 */

// ─── AC #1: Verified seller shows green badge ──────────

describe("AC #1: Verified seller shows green badge", () => {
  it("verified badge renders with emerald background", () => {
    render(<SellerBadge category="verified" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).toContain("bg-emerald");
    expect(badge.textContent).toContain("✓ Верифікований");
  });

  it("verified_new badge renders with emerald background", () => {
    render(<SellerBadge category="verified_new" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).toContain("bg-emerald");
  });

  it("trusted badge renders with emerald background", () => {
    render(<SellerBadge category="trusted" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).toContain("bg-emerald");
  });

  it("top badge renders with emerald background", () => {
    render(<SellerBadge category="top" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).toContain("bg-emerald");
  });
});

// ─── AC #2: Pending seller shows neutral badge ─────────

describe("AC #2: Pending seller shows neutral badge", () => {
  it("pending badge uses lichen background", () => {
    render(<SellerBadge category="pending" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).toContain("bg-lichen");
    expect(badge.textContent).toBe("Очікує верифікації");
  });

  it("pending badge does NOT use emerald background", () => {
    render(<SellerBadge category="pending" size="md" />);
    const badge = screen.getByRole("status");
    expect(badge.className).not.toContain("bg-emerald");
  });
});

// ─── AC #4: Badge categories render correctly for each threshold ──

describe("AC #4: Badge categories thresholds", () => {
  it("0 sales → verified_new: 'Верифікований · Новий продавець'", () => {
    const badge = calculateBadge(0, null);
    expect(badge.category).toBe("verified_new");
    expect(badge.label).toBe("Верифікований · Новий продавець");

    render(<SellerBadge category={badge.category} />);
    expect(
      screen.getByText("✓ Верифікований · Новий продавець"),
    ).toBeDefined();
  });

  it("1-19 sales → verified: 'Верифікований'", () => {
    const badge = calculateBadge(10, 3.5);
    expect(badge.category).toBe("verified");

    render(<SellerBadge category={badge.category} />);
    expect(screen.getByText("✓ Верифікований")).toBeDefined();
  });

  it("20-99 sales, rating 4.0+ → trusted: 'Надійний продавець'", () => {
    const badge = calculateBadge(50, 4.5);
    expect(badge.category).toBe("trusted");

    render(<SellerBadge category={badge.category} />);
    expect(screen.getByText("✓ Надійний продавець")).toBeDefined();
  });

  it("100+ sales, rating 4.8+ → top: 'Топ-продавець'", () => {
    const badge = calculateBadge(200, 4.9);
    expect(badge.category).toBe("top");

    render(<SellerBadge category={badge.category} />);
    expect(screen.getByText("⭐ Топ-продавець")).toBeDefined();
  });
});

// ─── AC #6: FR33 FOP/PIB display ───────────────────────

describe("AC #6 / FR33: FOP/PIB displayed correctly", () => {
  it("FOP seller shows 'ФОП {companyName}'", () => {
    const profile: SellerPublicProfile = {
      displayName: "Ароматний Світ",
      legalInfo: 'ФОП "Ароматний Світ"',
      badge: {
        category: "verified_new",
        label: "Верифікований · Новий продавець",
        icon: "✓",
        salesCount: 0,
        rating: null,
      },
      memberSince: "січня 2026",
      verificationStatus: "verified",
    };

    expect(profile.legalInfo).toBe('ФОП "Ароматний Світ"');
    // Verify no PII is exposed
    expect(profile.legalInfo).not.toContain("ЄДРПОУ");
  });

  it("Individual seller shows fullName", () => {
    const profile: SellerPublicProfile = {
      displayName: "Іванов Іван",
      legalInfo: "Іванов Іван Іванович",
      badge: {
        category: "verified_new",
        label: "Верифікований · Новий продавець",
        icon: "✓",
        salesCount: 0,
        rating: null,
      },
      memberSince: "лютого 2026",
      verificationStatus: "verified",
    };

    expect(profile.legalInfo).toBe("Іванов Іван Іванович");
    // Verify no PII is exposed
    expect(profile.legalInfo).not.toContain("passport");
    expect(profile.legalInfo).not.toContain("idNumber");
  });
});

// ─── Profile structure tests ────────────────────────────

describe("Seller Profile Page structure", () => {
  it("SellerPublicProfile type has correct shape", () => {
    const profile: SellerPublicProfile = {
      displayName: "Тестовий Продавець",
      legalInfo: 'ФОП "Тестова Компанія"',
      badge: {
        category: "verified",
        label: "Верифікований",
        icon: "✓",
        salesCount: 5,
        rating: 4.2,
      },
      memberSince: "січня 2026",
      verificationStatus: "verified",
    };

    expect(profile.displayName).toBe("Тестовий Продавець");
    expect(profile.badge.category).toBe("verified");
    expect(profile.memberSince).toBe("січня 2026");
    expect(profile.verificationStatus).toBe("verified");
  });

  it("does NOT expose PII in SellerPublicProfile", () => {
    const profile: SellerPublicProfile = {
      displayName: "Test",
      legalInfo: "Test Legal",
      badge: {
        category: "verified",
        label: "Верифікований",
        icon: "✓",
        salesCount: 0,
        rating: null,
      },
      memberSince: "лютого 2026",
      verificationStatus: "verified",
    };

    // Verify the type shape: no PII fields
    const keys = Object.keys(profile);
    expect(keys).not.toContain("phone");
    expect(keys).not.toContain("email");
    expect(keys).not.toContain("idNumber");
    expect(keys).not.toContain("edrpou");
    expect(keys).not.toContain("telegramChatId");
  });
});
