import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { DocumentUpload } from "~/components/auth/DocumentUpload";

describe("DocumentUpload (Story 1.4, AC #5)", () => {
  it("renders drop zone with instructions", () => {
    render(<DocumentUpload onFilesChange={vi.fn()} />);

    expect(
      screen.getByText("Перетягніть файли або натисніть для вибору"),
    ).toBeDefined();
    expect(
      screen.getByText(/JPG, PNG, WebP, PDF до 10МБ/),
    ).toBeDefined();
  });

  it("shows max files count in instructions", () => {
    render(<DocumentUpload onFilesChange={vi.fn()} maxFiles={3} />);

    expect(screen.getByText(/Макс\. 3 файлів/)).toBeDefined();
  });

  it("shows error message when provided", () => {
    render(
      <DocumentUpload
        onFilesChange={vi.fn()}
        error="Завантажте хоча б один документ"
      />,
    );

    expect(
      screen.getByText("Завантажте хоча б один документ"),
    ).toBeDefined();
  });

  it("renders hidden file input with correct accept attribute", () => {
    const { container } = render(
      <DocumentUpload onFilesChange={vi.fn()} />,
    );

    const input = container.querySelector('input[type="file"]');
    expect(input).toBeDefined();
    expect(input?.getAttribute("accept")).toBe(".jpg,.jpeg,.png,.webp,.pdf");
    expect(input?.hasAttribute("multiple")).toBe(true);
  });
});
