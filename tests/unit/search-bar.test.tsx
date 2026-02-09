import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * SearchBar component tests (Story 2.3, AC #1, #2, #10).
 * We test the component in isolation by mocking tRPC.
 */

// Mock next/navigation
const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// Mock next-auth/react (Story 2.5 — useSession for role-based links)
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}));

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

// Must import AFTER mocks
const { SearchBar } = await import("~/components/search/SearchBar");

beforeEach(() => {
  vi.clearAllMocks();
  mockUseQuery.mockReturnValue({
    data: undefined,
    isLoading: false,
  });
});

describe("SearchBar (AC #1)", () => {
  it("renders search input with correct placeholder", () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText("Пошук парфумів...");
    expect(input).toBeInTheDocument();
  });

  it("renders search icon", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-label", "Пошук парфумів");
  });

  it("is hidden on mobile (md:block class)", () => {
    const { container } = render(<SearchBar />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain("hidden");
    expect(wrapper.className).toContain("md:block");
  });

  it("shows clear button when input has value", async () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText("Пошук парфумів...");
    await userEvent.type(input, "Dior");
    expect(screen.getByLabelText("Очистити пошук")).toBeInTheDocument();
  });

  it("does not show clear button when input is empty", () => {
    render(<SearchBar />);
    expect(screen.queryByLabelText("Очистити пошук")).not.toBeInTheDocument();
  });

  it("clears input when clear button clicked", async () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText(
      "Пошук парфумів...",
    ) as HTMLInputElement;
    await userEvent.type(input, "Dior");
    expect(input.value).toBe("Dior");

    await userEvent.click(screen.getByLabelText("Очистити пошук"));
    expect(input.value).toBe("");
  });
});

describe("SearchBar ARIA attributes (AC #10)", () => {
  it("has combobox role", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    expect(input).toBeInTheDocument();
  });

  it("does not show dropdown initially", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    // combobox should not be expanded when empty
    expect(input.getAttribute("aria-expanded")).not.toBe("true");
  });

  it("has aria-haspopup listbox", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-haspopup", "listbox");
  });

  it("has aria-autocomplete list", () => {
    render(<SearchBar />);
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-autocomplete", "list");
  });
});

describe("SearchBar tRPC integration (AC #2)", () => {
  it("does not call search for query < 2 chars", async () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText("Пошук парфумів...");
    await userEvent.type(input, "D");

    // useQuery is called but with enabled: false
    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({ query: expect.any(String) }),
      expect.objectContaining({ enabled: false }),
    );
  });
});
