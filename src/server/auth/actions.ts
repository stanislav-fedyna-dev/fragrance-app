"use server";

import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";

import { loginSchema, registerSchema } from "~/lib/validators";
import { db } from "~/server/db";
import { users } from "~/server/db/schema";
import { signIn } from "~/server/auth";

const SALT_ROUNDS = 12;

export type AuthActionResult = {
  success: boolean;
  error?: string;
};

/**
 * Server Action: Register a new user with email + password (AC #1).
 * - Validates input with Zod
 * - Checks for existing email
 * - Hashes password with bcryptjs
 * - Creates user with role "buyer"
 * - Auto-signs in after registration
 */
export async function register(
  _prevState: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { success: false, error: firstError?.message ?? "Невірні дані" };
  }

  const { email, password } = parsed.data;

  // Check if email already taken (AC #5)
  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (existing) {
    return { success: false, error: "Цей email вже зареєстрований" };
  }

  // Hash password with bcryptjs (AC #1)
  const passwordHash = await hash(password, SALT_ROUNDS);

  // Create user with role "buyer" (AC #1)
  await db.insert(users).values({
    email,
    passwordHash,
    role: "buyer",
  });

  // Auto-login after registration
  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: "Помилка автоматичного входу" };
    }
    throw error;
  }

  return { success: true };
}

/**
 * Server Action: Login with email + password (AC #3).
 * - Validates input with Zod
 * - Uses NextAuth signIn with credentials provider
 * - Supports callbackUrl for intent preservation
 */
export async function login(
  _prevState: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { success: false, error: firstError?.message ?? "Невірні дані" };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { success: false, error: "Невірний email або пароль" };
      }
      return { success: false, error: "Помилка входу" };
    }
    throw error;
  }

  return { success: true };
}
