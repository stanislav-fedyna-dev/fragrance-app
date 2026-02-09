import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { type Metadata } from "next";

import { Button } from "~/components/ui/button";

export const metadata: Metadata = {
  title: "Доступ заборонено — fragrance",
};

/**
 * 403 Forbidden page (Story 1.3, AC #2-4).
 * Shown when user lacks required role for a route.
 */
export default function ForbiddenPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <ShieldAlert className="size-16 text-error" />
      <h1 className="mt-4 font-display text-3xl font-bold text-deep-forest">
        Доступ заборонено
      </h1>
      <p className="mt-2 max-w-md text-dark-sage">
        У вас немає прав для перегляду цієї сторінки. Якщо ви вважаєте це
        помилкою, зверніться до підтримки.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">На головну</Link>
      </Button>
    </main>
  );
}
