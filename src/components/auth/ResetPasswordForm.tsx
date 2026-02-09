"use client";

import { useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { resetPasswordSchema } from "~/lib/validators";
import { type AuthActionResult } from "~/server/auth/actions";
import { resetPassword } from "~/server/auth/password-reset";

export function ResetPasswordForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const {
    register: registerField,
    formState: { errors },
  } = useForm<{ token: string; password: string }>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: { token },
  });

  const [state, formAction, isPending] = useActionState<
    AuthActionResult,
    FormData
  >(resetPassword, { success: false });

  if (state.success) {
    return (
      <div className="mx-auto w-full max-w-[400px] px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-deep-forest">
          Пароль змінено
        </h1>
        <p className="mt-3 text-sm text-dark-sage">
          Ваш пароль успішно оновлено. Тепер можете увійти.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-[var(--radius-btn)] bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Увійти
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[400px] px-4">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-deep-forest">
          Новий пароль
        </h1>
        <p className="mt-2 text-sm text-dark-sage">Введіть новий пароль</p>
      </div>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="email" value={email} />

        <div>
          <label
            htmlFor="reset-password"
            className="mb-1.5 block text-sm font-medium text-deep-forest"
          >
            Новий пароль
          </label>
          <Input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            placeholder="Мінімум 8 символів"
            className="h-11 rounded-[var(--radius-input)]"
            aria-invalid={!!errors.password}
            {...registerField("password")}
          />
          {errors.password && (
            <p className="mt-1 text-sm text-error" role="alert">
              {errors.password.message}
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
          {isPending ? "Зміна пароля..." : "Змінити пароль"}
        </Button>
      </form>
    </div>
  );
}
