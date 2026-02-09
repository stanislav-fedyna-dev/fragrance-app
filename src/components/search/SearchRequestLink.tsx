/**
 * SearchRequestLink — role-based "Запропонувати додати" link.
 * Story 2.5, AC #7 (Task 9).
 *
 * - Seller → navigates to /(seller)/catalog/request/
 * - Buyer → shows tooltip "Тільки продавці можуть пропонувати парфуми"
 * - Guest → navigates to /login?callbackUrl=/(seller)/catalog/request/
 */
import Link from "next/link";

interface SearchRequestLinkProps {
  userRole: "buyer" | "seller" | "admin" | null;
  isAuthenticated: boolean;
}

/** Next.js route group (seller) is not part of the URL path. */
const SELLER_REQUEST_PATH = "/catalog/request";

export function SearchRequestLink({
  userRole,
  isAuthenticated,
}: SearchRequestLinkProps) {
  // Seller or admin → direct link
  if (isAuthenticated && (userRole === "seller" || userRole === "admin")) {
    return (
      <Link
        href={SELLER_REQUEST_PATH}
        className="text-sm font-medium text-sage hover:underline"
      >
        Не знайшли? Запропонувати додати
      </Link>
    );
  }

  // Buyer → tooltip, no link
  if (isAuthenticated && userRole === "buyer") {
    return (
      <span className="text-sm text-dark-sage/60">
        Тільки продавці можуть пропонувати парфуми
      </span>
    );
  }

  // Guest → login with callback
  return (
    <Link
      href={`/login?callbackUrl=${encodeURIComponent(SELLER_REQUEST_PATH)}`}
      className="text-sm font-medium text-sage hover:underline"
    >
      Не знайшли? Запропонувати додати
    </Link>
  );
}
