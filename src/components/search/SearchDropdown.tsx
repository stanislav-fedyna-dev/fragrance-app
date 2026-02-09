"use client";

/**
 * SearchDropdown — autocomplete results grouped by Парфуми / Бренди.
 * Story 2.3, AC #3, #6, #7, #10.
 */

import Link from "next/link";
import Image from "next/image";
import { Search, AlertCircle } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";
import { SearchRequestLink } from "~/components/search/SearchRequestLink";
import type { ProductSearchResult, BrandSearchResult } from "~/types/search";

/** Proper Ukrainian pluralization for парфум/парфуми/парфумів. */
function pluralizeParfum(n: number): string {
  const abs = Math.abs(n);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return "парфум";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "парфуми";
  return "парфумів";
}

/** Concentration label map */
const CONCENTRATION_LABELS: Record<string, string> = {
  edt: "EDT",
  edp: "EDP",
  parfum: "Parfum",
  cologne: "Cologne",
  eau_fraiche: "Eau Fraîche",
};

interface SearchDropdownProps {
  /** HTML id for aria-controls linking. */
  id?: string;
  products: ProductSearchResult[];
  brands: BrandSearchResult[];
  query: string;
  isLoading: boolean;
  activeIndex: number;
  onSelect: (url: string) => void;
  onShowAll: () => void;
  /** Alternative suggestions when no results found (AC #7). */
  suggestions?: string[];
  /** When true, renders inline without absolute positioning (for mobile overlay). */
  inline?: boolean;
  /** User role for request link (Story 2.5, AC #7). */
  userRole?: "buyer" | "seller" | "admin" | null;
  /** Whether user is authenticated (Story 2.5, AC #7). */
  isAuthenticated?: boolean;
}

export function SearchDropdown({
  id,
  products,
  brands,
  query,
  isLoading,
  activeIndex,
  onSelect,
  onShowAll,
  suggestions = [],
  inline = false,
  userRole = null,
  isAuthenticated = false,
}: SearchDropdownProps) {
  const positionClass = inline
    ? "w-full"
    : "absolute top-full left-0 z-50 mt-1 w-full";
  if (isLoading) {
    return (
      <div
        id={id}
        className={`${positionClass} rounded-lg border border-lichen bg-white shadow-lg`}
        role="listbox"
        aria-label="Результати пошуку"
      >
        <div className="p-3 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const hasResults = products.length > 0 || brands.length > 0;
  const totalItems = products.length + brands.length;

  if (!hasResults) {
    return (
      <div
        id={id}
        className={`${positionClass} rounded-lg border border-lichen bg-white shadow-lg`}
        role="listbox"
        aria-label="Результати пошуку"
      >
        <div className="flex flex-col items-center gap-2 p-6 text-center">
          <AlertCircle className="size-8 text-dark-sage/40" />
          <p className="text-sm text-dark-sage">
            Нічого не знайдено за запитом &laquo;{query}&raquo;
          </p>
          {suggestions.length > 0 && (
            <div className="w-full text-left">
              <p className="mb-1 text-xs font-medium text-dark-sage/60">
                Можливо, ви шукали:
              </p>
              <ul className="space-y-0.5">
                {suggestions.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      className="w-full rounded-md px-2 py-1.5 text-left text-sm text-sage transition-colors hover:bg-cream hover:underline"
                      onClick={() =>
                        onSelect(
                          `/catalog?q=${encodeURIComponent(s)}`,
                        )
                      }
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <SearchRequestLink
            userRole={userRole}
            isAuthenticated={isAuthenticated}
          />
        </div>
      </div>
    );
  }

  let itemIndex = 0;

  return (
    <div
      id={id}
      className={`${positionClass} rounded-lg border border-lichen bg-white shadow-lg`}
      role="listbox"
      aria-label="Результати пошуку"
    >
      {/* Products section */}
      {products.length > 0 && (
        <div>
          <div className="px-3 pt-2.5 pb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-dark-sage/60">
              Парфуми
            </span>
          </div>
          {products.map((product) => {
            const idx = itemIndex++;
            const isActive = idx === activeIndex;
            return (
              <button
                key={product.id}
                type="button"
                role="option"
                aria-selected={isActive}
                data-index={idx}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-cream ${
                  isActive ? "bg-cream" : ""
                }`}
                onClick={() => onSelect(`/catalog/${product.id}`)}
              >
                {/* Thumbnail placeholder */}
                <div className="flex size-10 shrink-0 items-center justify-center rounded bg-lichen/30">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt=""
                      width={40}
                      height={40}
                      className="size-10 rounded object-cover"
                    />
                  ) : (
                    <Search className="size-4 text-dark-sage/40" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-deep-forest">
                    {product.name}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs text-dark-sage">
                      {product.brand}
                    </span>
                    <span className="inline-flex shrink-0 rounded-sm bg-lichen/40 px-1.5 py-0.5 text-[10px] font-medium text-dark-sage">
                      {CONCENTRATION_LABELS[product.concentration] ??
                        product.concentration}
                    </span>
                  </div>
                  {!product.hasActiveListings && (
                    <p className="mt-0.5 text-[11px] text-dark-sage/50">
                      Немає в продажу ·{" "}
                      <span
                        role="button"
                        tabIndex={0}
                        className="cursor-pointer text-sage hover:underline"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Future: notification preference (Story placeholder)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.stopPropagation();
                        }}
                      >
                        Повідомити мене
                      </span>
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Brands section */}
      {brands.length > 0 && (
        <div>
          {products.length > 0 && (
            <div className="mx-3 border-t border-lichen/50" />
          )}
          <div className="px-3 pt-2.5 pb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-dark-sage/60">
              Бренди
            </span>
          </div>
          {brands.map((brand) => {
            const idx = itemIndex++;
            const isActive = idx === activeIndex;
            return (
              <button
                key={brand.id}
                type="button"
                role="option"
                aria-selected={isActive}
                data-index={idx}
                className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-cream ${
                  isActive ? "bg-cream" : ""
                }`}
                onClick={() =>
                  onSelect(
                    `/catalog?q=${encodeURIComponent(brand.name)}`,
                  )
                }
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-deep-forest">
                    {brand.name}
                  </p>
                  <span className="text-xs text-dark-sage">
                    {brand.productCount}{" "}
                    {pluralizeParfum(brand.productCount)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Footer: show all results */}
      <div className="border-t border-lichen/50">
        <button
          type="button"
          role="option"
          aria-selected={totalItems === activeIndex}
          data-index={totalItems}
          className={`flex w-full items-center justify-center gap-1.5 px-3 py-2.5 text-sm font-medium text-sage transition-colors hover:bg-cream ${
            totalItems === activeIndex ? "bg-cream" : ""
          }`}
          onClick={onShowAll}
        >
          <Search className="size-3.5" />
          Показати всі результати
        </button>
      </div>
    </div>
  );
}
