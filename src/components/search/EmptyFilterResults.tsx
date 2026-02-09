"use client";

/**
 * EmptyFilterResults — Empty state when filters yield zero results.
 * Story 2.4, AC #12.
 */
import { SearchX } from "lucide-react";
import { useCatalogFilters } from "~/hooks/useCatalogFilters";

export function EmptyFilterResults() {
  const { resetFilters } = useCatalogFilters();

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <SearchX className="mb-4 h-12 w-12 text-dark-sage/30" strokeWidth={1.5} />
      <h2 className="font-display text-lg font-bold text-deep-forest">
        За вашим запитом нічого не знайдено
      </h2>
      <p className="mt-1 text-sm text-dark-sage/70">
        Спробуйте змінити фільтри або скиньте їх
      </p>
      <button
        type="button"
        onClick={resetFilters}
        className="mt-4 rounded-lg bg-sage px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage/90"
      >
        Скинути фільтри
      </button>
    </div>
  );
}
