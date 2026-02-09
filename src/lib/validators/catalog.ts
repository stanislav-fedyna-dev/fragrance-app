/**
 * Zod schemas for catalog CRUD.
 * Story 2.1, AC #5.
 */
import { z } from "zod";

export const createFragranceSchema = z.object({
  name: z.string().min(1, "Назва обов'язкова"),
  brand: z.string().min(1, "Бренд обов'язковий"),
  concentration: z.enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"]),
  gender: z.enum(["masculine", "feminine", "unisex"]),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 2).optional(),
  perfumer: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  notes: z.array(
    z.object({
      type: z.enum(["top", "heart", "base"]),
      name: z.string().min(1, "Назва ноти обов'язкова"),
    }),
  ),
});

export const updateFragranceSchema = z.object({
  id: z.string().min(1),
  // name, brand, slug are IMMUTABLE after creation — not included
  concentration: z
    .enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"])
    .optional(),
  gender: z.enum(["masculine", "feminine", "unisex"]).optional(),
  year: z.number().int().min(1900).max(new Date().getFullYear() + 2).optional().nullable(),
  perfumer: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  imageUrl: z.string().url().optional().nullable().or(z.literal("")),
  notes: z
    .array(
      z.object({
        type: z.enum(["top", "heart", "base"]),
        name: z.string().min(1),
      }),
    )
    .optional(),
});

export const listFragrancesSchema = z.object({
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(25),
  search: z.string().optional(),
});

/** Public catalog browse query input. Story 2.2, AC #1, #6. */
export const browseCatalogSchema = z.object({
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(12).max(48).default(24),
});

/** Public autocomplete search input. Story 2.3, AC #9. */
export const searchQuerySchema = z.object({
  query: z.string().min(2).max(100),
});

/** Filtered catalog query input. Story 2.4, AC #3–#8, #10. */
export { catalogFiltersSchema } from "~/lib/catalogParams";

export type SearchQueryInput = z.infer<typeof searchQuerySchema>;
export type CreateFragranceInput = z.infer<typeof createFragranceSchema>;
export type UpdateFragranceInput = z.infer<typeof updateFragranceSchema>;
export type ListFragrancesInput = z.infer<typeof listFragrancesSchema>;
export type BrowseCatalogInput = z.infer<typeof browseCatalogSchema>;
