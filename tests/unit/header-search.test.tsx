import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * HeaderSearch component tests (Story 2.3, AC #1).
 */

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

// Mock next-auth/react (Story 2.5 — useSession for role-based links)
vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}));

vi.mock("~/trpc/react", () => ({
  api: {
    catalog: {
      search: {
        useQuery: () => ({ data: undefined, isLoading: false }),
      },
    },
  },
}));

const { HeaderSearch } = await import("~/components/search/HeaderSearch");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("HeaderSearch — responsive (AC #1)", () => {
  it("renders desktop SearchBar (hidden on mobile)", () => {
    const { container } = render(<HeaderSearch />);
    // SearchBar wrapper has hidden md:block
    const desktopWrapper = container.querySelector(".hidden.md\\:block");
    expect(desktopWrapper).toBeInTheDocument();
  });

  it("renders mobile search icon button (hidden on desktop)", () => {
    render(<HeaderSearch />);
    const mobileButton = screen.getByLabelText("Пошук");
    expect(mobileButton).toBeInTheDocument();
    expect(mobileButton.className).toContain("md:hidden");
  });

  it("opens mobile overlay when search icon clicked", async () => {
    render(<HeaderSearch />);
    await userEvent.click(screen.getByLabelText("Пошук"));
    // Overlay should show a search input
    const inputs = screen.getAllByPlaceholderText("Пошук парфумів...");
    // At least the mobile overlay input should be present
    expect(inputs.length).toBeGreaterThanOrEqual(1);
  });
});
