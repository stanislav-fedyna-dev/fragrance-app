"use client";

/**
 * FilterPills — Mobile horizontal scrollable filter pills (<768px).
 * Story 2.4, AC #1, #13.
 */
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { useCatalogFilters } from "~/hooks/useCatalogFilters";
import { FilterSheet } from "~/components/search/FilterSheet";
import {
  genderLabels,
  typeLabels,
  type GenderOption,
  type TypeOption,
} from "~/lib/catalogParams";

type FilterCategory = "brand" | "price" | "gender" | "type" | "volume" | "rating";

interface BrandFacet {
  name: string;
  count: number;
}

const PILL_CONFIG: { key: FilterCategory; label: string }[] = [
  { key: "brand", label: "Бренд" },
  { key: "price", label: "Ціна" },
  { key: "gender", label: "Стать" },
  { key: "type", label: "Тип" },
  { key: "volume", label: "Об'єм" },
  { key: "rating", label: "Рейтинг" },
];

interface FilterPillsProps {
  brandFacets?: BrandFacet[];
}

export function FilterPills({ brandFacets = [] }: FilterPillsProps) {
  const { filters, activeFilterCount, resetFilters } = useCatalogFilters();
  const [openSheet, setOpenSheet] = useState<FilterCategory | null>(null);

  const getActiveCount = (key: FilterCategory): number => {
    switch (key) {
      case "brand":
        return filters.brands.length;
      case "price":
        return filters.minPrice != null || filters.maxPrice != null ? 1 : 0;
      case "gender":
        return filters.gender ? 1 : 0;
      case "type":
        return filters.types.length;
      case "volume":
        return filters.minVolume != null || filters.maxVolume != null ? 1 : 0;
      case "rating":
        return filters.minRating != null ? 1 : 0;
      default:
        return 0;
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 overflow-x-auto pb-2" role="toolbar" aria-label="Фільтри">
        {/* Global filter button with count */}
        <button
          type="button"
          onClick={() => setOpenSheet("brand")}
          className="relative inline-flex shrink-0 items-center gap-1 rounded-pill border border-sage bg-sage/10 px-3 py-1.5 text-[13px] font-medium text-deep-forest"
          aria-label="Фільтри"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {activeFilterCount > 0 && (
            <Badge
              variant="default"
              className="ml-0.5 h-4 min-w-4 rounded-full px-1 text-[10px]"
            >
              {activeFilterCount}
            </Badge>
          )}
        </button>

        {PILL_CONFIG.map(({ key, label }) => {
          const count = getActiveCount(key);
          const isActive = count > 0;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setOpenSheet(key)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-pill border px-3 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "border-sage bg-sage text-white"
                  : "border-lichen bg-cream text-dark-sage hover:border-sage"
              }`}
            >
              {label}
              {count > 0 && (
                <span className="ml-0.5 text-[10px]">({count})</span>
              )}
            </button>
          );
        })}

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="shrink-0 text-[13px] font-medium text-sage hover:underline"
          >
            Скинути все
          </button>
        )}
      </div>

      <FilterSheet
        category={openSheet}
        onClose={() => setOpenSheet(null)}
        brandFacets={brandFacets}
      />
    </>
  );
}
