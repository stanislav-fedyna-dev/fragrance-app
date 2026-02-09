/**
 * Search domain types.
 * Story 2.3, AC #3, #9.
 */

export interface ProductSearchResult {
  id: string;
  name: string;
  brand: string;
  concentration: string;
  imageUrl: string | null;
  hasActiveListings: boolean;
  minPriceKopiykas: number | null;
}

export interface BrandSearchResult {
  id: string;
  name: string;
  productCount: number;
}

export interface SearchResponse {
  products: ProductSearchResult[];
  brands: BrandSearchResult[];
  /** Alternative suggestions when no results found (trigram-based, max 3). AC #7. */
  suggestions: string[];
}
