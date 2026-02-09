/**
 * Catalog Browse Page — SSR/ISR Server Component.
 * Story 2.2, AC #1, #2, #6, #7.
 * Story 2.3, AC #5: ?q= search integration.
 */

import { cache } from "react";
import Link from "next/link";
import { db } from "~/server/db";
import { masterFragrances } from "~/server/db/schema/catalog";
import { count, sql, or } from "drizzle-orm";
import { CatalogView } from "~/components/product/CatalogView";
import { Pagination } from "~/components/ui/Pagination";
import { FilterBar } from "~/components/search/FilterBar";
import { CATALOG_PAGE_SIZE } from "~/types/catalog";
import { sanitizeSearchInput, buildTsQuery } from "~/lib/search-utils";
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
  searchParams: Promise<{ page?: string; q?: string }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const searchQuery = params.q?.trim();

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
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const perPage = CATALOG_PAGE_SIZE;
  const searchQuery = params.q?.trim() || null;

  // Build search WHERE clause if q param present
  let whereClause;
  let orderClause;

  if (searchQuery && searchQuery.length >= 2) {
    const sanitized = sanitizeSearchInput(searchQuery);
    const tsQuery = buildTsQuery(sanitized);

    if (tsQuery) {
      whereClause = or(
        sql`to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')) @@ to_tsquery('simple', ${tsQuery})`,
        sql`similarity(${masterFragrances.name}, ${sanitized}) > 0.3`,
        sql`similarity(${masterFragrances.brand}, ${sanitized}) > 0.3`,
      );
      orderClause = sql`(
        ts_rank(
          to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')),
          to_tsquery('simple', ${tsQuery})
        ) * 0.6
        + GREATEST(similarity(${masterFragrances.name}, ${sanitized}), similarity(${masterFragrances.brand}, ${sanitized})) * 0.4
      ) DESC`;
    }
  }

  const [items, [totalRow]] = await Promise.all([
    db
      .select()
      .from(masterFragrances)
      .where(whereClause)
      .orderBy(
        orderClause ?? sql`${masterFragrances.brand}, ${masterFragrances.name}`,
      )
      .limit(perPage)
      .offset((page - 1) * perPage),
    db
      .select({ total: count() })
      .from(masterFragrances)
      .where(whereClause),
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
    // MVP cold start: no seller_listings table yet
    lowestPrice: null,
    sellerCount: 0,
    hasListings: false,
  }));

  // Build pagination basePath with search query preserved
  const paginationBasePath = searchQuery
    ? `/catalog?q=${encodeURIComponent(searchQuery)}`
    : "/catalog";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Page header */}
      {searchQuery ? (
        <div className="mb-2">
          <h1 className="font-display text-[26px] font-bold text-deep-forest">
            Результати пошуку: &laquo;{searchQuery}&raquo;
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

      {/* Filter bar placeholder */}
      <FilterBar />

      {/* Client component: view toggle + grid/list */}
      <CatalogView items={catalogItems} totalCount={totalCount} />

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath={paginationBasePath}
      />
    </div>
  );
}
