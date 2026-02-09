/**
 * Admin layout — efficient dashboard styling.
 * Story 2.1, AC #5.
 */
import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "admin") {
    redirect("/forbidden");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="border-b bg-white px-6 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin/catalog" className="text-sm font-semibold text-gray-900">
            Адмін-панель
          </Link>
          <Link
            href="/admin/catalog"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Каталог
          </Link>
          <Link
            href="/admin/catalog/requests"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Запити
          </Link>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
