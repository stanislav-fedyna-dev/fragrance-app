/**
 * FragranceRequestForm tests — Story 2.5, AC #7.
 */
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FragranceRequestForm } from "~/components/seller/FragranceRequestForm";

// Mock tRPC
const mockMutate = vi.fn();
vi.mock("~/trpc/react", () => ({
  api: {
    catalog: {
      submitRequest: {
        useMutation: () => ({
          mutateAsync: mockMutate,
          isPending: false,
        }),
      },
    },
  },
}));

// Mock sonner
vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe("FragranceRequestForm (Story 2.5, AC #7)", () => {
  it("renders all required form fields", () => {
    render(<FragranceRequestForm />);

    expect(screen.getByLabelText(/назва парфуму/i)).toBeTruthy();
    expect(screen.getByLabelText(/бренд/i)).toBeTruthy();
    expect(screen.getByLabelText(/концентрація/i)).toBeTruthy();
    expect(screen.getByLabelText(/додаткова інформація/i)).toBeTruthy();
  });

  it("has a submit button", () => {
    render(<FragranceRequestForm />);
    expect(screen.getByRole("button", { name: /надіслати/i })).toBeTruthy();
  });

  it("fragrance name and brand are required", () => {
    render(<FragranceRequestForm />);
    const nameInput = screen.getByLabelText(/назва парфуму/i);
    const brandInput = screen.getByLabelText(/бренд/i);
    expect(nameInput).toHaveAttribute("required");
    expect(brandInput).toHaveAttribute("required");
  });

  it("notes field is optional (no required attribute)", () => {
    render(<FragranceRequestForm />);
    const notesField = screen.getByLabelText(/додаткова інформація/i);
    expect(notesField).not.toHaveAttribute("required");
  });

  it("submits form with correct data", async () => {
    const user = userEvent.setup();
    mockMutate.mockResolvedValueOnce({ id: "test-id" });

    render(<FragranceRequestForm />);

    await user.type(screen.getByLabelText(/назва парфуму/i), "Sauvage");
    await user.type(screen.getByLabelText(/бренд/i), "Dior");
    await user.click(screen.getByRole("button", { name: /надіслати/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        fragranceName: "Sauvage",
        brand: "Dior",
      }),
    );
  });

  it("concentration select has correct options", () => {
    render(<FragranceRequestForm />);
    const select = screen.getByLabelText(/концентрація/i);
    expect(select).toBeTruthy();
    // Check options exist
    expect(screen.getByText("Eau de Parfum (EDP)")).toBeTruthy();
    expect(screen.getByText("Eau de Toilette (EDT)")).toBeTruthy();
    expect(screen.getByText("Parfum")).toBeTruthy();
    expect(screen.getByText("Cologne")).toBeTruthy();
  });
});
