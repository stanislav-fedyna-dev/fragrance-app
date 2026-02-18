import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * FragranceSearchSelect tests (Story 3.1, AC #4).
 * Tests autocomplete search and selection of fragrance from master catalog.
 */

// Mock tRPC
const mockUseQuery = vi.fn();
vi.mock("~/trpc/react", () => ({
  api: {
    catalog: {
      search: {
        useQuery: (...args: unknown[]) => mockUseQuery(...args),
      },
    },
  },
}));

// Mock useDebounce — return value immediately for tests
vi.mock("~/hooks/useDebounce", () => ({
  useDebounce: (value: string) => value,
}));

// Mock next/image
vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    return <img {...props} />;
  },
}));

import { FragranceSearchSelect } from "~/components/seller/FragranceSearchSelect";

const mockProducts = [
  {
    id: "f1",
    name: "Sauvage",
    brand: "Dior",
    concentration: "edp",
    imageUrl: "/img/sauvage.jpg",
    hasActiveListings: false,
    minPriceKopiykas: null,
  },
  {
    id: "f2",
    name: "Bleu de Chanel",
    brand: "Chanel",
    concentration: "edt",
    imageUrl: null,
    hasActiveListings: true,
    minPriceKopiykas: 250000,
  },
];

describe("FragranceSearchSelect (Story 3.1, AC #4)", () => {
  const onSelect = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: { products: [], brands: [], suggestions: [] },
      isLoading: false,
    });
  });

  it("renders search input", () => {
    render(<FragranceSearchSelect onSelect={onSelect} />);
    expect(
      screen.getByPlaceholderText(/пошук парфуму/i),
    ).toBeInTheDocument();
  });

  it("shows autocomplete results when query >= 2 chars", async () => {
    mockUseQuery.mockReturnValue({
      data: { products: mockProducts, brands: [], suggestions: [] },
      isLoading: false,
    });

    render(<FragranceSearchSelect onSelect={onSelect} />);
    const input = screen.getByPlaceholderText(/пошук парфуму/i);

    await userEvent.type(input, "Sau");

    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    // Brand appears in the subtitle text along with concentration
    expect(screen.getByText(/Dior/)).toBeInTheDocument();
  });

  it("calls onSelect with fragrance data when result is clicked", async () => {
    mockUseQuery.mockReturnValue({
      data: { products: mockProducts, brands: [], suggestions: [] },
      isLoading: false,
    });

    render(<FragranceSearchSelect onSelect={onSelect} />);
    const input = screen.getByPlaceholderText(/пошук парфуму/i);

    await userEvent.type(input, "Sau");
    await userEvent.click(screen.getByText("Sauvage"));

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "f1",
        name: "Sauvage",
        brand: "Dior",
      }),
    );
  });

  it("shows loading state", () => {
    mockUseQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
    });

    render(<FragranceSearchSelect onSelect={onSelect} />);
    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    fireEvent.change(input, { target: { value: "Sau" } });

    expect(screen.getByText(/шукаємо/i)).toBeInTheDocument();
  });

  it("shows selected fragrance card and 'Змінити' link", () => {
    render(
      <FragranceSearchSelect
        onSelect={onSelect}
        selectedFragrance={{
          id: "f1",
          name: "Sauvage",
          brand: "Dior",
          concentration: "edp",
          imageUrl: "/img/sauvage.jpg",
        }}
      />,
    );

    expect(screen.getByText("Sauvage")).toBeInTheDocument();
    expect(screen.getByText("Dior")).toBeInTheDocument();
    expect(screen.getByText(/змінити/i)).toBeInTheDocument();
  });

  it("clears selection when 'Змінити' is clicked", async () => {
    const onClear = vi.fn();
    render(
      <FragranceSearchSelect
        onSelect={onSelect}
        selectedFragrance={{
          id: "f1",
          name: "Sauvage",
          brand: "Dior",
          concentration: "edp",
          imageUrl: null,
        }}
        onClear={onClear}
      />,
    );

    await userEvent.click(screen.getByText(/змінити/i));
    expect(onClear).toHaveBeenCalled();
  });
});
