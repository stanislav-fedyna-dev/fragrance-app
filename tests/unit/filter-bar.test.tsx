import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FilterBar } from "~/components/search/FilterBar";

/**
 * FilterBar placeholder tests (Story 2.2, Task 9).
 */

describe("FilterBar placeholder", () => {
  it("renders all four filter pills", () => {
    render(<FilterBar />);
    expect(screen.getByText("Бренд")).toBeInTheDocument();
    expect(screen.getByText("Ціна")).toBeInTheDocument();
    expect(screen.getByText("Стать")).toBeInTheDocument();
    expect(screen.getByText("Тип")).toBeInTheDocument();
  });

  it("all pills are disabled", () => {
    render(<FilterBar />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(4);
    buttons.forEach((btn) => {
      expect(btn).toBeDisabled();
    });
  });

  it("has toolbar role with aria-label", () => {
    render(<FilterBar />);
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-label", "Фільтри");
  });
});
