import Link from "next/link";

/**
 * Public layout footer (Story 1.3, AC #6).
 * Basic links: about, terms, contact.
 * Cream bg, Inter font.
 */
export function Footer() {
  return (
    <footer className="border-t border-[#E8E5DE] bg-cream">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-6 sm:flex-row sm:justify-between">
        <p className="text-sm text-lichen">
          &copy; {new Date().getFullYear()} fragrance
        </p>
        <nav className="flex gap-6">
          <Link
            href="/about"
            className="text-sm text-dark-sage hover:text-sage"
          >
            Про нас
          </Link>
          <Link
            href="/terms"
            className="text-sm text-dark-sage hover:text-sage"
          >
            Умови
          </Link>
          <Link
            href="/contact"
            className="text-sm text-dark-sage hover:text-sage"
          >
            Контакти
          </Link>
        </nav>
      </div>
    </footer>
  );
}
