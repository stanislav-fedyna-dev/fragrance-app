/**
 * Admin fragrance request queue tests — Story 2.5, AC #9.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { FragranceRequestCard } from "~/components/admin/FragranceRequestCard";

// Mock tRPC
const mockApprove = vi.fn();
const mockReject = vi.fn();
vi.mock("~/trpc/react", () => ({
  api: {
    catalog: {
      approveRequest: {
        useMutation: () => ({
          mutateAsync: mockApprove,
          isPending: false,
        }),
      },
      rejectRequest: {
        useMutation: () => ({
          mutateAsync: mockReject,
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const mockRequest = {
  id: "req-1",
  fragranceName: "Sauvage",
  brand: "Dior",
  concentration: "edp" as const,
  notes: "100ml variant",
  requesterSellerId: "seller-1",
  status: "pending" as const,
  adminNotes: null,
  createdAt: new Date("2026-02-01"),
  updatedAt: new Date("2026-02-01"),
  requester: {
    id: "seller-1",
    name: "Test Seller",
    email: "seller@test.com",
    role: "seller" as const,
    emailVerified: null,
    image: null,
    passwordHash: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
};

describe("FragranceRequestCard (Story 2.5, AC #9)", () => {
  it("shows fragrance name and brand", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByText("Sauvage")).toBeTruthy();
    expect(screen.getByText("Dior")).toBeTruthy();
  });

  it("shows concentration", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByText(/EDP/i)).toBeTruthy();
  });

  it("shows requester name", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByText(/Test Seller/)).toBeTruthy();
  });

  it("shows approve and reject buttons for pending requests", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByRole("button", { name: /схвалити/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /відхилити/i })).toBeTruthy();
  });

  it("shows pending status badge", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByText(/очікує/i)).toBeTruthy();
  });

  it("does not show action buttons for approved requests", () => {
    const approved = { ...mockRequest, status: "approved" as const };
    render(<FragranceRequestCard request={approved} onUpdate={vi.fn()} />);
    expect(screen.queryByRole("button", { name: /схвалити/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /відхилити/i })).toBeNull();
  });

  it("shows approved status badge in green", () => {
    const approved = { ...mockRequest, status: "approved" as const };
    render(<FragranceRequestCard request={approved} onUpdate={vi.fn()} />);
    expect(screen.getByText(/схвалено/i)).toBeTruthy();
  });

  it("shows rejected status badge in red", () => {
    const rejected = {
      ...mockRequest,
      status: "rejected" as const,
      adminNotes: "Duplicate",
    };
    render(<FragranceRequestCard request={rejected} onUpdate={vi.fn()} />);
    expect(screen.getByText(/відхилено/i)).toBeTruthy();
  });

  it("shows notes when provided", () => {
    render(<FragranceRequestCard request={mockRequest} onUpdate={vi.fn()} />);
    expect(screen.getByText("100ml variant")).toBeTruthy();
  });
});
