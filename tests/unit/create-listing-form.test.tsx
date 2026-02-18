import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * CreateListingForm tests (Story 3.1, AC #5, #6, #7, #8, #9).
 */

// Mock tRPC
const mockMutateAsync = vi.fn();
const mockUseQuery = vi.fn();
vi.mock("~/trpc/react", () => ({
  api: {
    seller: {
      createListing: {
        useMutation: () => ({
          mutateAsync: mockMutateAsync,
          isPending: false,
        }),
      },
    },
    catalog: {
      search: {
        useQuery: (...args: unknown[]) => mockUseQuery(...args),
      },
    },
  },
}));

// Mock useDebounce
vi.mock("~/hooks/useDebounce", () => ({
  useDebounce: (value: string) => value,
}));

// Mock next/navigation
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// Mock sonner
const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();
vi.mock("sonner", () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

import { CreateListingForm } from "~/components/seller/CreateListingForm";

const mockFragrance = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Sauvage",
  brand: "Dior",
  concentration: "edp",
  imageUrl: "/img/sauvage.jpg",
};

describe("CreateListingForm (Story 3.1, AC #5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: {
        products: [
          { ...mockFragrance, hasActiveListings: false, minPriceKopiykas: null },
        ],
        brands: [],
        suggestions: [],
      },
      isLoading: false,
    });
    mockMutateAsync.mockResolvedValue({ id: "listing-1" });
  });

  it("renders fragrance search as first step", () => {
    render(<CreateListingForm />);
    expect(
      screen.getByPlaceholderText(/пошук парфуму/i),
    ).toBeInTheDocument();
  });

  it("does NOT show form fields before fragrance selected", () => {
    render(<CreateListingForm />);
    expect(screen.queryByLabelText(/тип/i)).not.toBeInTheDocument();
  });

  it("shows form fields after fragrance is selected", async () => {
    render(<CreateListingForm />);

    // Type and select fragrance
    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(input, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    // Form fields should appear
    await waitFor(() => {
      expect(screen.getByLabelText(/тип/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/стан/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/об'єм/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/ціна/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/кількість/i)).toBeInTheDocument();
    });
  });

  it('shows submit button "Створити оголошення"', async () => {
    render(<CreateListingForm />);
    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(input, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /створити оголошення/i }),
      ).toBeInTheDocument();
    });
  });
});

describe("CreateListingForm — Decant Logic (Story 3.1, AC #6)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: {
        products: [
          { ...mockFragrance, hasActiveListings: false, minPriceKopiykas: null },
        ],
        brands: [],
        suggestions: [],
      },
      isLoading: false,
    });
    mockMutateAsync.mockResolvedValue({ id: "listing-1" });
  });

  it("shows decant volume suggestions when type = decant (AC #6, Task 8)", async () => {
    render(<CreateListingForm />);

    // Select fragrance
    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(input, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    // Select decant type
    await waitFor(() => {
      expect(screen.getByLabelText(/тип/i)).toBeInTheDocument();
    });
    await userEvent.selectOptions(screen.getByLabelText(/тип/i), "decant");

    // Common volume buttons should appear — use getAllByRole to handle partial matches
    await waitFor(() => {
      const buttons = screen.getAllByRole("button");
      const volumeButtons = buttons.filter((btn) =>
        /^\d+\s*мл$/.test(btn.textContent?.trim() ?? ""),
      );
      expect(volumeButtons.length).toBeGreaterThanOrEqual(6); // 2,3,5,10,15,20
      expect(
        volumeButtons.some((btn) => btn.textContent?.trim() === "10 мл"),
      ).toBe(true);
    });
  });
});

describe("CreateListingForm — Used Item Logic (Story 3.1, AC #7)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: {
        products: [
          { ...mockFragrance, hasActiveListings: false, minPriceKopiykas: null },
        ],
        brands: [],
        suggestions: [],
      },
      isLoading: false,
    });
    mockMutateAsync.mockResolvedValue({ id: "listing-1" });
  });

  it("shows remainingMl field when condition = used", async () => {
    render(<CreateListingForm />);

    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(input, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    await waitFor(() => {
      expect(screen.getByLabelText(/стан/i)).toBeInTheDocument();
    });
    await userEvent.selectOptions(screen.getByLabelText(/стан/i), "used");

    await waitFor(() => {
      expect(screen.getByLabelText(/залишилось/i)).toBeInTheDocument();
    });
  });
});

describe("CreateListingForm — Price (Story 3.1, AC #8)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: {
        products: [
          { ...mockFragrance, hasActiveListings: false, minPriceKopiykas: null },
        ],
        brands: [],
        suggestions: [],
      },
      isLoading: false,
    });
    mockMutateAsync.mockResolvedValue({ id: "listing-1" });
  });

  it("displays ₴ symbol near price input", async () => {
    render(<CreateListingForm />);

    const input = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(input, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    await waitFor(() => {
      expect(screen.getByText("₴")).toBeInTheDocument();
    });
  });
});

describe("CreateListingForm — Submission (Story 3.1, AC #9)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseQuery.mockReturnValue({
      data: {
        products: [
          { ...mockFragrance, hasActiveListings: false, minPriceKopiykas: null },
        ],
        brands: [],
        suggestions: [],
      },
      isLoading: false,
    });
    mockMutateAsync.mockResolvedValue({ id: "listing-1" });
  });

  it("submits form with correct data and redirects on success", async () => {
    const { container } = render(<CreateListingForm />);

    // Select fragrance
    const searchInput = screen.getByPlaceholderText(/пошук парфуму/i);
    await userEvent.type(searchInput, "Sau");
    await waitFor(() => {
      expect(screen.getByText("Sauvage")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("Sauvage"));

    // Verify fragrance card is shown (selected)
    await waitFor(() => {
      expect(screen.getByText(/змінити/i)).toBeInTheDocument();
    });

    // Wait for form to appear
    await waitFor(() => {
      expect(screen.getByLabelText(/об'єм/i)).toBeInTheDocument();
    });

    // Fill fields and flush React state updates
    await act(async () => {
      fireEvent.change(screen.getByLabelText(/об'єм/i), {
        target: { value: "100" },
      });
    });
    await act(async () => {
      fireEvent.change(screen.getByLabelText(/ціна/i), {
        target: { value: "3500" },
      });
    });

    // Submit form
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: /створити оголошення/i }),
      );
    });

    // Check for validation errors (toast.error = Zod failed)
    await waitFor(
      () => {
        const mutationCalled = mockMutateAsync.mock.calls.length > 0;
        const errorCalled = mockToastError.mock.calls.length > 0;
        // Either mutation was called (success) or toast.error was called (validation failed)
        expect(mutationCalled || errorCalled).toBe(true);
      },
      { timeout: 3000 },
    );

    // If validation failed, log the error for debugging
    if (mockToastError.mock.calls.length > 0) {
      const errorMsg = mockToastError.mock.calls[0]?.[0];
      throw new Error(`Form validation failed: ${errorMsg}`);
    }

    expect(mockMutateAsync).toHaveBeenCalled();

    // Verify mutation was called with correct price conversion
    const callArgs = mockMutateAsync.mock.calls[0]?.[0] as Record<
      string,
      unknown
    >;
    expect(callArgs).toBeDefined();
    expect(callArgs.fragranceId).toBe("550e8400-e29b-41d4-a716-446655440000");
    expect(callArgs.type).toBe("bottle");
    expect(callArgs.condition).toBe("new");
    expect(callArgs.volumeMl).toBe(100);
    expect(callArgs.price).toBe(350000); // 3500₴ → 350000 kopiykas
    expect(callArgs.quantity).toBe(1);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
    });
  });
});
