import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock next/image (returns plain img in tests)
vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

import { SearchDropdown } from "~/components/search/SearchDropdown";
import type { ProductSearchResult, BrandSearchResult } from "~/types/search";

const mockProducts: ProductSearchResult[] = [
  {
    id: "p1",
    name: "Sauvage",
    brand: "Dior",
    concentration: "edp",
    imageUrl: null,
    hasActiveListings: true,
    minPriceKopiykas: 250000,
  },
  {
    id: "p2",
    name: "Sauvage Elixir",
    brand: "Dior",
    concentration: "parfum",
    imageUrl: null,
    hasActiveListings: false,
    minPriceKopiykas: null,
  },
];

const mockBrands: BrandSearchResult[] = [
  { id: "Dior", name: "Dior", productCount: 12 },
];

const defaultProps = {
  products: mockProducts,
  brands: mockBrands,
  query: "dior",
  isLoading: false,
  activeIndex: -1,
  onSelect: vi.fn(),
  onShowAll: vi.fn(),
};

describe("SearchDropdown — grouped results (AC #3)", () => {
  it("renders 'Парфуми' section header", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("Парфуми")).toBeInTheDocument();
  });

  it("renders 'Бренди' section header", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("Бренди")).toBeInTheDocument();
  });

  it("renders product names", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("Sauvage")).toBeInTheDocument();
    expect(screen.getByText("Sauvage Elixir")).toBeInTheDocument();
  });

  it("renders product brands", () => {
    render(<SearchDropdown {...defaultProps} />);
    // Multiple "Dior" texts (brand in products + brand section)
    const diorTexts = screen.getAllByText("Dior");
    expect(diorTexts.length).toBeGreaterThanOrEqual(2);
  });

  it("renders concentration badges", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("EDP")).toBeInTheDocument();
    expect(screen.getByText("Parfum")).toBeInTheDocument();
  });

  it("renders brand product count", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("12 парфумів")).toBeInTheDocument();
  });

  it("renders 'Показати всі результати' footer", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("Показати всі результати")).toBeInTheDocument();
  });
});

describe("SearchDropdown — no sellers state (AC #6)", () => {
  it("shows 'Немає в продажу' for products without active listings", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText(/Немає в продажу/)).toBeInTheDocument();
  });

  it("shows 'Повідомити мене' button", () => {
    render(<SearchDropdown {...defaultProps} />);
    expect(screen.getByText("Повідомити мене")).toBeInTheDocument();
  });
});

describe("SearchDropdown — not found state (AC #7)", () => {
  it("shows not found message when no results", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        products={[]}
        brands={[]}
        query="xyznonexistent"
      />,
    );
    expect(screen.getByText(/Нічого не знайдено/)).toBeInTheDocument();
  });

  it("shows 'Запропонувати додати' link", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        products={[]}
        brands={[]}
        query="xyz"
      />,
    );
    expect(
      screen.getByText("Не знайшли? Запропонувати додати"),
    ).toBeInTheDocument();
  });
});

describe("SearchDropdown — loading state (AC #2)", () => {
  it("renders skeletons during loading", () => {
    const { container } = render(
      <SearchDropdown {...defaultProps} isLoading={true} />,
    );
    const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it("does not show product names during loading", () => {
    render(<SearchDropdown {...defaultProps} isLoading={true} />);
    expect(screen.queryByText("Sauvage")).not.toBeInTheDocument();
  });
});

describe("SearchDropdown — interactions", () => {
  it("calls onSelect when product clicked", async () => {
    const onSelect = vi.fn();
    render(<SearchDropdown {...defaultProps} onSelect={onSelect} />);
    await userEvent.click(screen.getByText("Sauvage"));
    expect(onSelect).toHaveBeenCalledWith("/catalog/p1");
  });

  it("calls onShowAll when footer clicked", async () => {
    const onShowAll = vi.fn();
    render(<SearchDropdown {...defaultProps} onShowAll={onShowAll} />);
    await userEvent.click(screen.getByText("Показати всі результати"));
    expect(onShowAll).toHaveBeenCalledOnce();
  });

  it("highlights active item", () => {
    render(<SearchDropdown {...defaultProps} activeIndex={0} />);
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
  });
});

describe("SearchDropdown — suggestions (AC #7)", () => {
  it("shows suggestions when no results", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        products={[]}
        brands={[]}
        query="xyztest"
        suggestions={["Sauvage", "Savage", "Santal"]}
      />,
    );
    expect(screen.getByText("Можливо, ви шукали:")).toBeInTheDocument();
    expect(screen.getByText("Sauvage")).toBeInTheDocument();
    expect(screen.getByText("Savage")).toBeInTheDocument();
    expect(screen.getByText("Santal")).toBeInTheDocument();
  });

  it("calls onSelect when suggestion clicked", async () => {
    const onSelect = vi.fn();
    render(
      <SearchDropdown
        {...defaultProps}
        products={[]}
        brands={[]}
        query="xyz"
        suggestions={["Sauvage"]}
        onSelect={onSelect}
      />,
    );
    await userEvent.click(screen.getByText("Sauvage"));
    expect(onSelect).toHaveBeenCalledWith("/catalog?q=Sauvage");
  });

  it("does not show suggestions section when suggestions empty", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        products={[]}
        brands={[]}
        query="xyz"
        suggestions={[]}
      />,
    );
    expect(screen.queryByText("Можливо, ви шукали:")).not.toBeInTheDocument();
  });
});

describe("SearchDropdown — pluralization", () => {
  it("shows 'парфум' for count 1", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 1 }]}
      />,
    );
    expect(screen.getByText("1 парфум")).toBeInTheDocument();
  });

  it("shows 'парфуми' for count 2-4", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 3 }]}
      />,
    );
    expect(screen.getByText("3 парфуми")).toBeInTheDocument();
  });

  it("shows 'парфумів' for count 5+", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 15 }]}
      />,
    );
    expect(screen.getByText("15 парфумів")).toBeInTheDocument();
  });

  it("shows 'парфумів' for count 11 (special case)", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 11 }]}
      />,
    );
    expect(screen.getByText("11 парфумів")).toBeInTheDocument();
  });

  it("shows 'парфум' for count 21", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 21 }]}
      />,
    );
    expect(screen.getByText("21 парфум")).toBeInTheDocument();
  });

  it("shows 'парфуми' for count 22", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 22 }]}
      />,
    );
    expect(screen.getByText("22 парфуми")).toBeInTheDocument();
  });

  it("shows 'парфумів' for count 111", () => {
    render(
      <SearchDropdown
        {...defaultProps}
        brands={[{ id: "Test", name: "Test", productCount: 111 }]}
      />,
    );
    expect(screen.getByText("111 парфумів")).toBeInTheDocument();
  });
});
