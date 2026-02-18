/**
 * Zod validation schemas for seller listings.
 * Story 3.1 — AC #10
 */
import { z } from "zod";

export const createListingSchema = z
  .object({
    fragranceId: z.string().uuid("Невірний ID парфуму"),
    type: z.enum(["bottle", "decant", "miniature"], {
      required_error: "Оберіть тип",
    }),
    condition: z.enum(["new", "used"], {
      required_error: "Оберіть стан",
    }),
    volumeMl: z.number().int().positive("Об'єм має бути більше 0"),
    remainingMl: z
      .number()
      .int()
      .positive("Залишок має бути більше 0")
      .optional(),
    price: z.number().int().min(100, "Мінімальна ціна — 1 ₴"), // kopiykas
    quantity: z.number().int().min(1, "Мінімальна кількість — 1").default(1),
    comment: z.string().max(500, "Максимум 500 символів").optional(),
  })
  .superRefine((data, ctx) => {
    // Used items require remainingMl
    if (data.condition === "used" && data.remainingMl === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Вкажіть залишок для вживаного товару",
        path: ["remainingMl"],
      });
    }
    // remainingMl must be ≤ volumeMl
    if (
      data.condition === "used" &&
      data.remainingMl !== undefined &&
      data.remainingMl > data.volumeMl
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Залишок не може перевищувати об'єм",
        path: ["remainingMl"],
      });
    }
    // Decant sanity check: volume ≤ 50ml
    if (data.type === "decant" && data.volumeMl > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Об'єм відливанту не може перевищувати 50 мл",
        path: ["volumeMl"],
      });
    }
  });

export type CreateListingInput = z.infer<typeof createListingSchema>;

/**
 * Update listing schema — only editable fields (Story 3.2, AC #2).
 * Cannot change: fragrance, type, condition, volume.
 */
export const updateListingSchema = z.object({
  id: z.string().uuid(),
  price: z.number().int().min(100, "Мінімальна ціна — 1 ₴").optional(),
  quantity: z.number().int().min(1, "Мінімальна кількість — 1").optional(),
  comment: z.string().max(500, "Максимум 500 символів").optional().nullable(),
});

export type UpdateListingInput = z.infer<typeof updateListingSchema>;
