/**
 * Tests for ListingsTable component.
 * Story 3.2 — AC #1, #3
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

// Mock dependencies
vi.mock("~/trpc/react", () => ({
  api: {
    useUtils: () => ({ seller: { listMyListings: { invalidate: vi.fn() } } }),
    seller: {
      toggleListingActive: {
        useMutation: () => ({
          mutate: vi.fn(),
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <img alt={alt} src={src} />
  ),
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { ListingsTable } from "~/components/seller/ListingsTable";

const mockListing = {
  id: "listing-1",
  type: "bottle",
  condition: "new",
  price: 150000, // 1500.00 ₴
  quantity: 3,
  isActive: true,
  createdAt: new Date("2026-01-15"),
  fragrance: {
    name: "Bleu de Chanel",
    brand: "Chanel",
    imageUrl: "/fallback.webp",
    slug: "bleu-de-chanel",
  },
  images: [],
};

describe("ListingsTable", () => {
  it("shows empty state when no listings", () => {
    render(<ListingsTable listings={[]} page={1} totalPages={0} />);
    expect(screen.getByText("У вас ще немає оголошень")).toBeInTheDocument();
  });

  it("displays listing fragrance name and brand", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("Bleu de Chanel").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Chanel").length).toBeGreaterThan(0);
  });

  it("formats price from kopiykas to UAH", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("1500.00 ₴").length).toBeGreaterThan(0);
  });

  it("shows 'Активний' badge for active listing", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("Активний").length).toBeGreaterThan(0);
  });

  it("shows 'Неактивний' badge for inactive listing", () => {
    const inactive = { ...mockListing, isActive: false };
    render(
      <ListingsTable listings={[inactive]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("Неактивний").length).toBeGreaterThan(0);
  });

  it("shows type badge in Ukrainian", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("Флакон").length).toBeGreaterThan(0);
  });

  it("renders edit link for listing", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    const editLinks = screen.getAllByText("Редагувати");
    expect(editLinks.length).toBeGreaterThan(0);
  });

  it("renders toggle active button with correct label", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.getAllByText("Деактивувати").length).toBeGreaterThan(0);
  });

  it("shows pagination when totalPages > 1", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={3} />,
    );
    expect(screen.getByText("1 з 3")).toBeInTheDocument();
    expect(screen.getByText("Наступна →")).toBeInTheDocument();
  });

  it("hides pagination when totalPages is 1", () => {
    render(
      <ListingsTable listings={[mockListing]} page={1} totalPages={1} />,
    );
    expect(screen.queryByText("1 з 1")).not.toBeInTheDocument();
  });
});
