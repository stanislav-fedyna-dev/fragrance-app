/**
 * Tests for EditListingForm component.
 * Story 3.2 — AC #2
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

// Mock dependencies
const mutateMock = vi.fn();
vi.mock("~/trpc/react", () => ({
  api: {
    seller: {
      updateListing: {
        useMutation: () => ({
          mutate: mutateMock,
          isPending: false,
        }),
      },
    },
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import { EditListingForm } from "~/components/seller/EditListingForm";

const defaultProps = {
  listingId: "listing-abc",
  defaultValues: {
    price: 150000, // 1500.00 ₴ in kopiykas
    quantity: 3,
    comment: "Тестовий коментар",
  },
};

describe("EditListingForm", () => {
  it("renders price field with value converted from kopiykas to UAH", () => {
    render(<EditListingForm {...defaultProps} />);
    const priceInput = screen.getByLabelText("Ціна (₴)") as HTMLInputElement;
    expect(priceInput.value).toBe("1500");
  });

  it("renders quantity field with default value", () => {
    render(<EditListingForm {...defaultProps} />);
    const qtyInput = screen.getByLabelText("Кількість") as HTMLInputElement;
    expect(qtyInput.value).toBe("3");
  });

  it("renders comment field with default value", () => {
    render(<EditListingForm {...defaultProps} />);
    const commentInput = screen.getByLabelText("Коментар") as HTMLTextAreaElement;
    expect(commentInput.value).toBe("Тестовий коментар");
  });

  it("renders submit button", () => {
    render(<EditListingForm {...defaultProps} />);
    expect(screen.getByText("Зберегти зміни")).toBeInTheDocument();
  });

  it("renders with null comment", () => {
    const props = {
      ...defaultProps,
      defaultValues: { ...defaultProps.defaultValues, comment: null },
    };
    render(<EditListingForm {...props} />);
    const commentInput = screen.getByLabelText("Коментар") as HTMLTextAreaElement;
    expect(commentInput.value).toBe("");
  });
});
