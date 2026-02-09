/**
 * Catalog domain types.
 * Story 2.2 — CatalogItem for public browse page.
 */

export interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  slug: string;
  concentration: string;
  gender: string;
  imageUrl: string | null;
  year: number | null;
  lowestPrice: number | null; // kopiykas, null if no listings
  sellerCount: number; // 0 if no listings
  hasListings: boolean;
}

export interface CatalogBrowseResult {
  items: CatalogItem[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

/** Items per page for catalog browse */
export const CATALOG_PAGE_SIZE = 24;
