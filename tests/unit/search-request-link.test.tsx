/**
 * Search "Not Found" request link — Story 2.5, AC #7 (Task 9).
 * Tests role-based behavior of "Запропонувати додати" link in SearchDropdown.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SearchRequestLink } from "~/components/search/SearchRequestLink";

describe("SearchRequestLink (Story 2.5, AC #7 — Task 9)", () => {
  it("renders link to seller request page when role is seller", () => {
    render(<SearchRequestLink userRole="seller" isAuthenticated={true} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/catalog/request");
    expect(screen.getByText(/запропонувати додати/i)).toBeTruthy();
  });

  it("renders tooltip text for buyer role", () => {
    render(<SearchRequestLink userRole="buyer" isAuthenticated={true} />);
    expect(screen.getByText(/тільки продавці/i)).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders link to login with callback for unauthenticated users", () => {
    render(<SearchRequestLink userRole={null} isAuthenticated={false} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      "/login?callbackUrl=%2Fcatalog%2Frequest",
    );
  });

  it("displays correct text for all states", () => {
    const { rerender } = render(
      <SearchRequestLink userRole="seller" isAuthenticated={true} />,
    );
    expect(screen.getByText(/запропонувати додати/i)).toBeTruthy();

    rerender(
      <SearchRequestLink userRole="buyer" isAuthenticated={true} />,
    );
    expect(screen.getByText(/тільки продавці/i)).toBeTruthy();

    rerender(
      <SearchRequestLink userRole={null} isAuthenticated={false} />,
    );
    expect(screen.getByText(/запропонувати додати/i)).toBeTruthy();
  });
});
