/**
 * Shared filter conditions builder for catalog queries.
 * Used by both SSR page and tRPC filteredList endpoint.
 * Story 2.4 — avoids duplication of WHERE clause logic.
 */
import { eq, and, inArray, or, sql, desc } from "drizzle-orm";
import { masterFragrances } from "~/server/db/schema/catalog";
import { sanitizeSearchInput, buildTsQuery } from "~/lib/search-utils";
import type { CatalogFilters } from "~/lib/catalogParams";

/**
 * Build Drizzle WHERE conditions from CatalogFilters.
 * Currently filters on masterFragrances columns only.
 * TODO: Add seller_listings joins when Story 3.1 is complete.
 */
export function buildFilterConditions(filters: CatalogFilters) {
  const conditions = [];

  if (filters.brands.length > 0) {
    conditions.push(inArray(masterFragrances.brand, filters.brands));
  }
  if (filters.gender) {
    conditions.push(eq(masterFragrances.gender, filters.gender));
  }
  // TODO: price, type, volume, rating filters require seller_listings (Story 3.1)

  return conditions.length > 0 ? and(...conditions) : undefined;
}

/**
 * Build FTS + trigram search condition and order clause for search queries.
 */
export function buildSearchClauses(q: string | undefined) {
  if (!q || q.length < 2) return { searchCondition: undefined, searchOrderClause: undefined };

  const sanitized = sanitizeSearchInput(q);
  const tsQuery = buildTsQuery(sanitized);
  if (!tsQuery) return { searchCondition: undefined, searchOrderClause: undefined };

  const searchCondition = or(
    sql`to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')) @@ to_tsquery('simple', ${tsQuery})`,
    sql`similarity(${masterFragrances.name}, ${sanitized}) > 0.3`,
    sql`similarity(${masterFragrances.brand}, ${sanitized}) > 0.3`,
  );

  const searchOrderClause = sql`(
    ts_rank(
      to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')),
      to_tsquery('simple', ${tsQuery})
    ) * 0.6
    + GREATEST(similarity(${masterFragrances.name}, ${sanitized}), similarity(${masterFragrances.brand}, ${sanitized})) * 0.4
  ) DESC`;

  return { searchCondition, searchOrderClause };
}

/**
 * Get ORDER BY clause for a given sort option.
 */
export function getSortClause(sort: CatalogFilters["sort"]) {
  switch (sort) {
    case "newest":
      return desc(masterFragrances.createdAt);
    case "price_asc":
    case "price_desc":
    case "rating_desc":
    case "price_per_ml_asc":
      // TODO: Sort by seller_listings fields when available (Story 3.1)
      return sql`${masterFragrances.brand}, ${masterFragrances.name}`;
    case "recommended":
    default:
      return sql`${masterFragrances.brand}, ${masterFragrances.name}`;
  }
}
