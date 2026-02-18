/**
 * Tests for ImageUploader component.
 * Story 3.2 — AC #7, #10
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("lucide-react", () => ({
  Upload: () => <span data-testid="upload-icon">upload</span>,
}));

import { ImageUploader } from "~/components/seller/ImageUploader";

describe("ImageUploader", () => {
  const defaultProps = {
    listingId: "test-listing",
    currentImageCount: 0,
    onUploadComplete: vi.fn(),
  };

  it("renders upload zone with instructions", () => {
    render(<ImageUploader {...defaultProps} />);
    expect(
      screen.getByText("Перетягніть фото або натисніть для вибору"),
    ).toBeInTheDocument();
  });

  it("shows remaining slots count", () => {
    render(<ImageUploader {...defaultProps} currentImageCount={3} />);
    expect(screen.getByText(/ще 2 фото/)).toBeInTheDocument();
  });

  it("shows max reached message when at 5 images", () => {
    render(<ImageUploader {...defaultProps} currentImageCount={5} />);
    expect(screen.getByText("Досягнуто максимум 5 фото")).toBeInTheDocument();
  });

  it("has hidden file input with correct accept types", () => {
    render(<ImageUploader {...defaultProps} />);
    const input = document.querySelector("input[type='file']") as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.accept).toBe("image/jpeg,image/png,image/webp");
    expect(input.multiple).toBe(true);
  });

  it("renders upload icon", () => {
    render(<ImageUploader {...defaultProps} />);
    expect(screen.getByTestId("upload-icon")).toBeInTheDocument();
  });
});
