import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock tRPC api
vi.mock("~/trpc/react", () => ({
  api: {
    seller: {
      register: {
        useMutation: vi.fn(() => ({
          mutate: vi.fn(),
          isPending: false,
          isError: false,
          error: null,
        })),
      },
    },
  },
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import { SellerRegistrationForm } from "~/components/auth/SellerRegistrationForm";

describe("SellerRegistrationForm (Story 1.4, AC #1, #2, #3, #8)", () => {
  it("renders step 1 with email and phone fields", () => {
    render(<SellerRegistrationForm />);

    expect(screen.getByText("Реєстрація продавця")).toBeDefined();
    expect(screen.getByLabelText("Email")).toBeDefined();
    expect(screen.getByLabelText("Телефон")).toBeDefined();
    expect(screen.getByText("Далі")).toBeDefined();
    expect(screen.getByText("Крок 1 з 4")).toBeDefined();
  });

  it("renders step indicator with 4 steps", () => {
    render(<SellerRegistrationForm />);

    expect(screen.getByText("Крок 1 з 4")).toBeDefined();
  });

  it("renders form title and description", () => {
    render(<SellerRegistrationForm />);

    expect(screen.getByText("Реєстрація продавця")).toBeDefined();
    expect(
      screen.getByText("Заповніть дані для створення акаунту продавця"),
    ).toBeDefined();
  });

  it("has email input with correct placeholder", () => {
    render(<SellerRegistrationForm />);

    const emailInput = screen.getByPlaceholderText("your@email.com");
    expect(emailInput).toBeDefined();
  });

  it("has phone input with +380 placeholder", () => {
    render(<SellerRegistrationForm />);

    const phoneInput = screen.getByPlaceholderText("+380XXXXXXXXX");
    expect(phoneInput).toBeDefined();
  });
});
