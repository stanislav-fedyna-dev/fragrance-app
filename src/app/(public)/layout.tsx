import { auth } from "~/server/auth";
import { Header } from "~/components/layout/Header";
import { Footer } from "~/components/layout/Footer";

/**
 * Public layout (Story 1.3, AC #6).
 * Wraps public pages with Header and Footer.
 * Guest sees header with logo, search icon, and "Увійти" button.
 * Authenticated user sees avatar with dropdown menu.
 */
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-screen flex-col">
      <Header session={session} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
