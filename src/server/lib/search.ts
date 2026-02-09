/**
 * Search utility: combined PostgreSQL FTS + pg_trgm scoring.
 * Story 2.3, AC #4.
 *
 * Uses `'simple'` dictionary (not language-specific) since fragrance names
 * are multilingual/brand names. Trigram similarity threshold ≥ 0.3.
 */
import { sql } from "drizzle-orm";
import { db } from "~/server/db";
import { sanitizeSearchInput, buildTsQuery } from "~/lib/search-utils";
import type { ProductSearchResult, BrandSearchResult } from "~/types/search";

export { sanitizeSearchInput, buildTsQuery };

/**
 * Search products (master fragrances) using FTS + trigram scoring.
 * Returns top N results ranked by composite score: ts_rank * 0.6 + similarity * 0.4.
 */
export async function searchProducts(
  query: string,
  limit = 5,
): Promise<ProductSearchResult[]> {
  const sanitized = sanitizeSearchInput(query);
  if (!sanitized) return [];

  const tsQuery = buildTsQuery(sanitized);
  if (!tsQuery) return [];

  const results = await db.execute<{
    id: string;
    name: string;
    brand: string;
    concentration: string;
    image_url: string | null;
    has_active_listings: boolean;
    min_price_kopiykas: number | null;
    rank: number;
  }>(sql`
    SELECT
      mf.id,
      mf.name,
      mf.brand,
      mf.concentration,
      mf.image_url,
      false AS has_active_listings,
      NULL::integer AS min_price_kopiykas,
      (
        ts_rank(
          to_tsvector('simple', coalesce(mf.name, '') || ' ' || coalesce(mf.brand, '')),
          to_tsquery('simple', ${tsQuery})
        ) * 0.6
        + GREATEST(similarity(mf.name, ${sanitized}), similarity(mf.brand, ${sanitized})) * 0.4
      ) AS rank
    FROM fragrance_master_fragrance mf
    WHERE
      to_tsvector('simple', coalesce(mf.name, '') || ' ' || coalesce(mf.brand, ''))
        @@ to_tsquery('simple', ${tsQuery})
      OR similarity(mf.name, ${sanitized}) > 0.3
      OR similarity(mf.brand, ${sanitized}) > 0.3
    ORDER BY rank DESC
    LIMIT ${limit}
  `);

  return results.map((r) => ({
    id: r.id,
    name: r.name,
    brand: r.brand,
    concentration: r.concentration,
    imageUrl: r.image_url,
    hasActiveListings: r.has_active_listings,
    minPriceKopiykas: r.min_price_kopiykas,
  }));
}

/**
 * Search brands using trigram similarity on distinct brand values.
 * Returns top N brands by similarity score, with product count.
 */
/**
 * Get alternative name suggestions using trigram similarity.
 * Called when main search returns zero results. AC #7.
 */
export async function getSuggestions(
  query: string,
  limit = 3,
): Promise<string[]> {
  const sanitized = sanitizeSearchInput(query);
  if (!sanitized) return [];

  const results = await db.execute<{ name: string; sim: number }>(sql`
    SELECT DISTINCT mf.name, similarity(mf.name, ${sanitized}) AS sim
    FROM fragrance_master_fragrance mf
    WHERE similarity(mf.name, ${sanitized}) > 0.15
    ORDER BY sim DESC
    LIMIT ${limit}
  `);

  return results.map((r) => r.name);
}

export async function searchBrands(
  query: string,
  limit = 3,
): Promise<BrandSearchResult[]> {
  const sanitized = sanitizeSearchInput(query);
  if (!sanitized) return [];

  const results = await db.execute<{
    name: string;
    product_count: number;
    sim: number;
  }>(sql`
    SELECT
      mf.brand AS name,
      COUNT(*)::integer AS product_count,
      similarity(mf.brand, ${sanitized}) AS sim
    FROM fragrance_master_fragrance mf
    WHERE similarity(mf.brand, ${sanitized}) > 0.3
    GROUP BY mf.brand
    ORDER BY sim DESC
    LIMIT ${limit}
  `);

  return results.map((r) => ({
    id: r.name, // use brand name as ID since no brands table
    name: r.name,
    productCount: r.product_count,
  }));
}
