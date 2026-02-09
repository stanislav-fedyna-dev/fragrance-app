import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { CatalogCardSkeleton } from "~/components/product/CatalogCardSkeleton";
import { CatalogGridSkeleton } from "~/components/product/CatalogGridSkeleton";

/**
 * Skeleton component tests (Story 2.2, AC #8).
 */

describe("CatalogCardSkeleton (AC #8)", () => {
  it("renders grid skeleton with skeleton elements", () => {
    const { container } = render(<CatalogCardSkeleton variant="grid" />);
    const skeletons = container.querySelectorAll("[data-slot='skeleton']");
    // Should have image + brand + name line 1 + name line 2 + price = 5 skeletons
    expect(skeletons.length).toBeGreaterThanOrEqual(4);
  });

  it("renders list skeleton with skeleton elements", () => {
    const { container } = render(<CatalogCardSkeleton variant="list" />);
    const skeletons = container.querySelectorAll("[data-slot='skeleton']");
    // Image + brand + name + concentration + price = 5 skeletons
    expect(skeletons.length).toBeGreaterThanOrEqual(4);
  });
});

describe("CatalogGridSkeleton (AC #8)", () => {
  it("renders 12 skeleton items by default in grid mode", () => {
    const { container } = render(<CatalogGridSkeleton variant="grid" />);
    // Grid container should have 12 direct children
    const gridContainer = container.firstElementChild;
    expect(gridContainer?.children.length).toBe(12);
  });

  it("renders custom count of skeleton items", () => {
    const { container } = render(<CatalogGridSkeleton variant="grid" count={8} />);
    const gridContainer = container.firstElementChild;
    expect(gridContainer?.children.length).toBe(8);
  });

  it("renders list skeleton items", () => {
    const { container } = render(<CatalogGridSkeleton variant="list" count={6} />);
    const listContainer = container.firstElementChild;
    expect(listContainer?.children.length).toBe(6);
  });

  it("grid skeleton uses responsive grid classes", () => {
    const { container } = render(<CatalogGridSkeleton variant="grid" />);
    const gridContainer = container.firstElementChild;
    expect(gridContainer?.className).toContain("grid-cols-2");
  });

  it("list skeleton uses flex column layout", () => {
    const { container } = render(<CatalogGridSkeleton variant="list" />);
    const listContainer = container.firstElementChild;
    expect(listContainer?.className).toContain("flex-col");
  });
});
