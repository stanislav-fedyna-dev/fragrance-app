"use client";

/**
 * CatalogView — client component wrapper for view toggle.
 * Story 2.2, AC #5.
 * Receives items from server component, manages view mode state.
 */

import { useViewMode } from "~/hooks/useViewMode";
import { ViewToggle } from "./ViewToggle";
import { CatalogCard } from "./CatalogCard";
import type { CatalogItem } from "~/types/catalog";

interface CatalogViewProps {
  items: CatalogItem[];
  totalCount: number;
}

export function CatalogView({ items, totalCount }: CatalogViewProps) {
  const [viewMode, setViewMode] = useViewMode("grid");

  return (
    <div>
      {/* Header row: item count + toggle */}
      <div className="mb-4 flex items-center justify-between">
        <p className="font-sans text-[14px] text-lichen">
          {totalCount} {pluralizeAromat(totalCount)}
        </p>
        <ViewToggle mode={viewMode} onModeChange={setViewMode} />
      </div>

      {/* Grid / List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4">
          {items.map((item, i) => (
            <CatalogCard key={item.id} fragrance={item} variant="grid" index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((item, i) => (
            <CatalogCard key={item.id} fragrance={item} variant="list" index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Ukrainian pluralization for "аромат" */
function pluralizeAromat(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "аромат";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "аромати";
  return "ароматів";
}
