import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination, getPageNumbers } from "~/components/ui/Pagination";

/**
 * Pagination component tests (Story 2.2, AC #6).
 */

describe("getPageNumbers utility", () => {
  it("returns all pages when total <= 7", () => {
    expect(getPageNumbers(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageNumbers(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("adds ellipsis for large page counts", () => {
    const result = getPageNumbers(6, 13);
    expect(result).toContain("ellipsis");
    expect(result[0]).toBe(1);
    expect(result[result.length - 1]).toBe(13);
  });

  it("shows first page and last pages", () => {
    const result = getPageNumbers(1, 12);
    expect(result[0]).toBe(1);
    expect(result[result.length - 1]).toBe(12);
  });

  it("includes current page in window", () => {
    const result = getPageNumbers(7, 13);
    expect(result).toContain(6);
    expect(result).toContain(7);
    expect(result).toContain(8);
  });

  it("handles page 1 of many", () => {
    const result = getPageNumbers(1, 20);
    expect(result[0]).toBe(1);
    expect(result).toContain(2);
    expect(result[result.length - 1]).toBe(20);
  });

  it("handles last page", () => {
    const result = getPageNumbers(20, 20);
    expect(result[0]).toBe(1);
    expect(result[result.length - 1]).toBe(20);
  });

  it("returns [1] when total is 1", () => {
    expect(getPageNumbers(1, 1)).toEqual([1]);
  });
});

describe("Pagination component (AC #6)", () => {
  it("renders nothing when totalPages <= 1", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} basePath="/catalog" />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders previous and next links", () => {
    render(<Pagination currentPage={2} totalPages={5} basePath="/catalog" />);
    const links = screen.getAllByRole("link");
    const hrefs = links.map((l) => l.getAttribute("href"));
    // Should have prev link pointing to page 1
    expect(hrefs).toContain("/catalog");
    // Should have next link pointing to page 3
    expect(hrefs).toContain("/catalog?page=3");
  });

  it("disables 'Попередня' on first page", () => {
    render(<Pagination currentPage={1} totalPages={5} basePath="/catalog" />);
    const disabledPrev = screen.getAllByText("← Попередня");
    // At least one should be aria-disabled
    expect(disabledPrev.some((el) => el.getAttribute("aria-disabled") === "true")).toBe(true);
  });

  it("disables 'Наступна' on last page", () => {
    render(<Pagination currentPage={5} totalPages={5} basePath="/catalog" />);
    const disabledNext = screen.getAllByText("Наступна →");
    expect(disabledNext.some((el) => el.getAttribute("aria-disabled") === "true")).toBe(true);
  });

  it("marks current page with aria-current", () => {
    render(<Pagination currentPage={3} totalPages={5} basePath="/catalog" />);
    const currentLink = screen.getByText("3");
    expect(currentLink).toHaveAttribute("aria-current", "page");
  });

  it("page 1 links to basePath without query", () => {
    render(<Pagination currentPage={3} totalPages={5} basePath="/catalog" />);
    const page1 = screen.getByText("1");
    expect(page1).toHaveAttribute("href", "/catalog");
  });

  it("page 2+ links include ?page param", () => {
    render(<Pagination currentPage={1} totalPages={5} basePath="/catalog" />);
    const page2 = screen.getByText("2");
    expect(page2).toHaveAttribute("href", "/catalog?page=2");
  });

  it("has navigation landmark", () => {
    render(<Pagination currentPage={1} totalPages={5} basePath="/catalog" />);
    expect(screen.getByRole("navigation")).toHaveAttribute(
      "aria-label",
      "Пагінація каталогу",
    );
  });

  it("shows mobile page indicator text", () => {
    render(<Pagination currentPage={3} totalPages={12} basePath="/catalog" />);
    expect(screen.getByText("3 з 12")).toBeInTheDocument();
  });
});
