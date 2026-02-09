import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CatalogCard } from "~/components/product/CatalogCard";
import type { CatalogItem } from "~/types/catalog";

/**
 * CatalogCard component tests (Story 2.2, AC #2, #3, #4, #7).
 */

const baseMock: CatalogItem = {
  id: "1",
  name: "Sauvage Eau de Parfum",
  brand: "Dior",
  slug: "dior-sauvage-edp",
  concentration: "edp",
  gender: "masculine",
  imageUrl: null,
  year: 2018,
  lowestPrice: null,
  sellerCount: 0,
  hasListings: false,
};

const withPriceMock: CatalogItem = {
  ...baseMock,
  id: "2",
  lowestPrice: 285000,
  sellerCount: 3,
  hasListings: true,
};

describe("CatalogCard — Grid variant (AC #3)", () => {
  it("renders brand in uppercase", () => {
    render(<CatalogCard fragrance={baseMock} variant="grid" />);
    expect(screen.getByText("Dior")).toBeInTheDocument();
  });

  it("renders fragrance name", () => {
    render(<CatalogCard fragrance={baseMock} variant="grid" />);
    expect(screen.getByText("Sauvage Eau de Parfum")).toBeInTheDocument();
  });

  it("shows 'Скоро в продажу' when no listings (AC #7)", () => {
    render(<CatalogCard fragrance={baseMock} variant="grid" />);
    expect(screen.getByText("Скоро в продажу")).toBeInTheDocument();
  });

  it("shows formatted price when listings exist", () => {
    render(<CatalogCard fragrance={withPriceMock} variant="grid" />);
    expect(screen.getByText("2 850 ₴")).toBeInTheDocument();
  });

  it("wraps card in link to slug", () => {
    render(<CatalogCard fragrance={baseMock} variant="grid" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/dior-sauvage-edp");
  });

  it("shows placeholder when no image", () => {
    render(<CatalogCard fragrance={baseMock} variant="grid" />);
    expect(screen.getByText("🌿")).toBeInTheDocument();
  });
});

describe("CatalogCard — List variant (AC #4)", () => {
  it("renders brand in uppercase", () => {
    render(<CatalogCard fragrance={baseMock} variant="list" />);
    expect(screen.getByText("Dior")).toBeInTheDocument();
  });

  it("renders fragrance name", () => {
    render(<CatalogCard fragrance={baseMock} variant="list" />);
    expect(screen.getByText("Sauvage Eau de Parfum")).toBeInTheDocument();
  });

  it("shows concentration short label and gender", () => {
    render(<CatalogCard fragrance={baseMock} variant="list" />);
    expect(screen.getByText("EDP · Чоловічий")).toBeInTheDocument();
  });

  it("shows 'Скоро в продажу' when no listings (AC #7)", () => {
    render(<CatalogCard fragrance={baseMock} variant="list" />);
    expect(screen.getByText("Скоро в продажу")).toBeInTheDocument();
  });

  it("shows formatted price when listings exist", () => {
    render(<CatalogCard fragrance={withPriceMock} variant="list" />);
    expect(screen.getByText("2 850 ₴")).toBeInTheDocument();
  });

  it("wraps card in link to slug", () => {
    render(<CatalogCard fragrance={baseMock} variant="list" />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/dior-sauvage-edp");
  });

  it("shows feminine gender label", () => {
    const feminine: CatalogItem = { ...baseMock, gender: "feminine", concentration: "edt" };
    render(<CatalogCard fragrance={feminine} variant="list" />);
    expect(screen.getByText("EDT · Жіночий")).toBeInTheDocument();
  });

  it("shows unisex gender label", () => {
    const unisex: CatalogItem = { ...baseMock, gender: "unisex", concentration: "parfum" };
    render(<CatalogCard fragrance={unisex} variant="list" />);
    expect(screen.getByText("Parfum · Унісекс")).toBeInTheDocument();
  });
});
