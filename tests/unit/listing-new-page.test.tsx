import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

/**
 * New listing page tests (Story 3.1, AC #3).
 * Tests that the page renders correct title and breadcrumb.
 */

// Mock the CreateListingForm component
vi.mock("~/components/seller/CreateListingForm", () => ({
  CreateListingForm: () => (
    <div data-testid="create-listing-form">MockForm</div>
  ),
}));

// Dynamic import after mock
const { default: NewListingPage } = await import(
  "~/app/(seller)/listings/new/page"
);

describe("New Listing Page (Story 3.1, AC #3)", () => {
  it('renders page title "Нове оголошення"', () => {
    render(<NewListingPage />);
    expect(
      screen.getByRole("heading", { name: /нове оголошення/i }),
    ).toBeInTheDocument();
  });

  it("renders breadcrumb with link to listings", () => {
    render(<NewListingPage />);
    const breadcrumbLink = screen.getByRole("link", {
      name: /мої оголошення/i,
    });
    expect(breadcrumbLink).toBeInTheDocument();
    expect(breadcrumbLink).toHaveAttribute("href", "/listings");
  });

  it("renders CreateListingForm component", () => {
    render(<NewListingPage />);
    expect(screen.getByTestId("create-listing-form")).toBeInTheDocument();
  });
});
