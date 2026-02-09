"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "~/lib/validators";
import { type AuthActionResult } from "~/server/auth/actions";
import { forgotPassword } from "~/server/auth/password-reset";

export function ForgotPasswordForm() {
  const {
    register: registerField,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
  });

  const [state, formAction, isPending] = useActionState<
    AuthActionResult,
    FormData
  >(forgotPassword, { success: false });

  if (state.success) {
    return (
      <div className="mx-auto w-full max-w-[400px] px-4 text-center">
        <div className="mb-4 text-4xl">&#x2709;&#xFE0F;</div>
        <h1 className="font-display text-2xl font-bold text-deep-forest">
          Перевірте пошту
        </h1>
        <p className="mt-3 text-sm text-dark-sage">
          Якщо акаунт з таким email існує, ми надіслали інструкції для
          відновлення пароля.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-medium text-sage hover:underline"
        >
          Повернутися до входу
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[400px] px-4">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-deep-forest">
          Забули пароль?
        </h1>
        <p className="mt-2 text-sm text-dark-sage">
          Введіть email, і ми надішлемо посилання для відновлення
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-sm font-medium text-deep-forest"
          >
            Email
          </label>
          <Input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="your@email.com"
            className="h-11 rounded-[var(--radius-input)]"
            aria-invalid={!!errors.email}
            {...registerField("email")}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-error" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {state.error && (
          <p className="text-sm text-error" role="alert">
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-12 w-full rounded-[var(--radius-btn)] text-base font-medium"
        >
          {isPending ? "Надсилання..." : "Надіслати посилання"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-dark-sage">
        Згадали пароль?{" "}
        <Link href="/login" className="font-medium text-sage hover:underline">
          Увійти
        </Link>
      </p>
    </div>
  );
}
