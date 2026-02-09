import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Невірний формат email"),
  password: z.string().min(8, "Мінімум 8 символів"),
});

export const loginSchema = z.object({
  email: z.string().email("Невірний формат email"),
  password: z.string().min(1, "Введіть пароль"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Невірний формат email"),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8, "Мінімум 8 символів"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
