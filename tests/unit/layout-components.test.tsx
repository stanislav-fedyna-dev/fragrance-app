import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "~/components/layout/Footer";
import { MobileNav } from "~/components/layout/MobileNav";

/**
 * Layout component tests (Story 1.3, AC #6).
 *
 * Note: Header requires NextAuth Session which needs server context.
 * Header rendering is tested via integration/e2e tests (Task 6).
 * Footer and MobileNav are pure client components — tested here.
 */

// Mock next/link for test environment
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

describe("Footer (Story 1.3, AC #6)", () => {
  it("renders copyright text", () => {
    render(<Footer />);
    const year = new Date().getFullYear().toString();
    expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
    expect(screen.getByText(/fragrance/)).toBeInTheDocument();
  });

  it("renders about link", () => {
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Про нас" });
    expect(link).toHaveAttribute("href", "/about");
  });

  it("renders terms link", () => {
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Умови" });
    expect(link).toHaveAttribute("href", "/terms");
  });

  it("renders contact link", () => {
    render(<Footer />);
    const link = screen.getByRole("link", { name: "Контакти" });
    expect(link).toHaveAttribute("href", "/contact");
  });
});

describe("MobileNav (Story 1.3, Task 3)", () => {
  it("renders null (placeholder)", () => {
    const { container } = render(<MobileNav />);
    expect(container.innerHTML).toBe("");
  });
});
