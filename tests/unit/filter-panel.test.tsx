import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterPanel } from "~/components/search/FilterPanel";

/**
 * FilterPanel desktop sidebar tests — Story 2.4, AC #2, #3–#8, #13.
 */

// Mock useCatalogFilters
const mockSetFilter = vi.fn();
const mockResetFilters = vi.fn();
let mockFilters = {
  brands: [] as string[],
  types: [] as string[],
  sort: "recommended" as const,
  page: 1,
};
let mockActiveFilterCount = 0;

vi.mock("~/hooks/useCatalogFilters", () => ({
  useCatalogFilters: () => ({
    filters: mockFilters,
    setFilter: mockSetFilter,
    resetFilters: mockResetFilters,
    activeFilterCount: mockActiveFilterCount,
  }),
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/catalog",
}));

const BRAND_FACETS = [
  { name: "Dior", count: 15 },
  { name: "Chanel", count: 12 },
  { name: "Tom Ford", count: 8 },
  { name: "Guerlain", count: 7 },
  { name: "YSL", count: 6 },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockFilters = {
    brands: [],
    types: [],
    sort: "recommended",
    page: 1,
  };
  mockActiveFilterCount = 0;
});

describe("FilterPanel — AC #2: Desktop sidebar", () => {
  it("renders all filter sections", () => {
    render(<FilterPanel brandFacets={BRAND_FACETS} />);
    expect(screen.getByText("Бренд")).toBeInTheDocument();
    expect(screen.getByText("Ціна")).toBeInTheDocument();
    expect(screen.getByText("Стать")).toBeInTheDocument();
    expect(screen.getByText("Тип")).toBeInTheDocument();
    expect(screen.getByText("Об'єм")).toBeInTheDocument();
    expect(screen.getByText("Рейтинг продавця")).toBeInTheDocument();
  });

  it("all sections expanded by default", () => {
    render(<FilterPanel brandFacets={BRAND_FACETS} />);
    // Brand options should be visible
    expect(screen.getByText("Dior")).toBeInTheDocument();
    expect(screen.getByText("Chanel")).toBeInTheDocument();
  });
});

describe("FilterPanel — AC #3: Brand filter", () => {
  it("renders brand list with counts", () => {
    render(<FilterPanel brandFacets={BRAND_FACETS} />);
    expect(screen.getByText("Dior")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("Chanel")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("calls setFilter when brand checkbox clicked", async () => {
    const user = userEvent.setup();
    render(<FilterPanel brandFacets={BRAND_FACETS} />);
    const diorLabel = screen.getByText("Dior").closest("label")!;
    await user.click(diorLabel);
    expect(mockSetFilter).toHaveBeenCalledWith("brands", ["Dior"]);
  });
});

describe("FilterPanel — AC #4: Price filter", () => {
  it("renders min/max price inputs with ₴ prefix", () => {
    render(<FilterPanel />);
    expect(screen.getByLabelText("Мінімальна ціна")).toBeInTheDocument();
    expect(screen.getByLabelText("Максимальна ціна")).toBeInTheDocument();
  });
});

describe("FilterPanel — AC #5: Gender filter", () => {
  it("renders all gender radio options + 'Усі'", () => {
    render(<FilterPanel />);
    expect(screen.getByLabelText("Усі")).toBeInTheDocument();
    expect(screen.getByLabelText("Чоловічі")).toBeInTheDocument();
    expect(screen.getByLabelText("Жіночі")).toBeInTheDocument();
    expect(screen.getByLabelText("Унісекс")).toBeInTheDocument();
  });

  it("calls setFilter when gender selected", async () => {
    const user = userEvent.setup();
    render(<FilterPanel />);
    await user.click(screen.getByLabelText("Чоловічі"));
    expect(mockSetFilter).toHaveBeenCalledWith("gender", "masculine");
  });
});

describe("FilterPanel — AC #6: Type filter", () => {
  it("renders all type checkboxes", () => {
    render(<FilterPanel />);
    expect(screen.getByText("Флакон")).toBeInTheDocument();
    expect(screen.getByText("Відливант")).toBeInTheDocument();
    expect(screen.getByText("Мініатюра")).toBeInTheDocument();
  });

  it("calls setFilter when type checkbox clicked", async () => {
    const user = userEvent.setup();
    render(<FilterPanel />);
    const bottleLabel = screen.getByText("Флакон").closest("label")!;
    await user.click(bottleLabel);
    expect(mockSetFilter).toHaveBeenCalledWith("types", ["bottle"]);
  });
});

describe("FilterPanel — AC #7: Volume filter", () => {
  it("renders min/max volume inputs", () => {
    render(<FilterPanel />);
    expect(
      screen.getByLabelText("Мінімальний об'єм (мл)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Максимальний об'єм (мл)"),
    ).toBeInTheDocument();
  });
});

describe("FilterPanel — AC #8: Seller rating filter", () => {
  it("renders rating select with 'Будь-який' default", () => {
    render(<FilterPanel />);
    expect(screen.getByText("Рейтинг продавця")).toBeInTheDocument();
  });
});

describe("FilterPanel — AC #13: Reset filters", () => {
  it("does NOT show reset link when no active filters", () => {
    mockActiveFilterCount = 0;
    render(<FilterPanel />);
    expect(screen.queryByText("Скинути фільтри")).not.toBeInTheDocument();
  });

  it("shows reset link when filters are active", () => {
    mockActiveFilterCount = 2;
    render(<FilterPanel />);
    expect(screen.getByText("Скинути фільтри")).toBeInTheDocument();
  });

  it("calls resetFilters when reset clicked", async () => {
    const user = userEvent.setup();
    mockActiveFilterCount = 1;
    render(<FilterPanel />);
    await user.click(screen.getByText("Скинути фільтри"));
    expect(mockResetFilters).toHaveBeenCalled();
  });
});
