"use client";

import { useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { GoogleIcon } from "~/components/auth/GoogleIcon";
import { loginSchema, type LoginInput } from "~/lib/validators";
import { login, type AuthActionResult } from "~/server/auth/actions";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const router = useRouter();

  const {
    register: registerField,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
  });

  const [state, formAction, isPending] = useActionState<
    AuthActionResult,
    FormData
  >(login, { success: false });

  // Redirect after successful login — intent preservation (AC #3)
  useEffect(() => {
    if (state.success) {
      router.push(callbackUrl ?? "/");
      router.refresh();
    }
  }, [state.success, callbackUrl, router]);

  return (
    <div className="mx-auto w-full max-w-[400px] px-4">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-deep-forest">
          Увійти
        </h1>
        <p className="mt-2 text-sm text-dark-sage">
          Вітаємо знову! Увійдіть у свій акаунт
        </p>
      </div>

      {/* Google OAuth — primary action (AC #2) */}
      <Button
        type="button"
        variant="outline"
        className="mb-4 h-12 w-full gap-3 rounded-[var(--radius-btn)] text-base font-medium"
        onClick={() =>
          signIn("google", { callbackUrl: callbackUrl ?? "/" })
        }
      >
        <GoogleIcon />
        Продовжити з Google
      </Button>

      {/* Separator */}
      <div className="relative mb-4">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">або</span>
        </div>
      </div>

      {/* Email + Password form (AC #3) */}
      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-deep-forest"
          >
            Email
          </label>
          <Input
            id="login-email"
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

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="text-sm font-medium text-deep-forest"
            >
              Пароль
            </label>
            <Link
              href="/forgot-password"
              className="text-sm text-sage hover:underline"
            >
              Забули пароль?
            </Link>
          </div>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Введіть пароль"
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

        {/* Server-side error */}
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
          {isPending ? "Вхід..." : "Увійти"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-dark-sage">
        Немає акаунту?{" "}
        <Link
          href="/register"
          className="font-medium text-sage hover:underline"
        >
          Зареєструватися
        </Link>
      </p>
    </div>
  );
}
