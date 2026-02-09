/**
 * Catalog Browse Page — SSR/ISR Server Component.
 * Story 2.2, AC #1, #2, #6, #7.
 */

import { cache } from "react";
import { db } from "~/server/db";
import { masterFragrances } from "~/server/db/schema/catalog";
import { count } from "drizzle-orm";
import { CatalogView } from "~/components/product/CatalogView";
import { Pagination } from "~/components/ui/Pagination";
import { FilterBar } from "~/components/search/FilterBar";
import { CATALOG_PAGE_SIZE } from "~/types/catalog";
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
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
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

  const [items, totalCount] = await Promise.all([
    db
      .select()
      .from(masterFragrances)
      .orderBy(masterFragrances.brand, masterFragrances.name)
      .limit(perPage)
      .offset((page - 1) * perPage),
    getCatalogCount(),
  ]);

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Page header */}
      <h1 className="font-display text-[26px] font-bold text-deep-forest">
        Каталог ароматів
      </h1>

      {/* Filter bar placeholder */}
      <FilterBar />

      {/* Client component: view toggle + grid/list */}
      <CatalogView items={catalogItems} totalCount={totalCount} />

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        basePath="/catalog"
      />
    </div>
  );
}
