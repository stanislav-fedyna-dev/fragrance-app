/**
 * Catalog Browse Page — SSR/ISR Server Component.
 * Story 2.2, AC #1, #2, #6, #7.
 * Story 2.3, AC #5: ?q= search integration.
 * Story 2.4, AC #1–#13: filters, sort, URL sync.
 */

import { cache } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "~/server/db";
import { masterFragrances } from "~/server/db/schema/catalog";
import { count, sql, and, desc } from "drizzle-orm";
import { CatalogView } from "~/components/product/CatalogView";
import { Pagination } from "~/components/ui/Pagination";
import { FilterPanel } from "~/components/search/FilterPanel";
import { FilterPills } from "~/components/search/FilterPills";
import { SortSelect } from "~/components/search/SortSelect";
import { EmptyFilterResults } from "~/components/search/EmptyFilterResults";
import { CatalogFiltersClient } from "~/components/search/CatalogFiltersClient";
import { CATALOG_PAGE_SIZE } from "~/types/catalog";
import {
  buildFilterConditions,
  buildSearchClauses,
  getSortClause,
} from "~/server/lib/catalog-filters";
import {
  parseCatalogParams,
  serializeCatalogParams,
  type CatalogFilters,
} from "~/lib/catalogParams";
import type { CatalogItem } from "~/types/catalog";
import type { Metadata } from "next";

/** ISR: revalidate every 5 minutes (AC #1) */
export const revalidate = 300;

/** Cached count — deduplicates between generateMetadata and page component */
const getCatalogCount = cache(async () => {
  const [row] = await db.select({ total: count() }).from(masterFragrances);
  return row?.total ?? 0;
});

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const searchQuery = typeof params.q === "string" ? params.q.trim() : undefined;

  if (searchQuery) {
    return {
      title: `Пошук: ${searchQuery} — fragrance`,
      description: `Результати пошуку для «${searchQuery}» в каталозі ароматів.`,
    };
  }

  const total = await getCatalogCount();
  return {
    title: "Каталог ароматів — fragrance",
    description: `Понад ${total} ароматів від найкращих брендів. Знайдіть свій ідеальний парфум.`,
    openGraph: {
      title: "Каталог ароматів — fragrance",
      description: `Понад ${total} ароматів від найкращих брендів.`,
    },
  };
}

export default async function CatalogPage({ searchParams }: Props) {
  const rawParams = await searchParams;

  // Convert Record<string,string|string[]|undefined> → URLSearchParams
  const urlParams = new URLSearchParams();
  for (const [key, value] of Object.entries(rawParams)) {
    if (typeof value === "string") urlParams.set(key, value);
    else if (Array.isArray(value)) value.forEach((v) => urlParams.append(key, v));
  }

  let filters: CatalogFilters;
  try {
    filters = parseCatalogParams(urlParams);
  } catch {
    // Invalid params — use defaults
    filters = {
      brands: [],
      types: [],
      sort: "recommended",
      page: 1,
    };
  }

  const perPage = CATALOG_PAGE_SIZE;

  // Build WHERE conditions (shared helper — Story 2.4)
  const filterCondition = buildFilterConditions(filters);
  const { searchCondition, searchOrderClause } = buildSearchClauses(filters.q);

  const allConditions = [filterCondition, searchCondition].filter(Boolean);
  const whereClause = allConditions.length > 0 ? and(...allConditions) : undefined;

  // Sort
  const orderClause = searchOrderClause ?? getSortClause(filters.sort);

  // Fetch items + count + brand facets in parallel
  const [items, [totalRow], brandFacets] = await Promise.all([
    db
      .select()
      .from(masterFragrances)
      .where(whereClause)
      .orderBy(orderClause)
      .limit(perPage)
      .offset((filters.page - 1) * perPage),
    db
      .select({ total: count() })
      .from(masterFragrances)
      .where(whereClause),
    db
      .select({
        brand: masterFragrances.brand,
        count: count(),
      })
      .from(masterFragrances)
      .groupBy(masterFragrances.brand)
      .orderBy(desc(count()))
      .limit(100),
  ]);

  const totalCount = totalRow?.total ?? 0;
  const totalPages = Math.ceil(totalCount / perPage);

  const catalogItems: CatalogItem[] = items.map((item) => ({
    id: item.id,
    name: item.name,
    brand: item.brand,
    slug: item.slug,
    concentration: item.concentration,
    gender: item.gender,
    imageUrl: item.imageUrl,
    year: item.year,
    // TODO: Join seller_listings for price/count (Story 3.1)
    lowestPrice: null,
    sellerCount: 0,
    hasListings: false,
  }));

  const brandFacetsData = brandFacets.map((r) => ({
    name: r.brand,
    count: r.count,
  }));

  // Build pagination basePath preserving all current filters
  const paginationFilters = { ...filters };
  delete (paginationFilters as Record<string, unknown>).page;
  const baseQs = serializeCatalogParams(paginationFilters);
  const paginationBasePath = `/catalog${baseQs ? `?${baseQs}` : ""}`;

  return (
    <Suspense>
      <CatalogFiltersClient>
        <div className="mx-auto max-w-7xl px-4 py-6">
          {/* Page header */}
          {filters.q ? (
            <div className="mb-2">
              <h1 className="font-display text-[26px] font-bold text-deep-forest">
                Результати пошуку: &laquo;{filters.q}&raquo;
              </h1>
              <Link
                href="/catalog"
                className="mt-1 inline-block text-sm font-medium text-sage hover:underline"
              >
                Скинути пошук
              </Link>
            </div>
          ) : (
            <h1 className="font-display text-[26px] font-bold text-deep-forest">
              Каталог ароматів
            </h1>
          )}

          {/* Mobile: pills + sort (AC #1) */}
          <div className="my-4 md:hidden">
            <FilterPills brandFacets={brandFacetsData} />
            <div className="mt-2 flex justify-end">
              <SortSelect />
            </div>
          </div>

          <div className="flex gap-6">
            {/* Desktop: sidebar (AC #2) */}
            <aside className="hidden w-[280px] shrink-0 md:block">
              <FilterPanel brandFacets={brandFacetsData} />
            </aside>

            {/* Main content */}
            <main className="flex-1">
              {/* Desktop sort (AC #10) */}
              <div className="mb-4 hidden justify-end md:flex">
                <SortSelect />
              </div>

              {/* Results or empty state (AC #12) */}
              {catalogItems.length > 0 ? (
                <>
                  <CatalogView items={catalogItems} totalCount={totalCount} />
                  <Pagination
                    currentPage={filters.page}
                    totalPages={totalPages}
                    basePath={paginationBasePath}
                  />
                </>
              ) : (
                <EmptyFilterResults />
              )}
            </main>
          </div>
        </div>
      </CatalogFiltersClient>
    </Suspense>
  );
}

// ─── Sort clause helper ────────────────────────────────
// Sort helper → src/server/lib/catalog-filters.ts (getSortClause)
