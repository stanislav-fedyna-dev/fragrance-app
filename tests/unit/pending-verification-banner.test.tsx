import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { PendingVerificationBanner } from "~/components/seller/PendingVerificationBanner";

describe("PendingVerificationBanner (Story 1.4, AC #7)", () => {
  it("renders pending message", () => {
    render(<PendingVerificationBanner />);

    expect(
      screen.getByText(
        "Очікує верифікації — ваші документи на розгляді",
      ),
    ).toBeDefined();
  });

  it("renders subtext about listing restriction", () => {
    render(<PendingVerificationBanner />);

    expect(
      screen.getByText(
        "Ви зможете створювати оголошення після верифікації",
      ),
    ).toBeDefined();
  });

  it("has alert role for accessibility", () => {
    render(<PendingVerificationBanner />);

    expect(screen.getByRole("alert")).toBeDefined();
  });
});
