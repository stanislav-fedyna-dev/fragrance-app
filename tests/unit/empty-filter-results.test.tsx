import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmptyFilterResults } from "~/components/search/EmptyFilterResults";

/**
 * EmptyFilterResults tests — Story 2.4, AC #12.
 */

const mockResetFilters = vi.fn();

vi.mock("~/hooks/useCatalogFilters", () => ({
  useCatalogFilters: () => ({
    resetFilters: mockResetFilters,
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

describe("EmptyFilterResults — AC #12", () => {
  it("renders 'За вашим запитом нічого не знайдено' heading", () => {
    render(<EmptyFilterResults />);
    expect(
      screen.getByText("За вашим запитом нічого не знайдено"),
    ).toBeInTheDocument();
  });

  it("renders suggestion text", () => {
    render(<EmptyFilterResults />);
    expect(
      screen.getByText("Спробуйте змінити фільтри або скиньте їх"),
    ).toBeInTheDocument();
  });

  it("renders 'Скинути фільтри' CTA button", () => {
    render(<EmptyFilterResults />);
    expect(
      screen.getByRole("button", { name: "Скинути фільтри" }),
    ).toBeInTheDocument();
  });

  it("calls resetFilters on CTA click", async () => {
    const user = userEvent.setup();
    render(<EmptyFilterResults />);
    await user.click(screen.getByRole("button", { name: "Скинути фільтри" }));
    expect(mockResetFilters).toHaveBeenCalledOnce();
  });
});
