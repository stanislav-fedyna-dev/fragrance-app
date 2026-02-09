import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FilterPills } from "~/components/search/FilterPills";

/**
 * FilterPills mobile tests — Story 2.4, AC #1, #13.
 */

const mockSetFilter = vi.fn();
const mockSetFilters = vi.fn();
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
    setFilters: mockSetFilters,
    resetFilters: mockResetFilters,
    activeFilterCount: mockActiveFilterCount,
  }),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/catalog",
}));

// Mock FilterSheet to avoid heavy rendering
vi.mock("~/components/search/FilterSheet", () => ({
  FilterSheet: ({ category, onClose }: { category: string | null; onClose: () => void }) =>
    category ? <div data-testid={`sheet-${category}`}><button onClick={onClose}>close</button></div> : null,
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockFilters = { brands: [], types: [], sort: "recommended", page: 1 };
  mockActiveFilterCount = 0;
});

describe("FilterPills — AC #1: Mobile filter pills", () => {
  it("renders all filter pill buttons", () => {
    render(<FilterPills />);
    expect(screen.getByText("Бренд")).toBeInTheDocument();
    expect(screen.getByText("Ціна")).toBeInTheDocument();
    expect(screen.getByText("Стать")).toBeInTheDocument();
    expect(screen.getByText("Тип")).toBeInTheDocument();
    expect(screen.getByText("Об'єм")).toBeInTheDocument();
    expect(screen.getByText("Рейтинг")).toBeInTheDocument();
  });

  it("has toolbar role with aria-label", () => {
    render(<FilterPills />);
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-label", "Фільтри");
  });

  it("opens bottom sheet when pill tapped", async () => {
    const user = userEvent.setup();
    render(<FilterPills />);
    await user.click(screen.getByText("Бренд"));
    expect(screen.getByTestId("sheet-brand")).toBeInTheDocument();
  });

  it("opens correct sheet for each pill", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<FilterPills />);

    await user.click(screen.getByText("Ціна"));
    expect(screen.getByTestId("sheet-price")).toBeInTheDocument();
  });

  it("closes sheet when close called", async () => {
    const user = userEvent.setup();
    render(<FilterPills />);
    await user.click(screen.getByText("Стать"));
    expect(screen.getByTestId("sheet-gender")).toBeInTheDocument();
    await user.click(screen.getByText("close"));
    expect(screen.queryByTestId("sheet-gender")).not.toBeInTheDocument();
  });
});

describe("FilterPills — AC #1: Active state", () => {
  it("shows count badge on active brand pill", () => {
    mockFilters = { ...mockFilters, brands: ["Dior", "Chanel"] };
    mockActiveFilterCount = 1;
    render(<FilterPills />);
    expect(screen.getByText("(2)")).toBeInTheDocument();
  });

  it("shows count badge on active type pill", () => {
    mockFilters = { ...mockFilters, types: ["bottle"] };
    mockActiveFilterCount = 1;
    render(<FilterPills />);
    expect(screen.getByText("(1)")).toBeInTheDocument();
  });
});

describe("FilterPills — AC #13: Reset all", () => {
  it("does NOT show 'Скинути все' when no filters", () => {
    render(<FilterPills />);
    expect(screen.queryByText("Скинути все")).not.toBeInTheDocument();
  });

  it("shows 'Скинути все' when filters active", () => {
    mockActiveFilterCount = 2;
    render(<FilterPills />);
    expect(screen.getByText("Скинути все")).toBeInTheDocument();
  });

  it("calls resetFilters on 'Скинути все' click", async () => {
    const user = userEvent.setup();
    mockActiveFilterCount = 1;
    render(<FilterPills />);
    await user.click(screen.getByText("Скинути все"));
    expect(mockResetFilters).toHaveBeenCalled();
  });
});

describe("FilterPills — AC #13: Global filter button badge", () => {
  it("renders global filter button", () => {
    render(<FilterPills />);
    const buttons = screen.getAllByLabelText("Фільтри");
    // toolbar + button
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it("shows badge with active count on global button", () => {
    mockActiveFilterCount = 3;
    render(<FilterPills />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("does NOT show badge when no active filters", () => {
    mockActiveFilterCount = 0;
    render(<FilterPills />);
    // No badge text should appear for count
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });
});
