"use client";

/**
 * useCatalogFilters — URL-driven filter state management.
 * Story 2.4, AC #9, #11, #13.
 */
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  parseCatalogParams,
  serializeCatalogParams,
  type CatalogFilters,
} from "~/lib/catalogParams";

export function useCatalogFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(
    () => parseCatalogParams(searchParams),
    [searchParams],
  );

  const setFilter = useCallback(
    <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
      const updated = { ...filters, [key]: value, page: 1 };
      const qs = serializeCatalogParams(updated);
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [filters, router, pathname],
  );

  const setFilters = useCallback(
    (updates: Partial<CatalogFilters>) => {
      const updated = { ...filters, ...updates, page: 1 };
      const qs = serializeCatalogParams(updated);
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [filters, router, pathname],
  );

  const resetFilters = useCallback(() => {
    router.push("/catalog");
  }, [router]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.brands.length) count++;
    if (filters.minPrice != null || filters.maxPrice != null) count++;
    if (filters.gender) count++;
    if (filters.types.length) count++;
    if (filters.minVolume != null || filters.maxVolume != null) count++;
    if (filters.minRating != null) count++;
    return count;
  }, [filters]);

  return { filters, setFilter, setFilters, resetFilters, activeFilterCount };
}
