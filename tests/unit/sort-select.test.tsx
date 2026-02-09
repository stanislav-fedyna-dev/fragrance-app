import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { SortSelect } from "~/components/search/SortSelect";
import { sortLabels, sortOptions } from "~/lib/catalogParams";

/**
 * SortSelect tests — Story 2.4, AC #10.
 */

const mockSetFilter = vi.fn();

vi.mock("~/hooks/useCatalogFilters", () => ({
  useCatalogFilters: () => ({
    filters: { sort: "recommended" },
    setFilter: mockSetFilter,
  }),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/catalog",
}));

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SortSelect — AC #10", () => {
  it("renders sort trigger with aria-label", () => {
    render(<SortSelect />);
    expect(screen.getByLabelText("Сортування")).toBeInTheDocument();
  });

  it("shows current sort label 'Рекомендовані' as default", () => {
    render(<SortSelect />);
    expect(screen.getByText("Рекомендовані")).toBeInTheDocument();
  });

  it("has all 6 sort options defined", () => {
    expect(sortOptions).toHaveLength(6);
    expect(sortOptions).toContain("recommended");
    expect(sortOptions).toContain("price_asc");
    expect(sortOptions).toContain("price_desc");
    expect(sortOptions).toContain("rating_desc");
    expect(sortOptions).toContain("newest");
    expect(sortOptions).toContain("price_per_ml_asc");
  });

  it("sort labels are in Ukrainian", () => {
    expect(sortLabels.recommended).toBe("Рекомендовані");
    expect(sortLabels.price_asc).toBe("Ціна ↑");
    expect(sortLabels.price_desc).toBe("Ціна ↓");
    expect(sortLabels.rating_desc).toBe("Рейтинг");
    expect(sortLabels.newest).toBe("Новинки");
    expect(sortLabels.price_per_ml_asc).toBe("₴/мл");
  });
});
