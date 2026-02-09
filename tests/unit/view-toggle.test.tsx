import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ViewToggle } from "~/components/product/ViewToggle";

/**
 * ViewToggle component tests (Story 2.2, AC #5).
 */

describe("ViewToggle (AC #5)", () => {
  it("renders grid and list buttons", () => {
    render(<ViewToggle mode="grid" onModeChange={() => {}} />);
    expect(screen.getByLabelText("Сітка")).toBeInTheDocument();
    expect(screen.getByLabelText("Список")).toBeInTheDocument();
  });

  it("marks grid as checked when mode is grid", () => {
    render(<ViewToggle mode="grid" onModeChange={() => {}} />);
    expect(screen.getByLabelText("Сітка")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText("Список")).toHaveAttribute("aria-checked", "false");
  });

  it("marks list as checked when mode is list", () => {
    render(<ViewToggle mode="list" onModeChange={() => {}} />);
    expect(screen.getByLabelText("Сітка")).toHaveAttribute("aria-checked", "false");
    expect(screen.getByLabelText("Список")).toHaveAttribute("aria-checked", "true");
  });

  it("calls onModeChange with 'list' when list clicked", () => {
    const onModeChange = vi.fn();
    render(<ViewToggle mode="grid" onModeChange={onModeChange} />);
    fireEvent.click(screen.getByLabelText("Список"));
    expect(onModeChange).toHaveBeenCalledWith("list");
  });

  it("calls onModeChange with 'grid' when grid clicked", () => {
    const onModeChange = vi.fn();
    render(<ViewToggle mode="list" onModeChange={onModeChange} />);
    fireEvent.click(screen.getByLabelText("Сітка"));
    expect(onModeChange).toHaveBeenCalledWith("grid");
  });

  it("has radiogroup role on container", () => {
    render(<ViewToggle mode="grid" onModeChange={() => {}} />);
    expect(screen.getByRole("radiogroup")).toBeInTheDocument();
  });
});
