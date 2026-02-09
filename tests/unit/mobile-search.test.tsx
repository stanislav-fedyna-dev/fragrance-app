import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * MobileSearchOverlay tests (Story 2.3, AC #1, #8).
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

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();
Object.defineProperty(window, "localStorage", { value: localStorageMock });

const { MobileSearchOverlay } = await import(
  "~/components/search/MobileSearchOverlay"
);

beforeEach(() => {
  vi.clearAllMocks();
  localStorageMock.clear();
  mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });
});

describe("MobileSearchOverlay — open/close (AC #1)", () => {
  it("renders nothing when closed", () => {
    render(
      <MobileSearchOverlay open={false} onOpenChange={vi.fn()} />,
    );
    expect(
      screen.queryByPlaceholderText("Пошук парфумів..."),
    ).not.toBeInTheDocument();
  });

  it("renders search input when open", () => {
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(
      screen.getByPlaceholderText("Пошук парфумів..."),
    ).toBeInTheDocument();
  });

  it("renders back arrow button", () => {
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(screen.getByLabelText("Закрити пошук")).toBeInTheDocument();
  });

  it("calls onOpenChange(false) when back arrow clicked", async () => {
    const onOpenChange = vi.fn();
    render(
      <MobileSearchOverlay open={true} onOpenChange={onOpenChange} />,
    );
    await userEvent.click(screen.getByLabelText("Закрити пошук"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("MobileSearchOverlay — recent searches (AC #8)", () => {
  it("shows recent searches from localStorage", () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior", "Chanel"]),
    );
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(screen.getByText("Dior")).toBeInTheDocument();
    expect(screen.getByText("Chanel")).toBeInTheDocument();
  });

  it("shows 'Нещодавні пошуки' header when recent items exist", () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior"]),
    );
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(screen.getByText("Нещодавні пошуки")).toBeInTheDocument();
  });

  it("shows 'Очистити історію' link", () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior"]),
    );
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(screen.getByText("Очистити історію")).toBeInTheDocument();
  });

  it("clears recent searches when 'Очистити історію' clicked", async () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior"]),
    );
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    await userEvent.click(screen.getByText("Очистити історію"));
    expect(screen.queryByText("Dior")).not.toBeInTheDocument();
    expect(localStorageMock.getItem("recentSearches")).toBeNull();
  });

  it("fills input when recent search clicked", async () => {
    localStorageMock.setItem(
      "recentSearches",
      JSON.stringify(["Dior"]),
    );
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    await userEvent.click(screen.getByText("Dior"));
    const input = screen.getByPlaceholderText(
      "Пошук парфумів...",
    ) as HTMLInputElement;
    expect(input.value).toBe("Dior");
  });

  it("does not show recent searches section when localStorage empty", () => {
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    expect(
      screen.queryByText("Нещодавні пошуки"),
    ).not.toBeInTheDocument();
  });
});

describe("MobileSearchOverlay — clear input", () => {
  it("shows clear button when input has value", async () => {
    render(
      <MobileSearchOverlay open={true} onOpenChange={vi.fn()} />,
    );
    const input = screen.getByPlaceholderText("Пошук парфумів...");
    await userEvent.type(input, "Test");
    expect(screen.getByLabelText("Очистити пошук")).toBeInTheDocument();
  });
});
