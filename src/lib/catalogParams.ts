/**
 * Catalog filter params — URL ↔ typed filters.
 * Story 2.4, AC #9: all filters/sort reflected in URL search params.
 */
import { z } from "zod";

// ─── Sort ──────────────────────────────────────────────
export const sortOptions = [
  "recommended",
  "price_asc",
  "price_desc",
  "rating_desc",
  "newest",
  "price_per_ml_asc",
] as const;

export type SortOption = (typeof sortOptions)[number];

export const sortLabels: Record<SortOption, string> = {
  recommended: "Рекомендовані",
  price_asc: "Ціна ↑",
  price_desc: "Ціна ↓",
  rating_desc: "Рейтинг",
  newest: "Новинки",
  price_per_ml_asc: "₴/мл",
};

// ─── Gender ────────────────────────────────────────────
export const genderOptions = ["masculine", "feminine", "unisex"] as const;
export type GenderOption = (typeof genderOptions)[number];

export const genderLabels: Record<GenderOption, string> = {
  masculine: "Чоловічі",
  feminine: "Жіночі",
  unisex: "Унісекс",
};

// ─── Type ──────────────────────────────────────────────
export const typeOptions = ["bottle", "decant", "miniature"] as const;
export type TypeOption = (typeof typeOptions)[number];

export const typeLabels: Record<TypeOption, string> = {
  bottle: "Флакон",
  decant: "Відливант",
  miniature: "Мініатюра",
};

// ─── Rating presets ────────────────────────────────────
export const ratingPresets = [
  { value: "4.0", label: "від 4.0" },
  { value: "4.5", label: "від 4.5" },
  { value: "4.8", label: "від 4.8" },
] as const;

// ─── Zod schema ────────────────────────────────────────
export const catalogFiltersSchema = z.object({
  brands: z.array(z.string()).default([]),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  gender: z.enum(genderOptions).optional(),
  types: z.array(z.enum(typeOptions)).default([]),
  minVolume: z.coerce.number().int().nonnegative().optional(),
  maxVolume: z.coerce.number().int().nonnegative().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(sortOptions).default("recommended"),
  q: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
});

export type CatalogFilters = z.infer<typeof catalogFiltersSchema>;

// ─── Parse URL → CatalogFilters ────────────────────────
export function parseCatalogParams(
  searchParams: URLSearchParams,
): CatalogFilters {
  return catalogFiltersSchema.parse({
    brands: searchParams.get("brand")?.split(",").filter(Boolean) ?? [],
    minPrice: searchParams.get("minPrice") ?? undefined,
    maxPrice: searchParams.get("maxPrice") ?? undefined,
    gender: searchParams.get("gender") ?? undefined,
    types: searchParams.get("type")?.split(",").filter(Boolean) ?? [],
    minVolume: searchParams.get("minVolume") ?? undefined,
    maxVolume: searchParams.get("maxVolume") ?? undefined,
    minRating: searchParams.get("minRating") ?? undefined,
    sort: searchParams.get("sort") ?? "recommended",
    q: searchParams.get("q") ?? undefined,
    page: searchParams.get("page") ?? 1,
  });
}

// ─── Serialize CatalogFilters → URL query string ───────
export function serializeCatalogParams(
  filters: Partial<CatalogFilters>,
): string {
  const params = new URLSearchParams();
  if (filters.brands?.length) params.set("brand", filters.brands.join(","));
  if (filters.minPrice != null) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice != null) params.set("maxPrice", String(filters.maxPrice));
  if (filters.gender) params.set("gender", filters.gender);
  if (filters.types?.length) params.set("type", filters.types.join(","));
  if (filters.minVolume != null)
    params.set("minVolume", String(filters.minVolume));
  if (filters.maxVolume != null)
    params.set("maxVolume", String(filters.maxVolume));
  if (filters.minRating != null)
    params.set("minRating", String(filters.minRating));
  if (filters.sort && filters.sort !== "recommended")
    params.set("sort", filters.sort);
  if (filters.q) params.set("q", filters.q);
  if (filters.page && filters.page > 1)
    params.set("page", String(filters.page));
  return params.toString();
}
