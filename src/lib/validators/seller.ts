import { z } from "zod";

const phoneRegex = /^\+380\d{9}$/;

const sellerBaseSchema = z.object({
  email: z.string().email("Невірний формат email"),
  phone: z.string().regex(phoneRegex, "Формат: +380XXXXXXXXX"),
});

export const fopRegistrationSchema = sellerBaseSchema.extend({
  sellerType: z.literal("fop"),
  companyName: z.string().min(2, "Мінімум 2 символи"),
  edrpou: z
    .string()
    .length(8, "ЄДРПОУ має містити 8 цифр")
    .regex(/^\d+$/, "Тільки цифри"),
});

export const individualRegistrationSchema = sellerBaseSchema.extend({
  sellerType: z.literal("individual"),
  fullName: z.string().min(2, "Мінімум 2 символи"),
  idNumber: z.string().min(6, "Мінімум 6 символів"),
});

export const sellerRegistrationSchema = z.discriminatedUnion("sellerType", [
  fopRegistrationSchema,
  individualRegistrationSchema,
]);

export const documentUrlsSchema = z
  .array(z.string().url())
  .min(1, "Завантажте хоча б один документ");

export type SellerRegistrationInput = z.infer<typeof sellerRegistrationSchema>;
export type FopRegistrationInput = z.infer<typeof fopRegistrationSchema>;
export type IndividualRegistrationInput = z.infer<
  typeof individualRegistrationSchema
>;
