import { describe, it, expect } from "vitest";
import {
  createListingSchema,
  type CreateListingInput,
} from "~/lib/validators/listing";

const validBase: CreateListingInput = {
  fragranceId: "550e8400-e29b-41d4-a716-446655440000",
  type: "bottle",
  condition: "new",
  volumeMl: 100,
  price: 350000, // 3500 ₴ in kopiykas
  quantity: 1,
};

describe("createListingSchema (Story 3.1, AC #10)", () => {
  // ─── Valid inputs ─────────────────────────────────
  it("accepts valid bottle listing", () => {
    const result = createListingSchema.safeParse(validBase);
    expect(result.success).toBe(true);
  });

  it("accepts valid decant listing", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      type: "decant",
      volumeMl: 10,
      price: 25000,
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid miniature listing", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      type: "miniature",
      volumeMl: 5,
      price: 15000,
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid used item with remainingMl", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      condition: "used",
      remainingMl: 70,
    });
    expect(result.success).toBe(true);
  });

  it("accepts optional comment", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      comment: "Оригінальний, куплений в Brocard",
    });
    expect(result.success).toBe(true);
  });

  it("defaults quantity to 1", () => {
    const { quantity: _, ...noQty } = validBase;
    const result = createListingSchema.safeParse(noQty);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantity).toBe(1);
    }
  });

  // ─── Invalid fragranceId ──────────────────────────
  it("rejects non-UUID fragranceId", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      fragranceId: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  // ─── Invalid type ─────────────────────────────────
  it("rejects invalid type", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      type: "spray",
    });
    expect(result.success).toBe(false);
  });

  // ─── Price validation (AC #8) ─────────────────────
  it("rejects price = 0 (min 100 kopiykas = 1₴)", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      price: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects price = 99 (less than 1₴)", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      price: 99,
    });
    expect(result.success).toBe(false);
  });

  it("accepts price = 100 (exactly 1₴)", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      price: 100,
    });
    expect(result.success).toBe(true);
  });

  // ─── Volume validation ────────────────────────────
  it("rejects volume = 0", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      volumeMl: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative volume", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      volumeMl: -10,
    });
    expect(result.success).toBe(false);
  });

  // ─── Quantity validation ──────────────────────────
  it("rejects quantity = 0", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      quantity: 0,
    });
    expect(result.success).toBe(false);
  });

  // ─── Used item superRefine (AC #7, #10) ───────────
  it("rejects used item without remainingMl", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      condition: "used",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("remainingMl");
    }
  });

  it("rejects remainingMl > volumeMl", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      condition: "used",
      remainingMl: 150,
      volumeMl: 100,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths).toContain("remainingMl");
    }
  });

  it("accepts remainingMl = volumeMl for used item", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      condition: "used",
      remainingMl: 100,
      volumeMl: 100,
    });
    expect(result.success).toBe(true);
  });

  // ─── Decant superRefine (AC #6) ───────────────────
  it("rejects decant volume > 50ml", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      type: "decant",
      volumeMl: 51,
    });
    expect(result.success).toBe(false);
  });

  it("accepts decant volume = 50ml", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      type: "decant",
      volumeMl: 50,
    });
    expect(result.success).toBe(true);
  });

  // ─── Comment validation ───────────────────────────
  it("rejects comment > 500 chars", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      comment: "a".repeat(501),
    });
    expect(result.success).toBe(false);
  });

  it("accepts comment = 500 chars", () => {
    const result = createListingSchema.safeParse({
      ...validBase,
      comment: "a".repeat(500),
    });
    expect(result.success).toBe(true);
  });
});

describe("CreateListingInput type (Story 3.1)", () => {
  it("inferred type matches expected shape", () => {
    // Type-level check — if this compiles, the type is correct
    const input: CreateListingInput = {
      fragranceId: "550e8400-e29b-41d4-a716-446655440000",
      type: "bottle",
      condition: "new",
      volumeMl: 100,
      price: 350000,
      quantity: 1,
      comment: "test",
      remainingMl: undefined,
    };
    expect(input).toBeDefined();
  });
});
