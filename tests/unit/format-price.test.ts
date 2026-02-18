import { describe, it, expect } from "vitest";
import {
  formatPrice,
  formatPricePerMl,
  kopiykasToCurrency,
  hryvniasToKopiykas,
} from "~/lib/format-price";

describe("formatPrice (Story 2.1, AC #6)", () => {
  it('285000 kopiykas → "2 850 ₴"', () => {
    expect(formatPrice(285000)).toBe("2 850 ₴");
  });

  it('0 kopiykas → "0 ₴"', () => {
    expect(formatPrice(0)).toBe("0 ₴");
  });

  it('100 kopiykas → "1 ₴"', () => {
    expect(formatPrice(100)).toBe("1 ₴");
  });

  it('99 kopiykas → "0 ₴" (floors to integer UAH)', () => {
    expect(formatPrice(99)).toBe("0 ₴");
  });

  it('1000000 kopiykas → "10 000 ₴" (large number with space separator)', () => {
    expect(formatPrice(1000000)).toBe("10 000 ₴");
  });

  it("negative kopiykas handled gracefully", () => {
    expect(formatPrice(-100)).toBe("-1 ₴");
  });
});

describe("formatPricePerMl (Story 2.1, AC #6)", () => {
  it('(28500, 10) → "28.50 ₴/мл"', () => {
    expect(formatPricePerMl(28500, 10)).toBe("28.50 ₴/мл");
  });

  it("returns dash for zero volume", () => {
    expect(formatPricePerMl(10000, 0)).toBe("—");
  });

  it("returns dash for negative volume", () => {
    expect(formatPricePerMl(10000, -5)).toBe("—");
  });

  it('(100000, 100) → "10.00 ₴/мл"', () => {
    expect(formatPricePerMl(100000, 100)).toBe("10.00 ₴/мл");
  });
});

describe("kopiykasToCurrency (Story 2.1, AC #6)", () => {
  it("285000 → 2850", () => {
    expect(kopiykasToCurrency(285000)).toBe(2850);
  });

  it("0 → 0", () => {
    expect(kopiykasToCurrency(0)).toBe(0);
  });

  it("150 → 1.5", () => {
    expect(kopiykasToCurrency(150)).toBe(1.5);
  });
});

describe("hryvniasToKopiykas (Story 3.1, AC #8)", () => {
  it("3500 → 350000", () => {
    expect(hryvniasToKopiykas(3500)).toBe(350000);
  });

  it("0 → 0", () => {
    expect(hryvniasToKopiykas(0)).toBe(0);
  });

  it("1 → 100", () => {
    expect(hryvniasToKopiykas(1)).toBe(100);
  });

  it("handles fractional (2.5 → 250)", () => {
    expect(hryvniasToKopiykas(2.5)).toBe(250);
  });

  it("rounds to avoid floating point issues (19.99 → 1999)", () => {
    expect(hryvniasToKopiykas(19.99)).toBe(1999);
  });
});
