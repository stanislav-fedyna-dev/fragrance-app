/**
 * URL-based pagination component.
 * Story 2.2, AC #6.
 * Each page link is <Link href={basePath?page=N}> for SSR/SEO.
 */

import Link from "next/link";
import { cn } from "~/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
}

/** Build page URL preserving basePath */
function pageUrl(basePath: string, page: number): string {
  return page === 1 ? basePath : `${basePath}?page=${page}`;
}

/** Generate visible page numbers with ellipsis */
export function getPageNumbers(
  current: number,
  total: number,
): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis")[] = [];

  // Always show first two
  pages.push(1, 2);

  if (current > 4) {
    pages.push("ellipsis");
  }

  // Window around current
  const start = Math.max(3, current - 1);
  const end = Math.min(total - 2, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 3) {
    pages.push("ellipsis");
  }

  // Always show last two
  pages.push(total - 1, total);

  // Deduplicate
  const result: (number | "ellipsis")[] = [];
  for (const p of pages) {
    const last = result[result.length - 1];
    if (p === last) continue;
    if (p === "ellipsis" && last === "ellipsis") continue;
    result.push(p);
  }
  return result;
}

const btnBase =
  "inline-flex items-center justify-center rounded-full font-sans text-[14px] font-medium transition-colors min-w-[36px] h-[36px] px-2";

export function Pagination({ currentPage, totalPages, basePath }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav
      aria-label="Пагінація каталогу"
      className="mt-8 flex items-center justify-center gap-1"
    >
      {/* Desktop */}
      <div className="hidden items-center gap-1 sm:flex">
        {/* Previous */}
        {currentPage > 1 ? (
          <Link
            href={pageUrl(basePath, currentPage - 1)}
            className={cn(btnBase, "text-dark-sage hover:bg-warm-sand")}
          >
            ← Попередня
          </Link>
        ) : (
          <span
            className={cn(btnBase, "cursor-not-allowed text-lichen")}
            aria-disabled="true"
          >
            ← Попередня
          </span>
        )}

        {/* Page numbers */}
        {pages.map((p, i) =>
          p === "ellipsis" ? (
            <span key={`e-${i}`} className="px-1 text-lichen">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={pageUrl(basePath, p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={cn(
                btnBase,
                p === currentPage
                  ? "bg-sage text-cream"
                  : "text-dark-sage hover:bg-warm-sand",
              )}
            >
              {p}
            </Link>
          ),
        )}

        {/* Next */}
        {currentPage < totalPages ? (
          <Link
            href={pageUrl(basePath, currentPage + 1)}
            className={cn(btnBase, "text-dark-sage hover:bg-warm-sand")}
          >
            Наступна →
          </Link>
        ) : (
          <span
            className={cn(btnBase, "cursor-not-allowed text-lichen")}
            aria-disabled="true"
          >
            Наступна →
          </span>
        )}
      </div>

      {/* Mobile simplified */}
      <div className="flex items-center gap-2 sm:hidden">
        {currentPage > 1 ? (
          <Link
            href={pageUrl(basePath, currentPage - 1)}
            className={cn(btnBase, "text-dark-sage hover:bg-warm-sand")}
          >
            ← Попередня
          </Link>
        ) : (
          <span
            className={cn(btnBase, "cursor-not-allowed text-lichen")}
            aria-disabled="true"
          >
            ← Попередня
          </span>
        )}

        <span className="font-sans text-[14px] text-dark-sage">
          {currentPage} з {totalPages}
        </span>

        {currentPage < totalPages ? (
          <Link
            href={pageUrl(basePath, currentPage + 1)}
            className={cn(btnBase, "text-dark-sage hover:bg-warm-sand")}
          >
            Наступна →
          </Link>
        ) : (
          <span
            className={cn(btnBase, "cursor-not-allowed text-lichen")}
            aria-disabled="true"
          >
            Наступна →
          </span>
        )}
      </div>
    </nav>
  );
}
