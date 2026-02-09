import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CatalogView } from "~/components/product/CatalogView";
import type { CatalogItem } from "~/types/catalog";

/**
 * CatalogView client wrapper tests (Story 2.2, AC #5).
 */

const mockItems: CatalogItem[] = [
  {
    id: "1",
    name: "Sauvage EDP",
    brand: "Dior",
    slug: "dior-sauvage-edp",
    concentration: "edp",
    gender: "masculine",
    imageUrl: null,
    year: 2018,
    lowestPrice: null,
    sellerCount: 0,
    hasListings: false,
  },
  {
    id: "2",
    name: "Bleu de Chanel",
    brand: "Chanel",
    slug: "chanel-bleu-edp",
    concentration: "edp",
    gender: "masculine",
    imageUrl: null,
    year: 2010,
    lowestPrice: null,
    sellerCount: 0,
    hasListings: false,
  },
];

describe("CatalogView (AC #5)", () => {
  it("renders item count", () => {
    render(<CatalogView items={mockItems} totalCount={48} />);
    expect(screen.getByText("48 ароматів")).toBeInTheDocument();
  });

  it("renders view toggle", () => {
    render(<CatalogView items={mockItems} totalCount={2} />);
    expect(screen.getByLabelText("Сітка")).toBeInTheDocument();
    expect(screen.getByLabelText("Список")).toBeInTheDocument();
  });

  it("renders all items in grid mode by default", () => {
    render(<CatalogView items={mockItems} totalCount={2} />);
    expect(screen.getByText("Sauvage EDP")).toBeInTheDocument();
    expect(screen.getByText("Bleu de Chanel")).toBeInTheDocument();
  });

  it("switches to list mode when list toggle clicked", () => {
    render(<CatalogView items={mockItems} totalCount={2} />);
    fireEvent.click(screen.getByLabelText("Список"));
    // In list mode, concentration+gender should be visible (both items are EDP · Чоловічий)
    const labels = screen.getAllByText("EDP · Чоловічий");
    expect(labels).toHaveLength(2);
  });

  it("switches back to grid mode", () => {
    render(<CatalogView items={mockItems} totalCount={2} />);
    fireEvent.click(screen.getByLabelText("Список"));
    fireEvent.click(screen.getByLabelText("Сітка"));
    // Items still visible
    expect(screen.getByText("Sauvage EDP")).toBeInTheDocument();
  });

  it("pluralizes аромат correctly for 1", () => {
    render(<CatalogView items={[mockItems[0]!]} totalCount={1} />);
    expect(screen.getByText("1 аромат")).toBeInTheDocument();
  });

  it("pluralizes аромат correctly for 3", () => {
    render(<CatalogView items={mockItems} totalCount={3} />);
    expect(screen.getByText("3 аромати")).toBeInTheDocument();
  });

  it("pluralizes аромат correctly for 5", () => {
    render(<CatalogView items={mockItems} totalCount={5} />);
    expect(screen.getByText("5 ароматів")).toBeInTheDocument();
  });

  it("pluralizes аромат correctly for 11", () => {
    render(<CatalogView items={mockItems} totalCount={11} />);
    expect(screen.getByText("11 ароматів")).toBeInTheDocument();
  });

  it("pluralizes аромат correctly for 21", () => {
    render(<CatalogView items={mockItems} totalCount={21} />);
    expect(screen.getByText("21 аромат")).toBeInTheDocument();
  });
});
