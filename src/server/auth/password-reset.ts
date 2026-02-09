"use server";

import { hash } from "bcryptjs";
import { eq, and, gt } from "drizzle-orm";

import { forgotPasswordSchema, resetPasswordSchema } from "~/lib/validators";
import { db } from "~/server/db";
import { users, verificationTokens } from "~/server/db/schema";
import { type AuthActionResult } from "~/server/auth/actions";

const SALT_ROUNDS = 12;
const RESET_TOKEN_EXPIRY_MS = 60 * 60 * 1000; // 1 hour

/**
 * Generate a secure random token for password reset.
 */
function generateResetToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Server Action: Request password reset (AC #4).
 * - Validates email
 * - Generates reset token → stores in verification_tokens
 * - Sends email via Resend
 */
export async function forgotPassword(
  _prevState: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const raw = { email: formData.get("email") };
  const parsed = forgotPasswordSchema.safeParse(raw);

  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { success: false, error: firstError?.message ?? "Невірні дані" };
  }

  const { email } = parsed.data;

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  // Always return success to prevent email enumeration
  if (!user) {
    return { success: true };
  }

  const token = generateResetToken();
  const expires = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);

  // Store token in verification_tokens table
  await db.insert(verificationTokens).values({
    identifier: email,
    token,
    expires,
  });

  // Send email via Resend (AC #4)
  try {
    const { Resend } = await import("resend");
    const { env } = await import("~/env");

    if (env.RESEND_API_KEY) {
      const resend = new Resend(env.RESEND_API_KEY);
      const resetUrl = `${env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

      await resend.emails.send({
        from: "Fragrance App <noreply@fragrance.app>",
        to: email,
        subject: "Відновлення пароля — Fragrance App",
        html: `
          <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
            <h1 style="color: #14231A; font-size: 24px;">Відновлення пароля</h1>
            <p style="color: #4A6B5A; font-size: 16px; line-height: 1.5;">
              Ви отримали цей лист, тому що запросили відновлення пароля для вашого акаунту на Fragrance App.
            </p>
            <a href="${resetUrl}" style="display: inline-block; background: #1B4D3E; color: #FAF9F6; padding: 12px 24px; border-radius: 14px; text-decoration: none; font-weight: 500; margin: 16px 0;">
              Встановити новий пароль
            </a>
            <p style="color: #8B9E90; font-size: 14px;">
              Посилання дійсне протягом 1 години. Якщо ви не запитували відновлення пароля, ігноруйте цей лист.
            </p>
          </div>
        `,
      });
    }
  } catch {
    // Don't expose email sending errors to user
    console.error("Failed to send password reset email");
  }

  return { success: true };
}

/**
 * Server Action: Reset password with token (AC #4).
 * - Validates token and new password
 * - Updates user password hash
 * - Deletes used token
 */
export async function resetPassword(
  _prevState: AuthActionResult,
  formData: FormData,
): Promise<AuthActionResult> {
  const raw = {
    token: formData.get("token"),
    password: formData.get("password"),
  };

  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { success: false, error: firstError?.message ?? "Невірні дані" };
  }

  const { token, password } = parsed.data;
  const email = formData.get("email") as string | null;

  if (!email) {
    return { success: false, error: "Невірне посилання для відновлення" };
  }

  // Find valid token
  const tokenRecord = await db.query.verificationTokens.findFirst({
    where: and(
      eq(verificationTokens.identifier, email),
      eq(verificationTokens.token, token),
      gt(verificationTokens.expires, new Date()),
    ),
  });

  if (!tokenRecord) {
    return {
      success: false,
      error: "Посилання для відновлення недійсне або прострочене",
    };
  }

  // Hash new password
  const passwordHash = await hash(password, SALT_ROUNDS);

  // Update user password
  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.email, email));

  // Delete used token
  await db
    .delete(verificationTokens)
    .where(
      and(
        eq(verificationTokens.identifier, email),
        eq(verificationTokens.token, token),
      ),
    );

  return { success: true };
}
