import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ForbiddenPage from "~/app/forbidden/page";

// Mock next/link
vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("Forbidden Page (Story 1.3, AC #2-4)", () => {
  it('renders "Доступ заборонено" heading', () => {
    render(<ForbiddenPage />);
    expect(
      screen.getByRole("heading", { name: /доступ заборонено/i }),
    ).toBeInTheDocument();
  });

  it("renders link to home page", () => {
    render(<ForbiddenPage />);
    const link = screen.getByRole("link", { name: /на головну/i });
    expect(link).toHaveAttribute("href", "/");
  });

  it("renders explanation text", () => {
    render(<ForbiddenPage />);
    expect(screen.getByText(/немає прав/i)).toBeInTheDocument();
  });
});
