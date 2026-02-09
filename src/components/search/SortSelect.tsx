"use client";

/**
 * SortSelect — Sort dropdown for catalog.
 * Story 2.4, AC #10.
 */
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { useCatalogFilters } from "~/hooks/useCatalogFilters";
import { sortOptions, sortLabels, type SortOption } from "~/lib/catalogParams";

export function SortSelect() {
  const { filters, setFilter } = useCatalogFilters();

  return (
    <Select
      value={filters.sort}
      onValueChange={(v) => setFilter("sort", v as SortOption)}
    >
      <SelectTrigger
        className="h-9 w-auto min-w-[160px] text-sm"
        aria-label="Сортування"
      >
        <SelectValue placeholder="Сортування" />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((opt) => (
          <SelectItem key={opt} value={opt}>
            {sortLabels[opt]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
