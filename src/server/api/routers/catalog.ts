/**
 * Catalog tRPC router — admin CRUD + public browse + filtered list.
 * Story 2.1 AC #5, Story 2.2 AC #1, #6, #7, Story 2.4 AC #3–#10.
 */
import { TRPCError } from "@trpc/server";
import { eq, sql, or, and, count, desc } from "drizzle-orm";
import { z } from "zod";

import {
  createTRPCRouter,
  publicProcedure,
  adminProcedure,
  sellerProcedure,
} from "~/server/api/trpc";
import {
  masterFragrances,
  fragranceNotes,
  fragranceRequests,
} from "~/server/db/schema/catalog";
import {
  createFragranceSchema,
  updateFragranceSchema,
  listFragrancesSchema,
  browseCatalogSchema,
  searchQuerySchema,
  catalogFiltersSchema,
} from "~/lib/validators/catalog";
import { generateFragranceSlug } from "~/lib/slug";
import { searchProducts, searchBrands, getSuggestions } from "~/server/lib/search";
import { sanitizeSearchInput, buildTsQuery } from "~/lib/search-utils";
import { serializeCatalogParams } from "~/lib/catalogParams";
import {
  buildFilterConditions,
  buildSearchClauses,
  getSortClause,
} from "~/server/lib/catalog-filters";
import { redis } from "~/server/lib/redis";
import { CATALOG_PAGE_SIZE } from "~/types/catalog";
import type { CatalogItem } from "~/types/catalog";
import type { SearchResponse } from "~/types/search";

export const catalogRouter = createTRPCRouter({
  /** Public autocomplete search. Story 2.3, AC #4, #7, #9. */
  search: publicProcedure
    .input(searchQuerySchema)
    .query(async ({ input }): Promise<SearchResponse> => {
      const normalizedQuery = input.query.toLowerCase().trim();
      const cacheKey = `search:${normalizedQuery}`;

      // Check Redis cache (60s TTL)
      try {
        const cached = await redis.get(cacheKey);
        if (cached) {
          return JSON.parse(cached) as SearchResponse;
        }
      } catch {
        // Redis unavailable — proceed without cache
      }

      const [products, brands] = await Promise.all([
        searchProducts(normalizedQuery, 5),
        searchBrands(normalizedQuery, 3),
      ]);

      // AC #7: When no results, provide alternative suggestions via trigram similarity
      const suggestions =
        products.length === 0 && brands.length === 0
          ? await getSuggestions(normalizedQuery, 3)
          : [];

      const result: SearchResponse = { products, brands, suggestions };

      // Cache result (best-effort, fire-and-forget — don't block response)
      redis.setex(cacheKey, 60, JSON.stringify(result)).catch(() => {
        // Redis unavailable — skip caching
      });

      return result;
    }),

  /** Public catalog browse query. Story 2.2, AC #1, #6, #7 */
  browse: publicProcedure.input(browseCatalogSchema).query(async ({ ctx, input }) => {
    const { page, perPage } = input;
    const offset = (page - 1) * perPage;

    const [items, [totalRow]] = await Promise.all([
      ctx.db
        .select()
        .from(masterFragrances)
        .orderBy(masterFragrances.brand, masterFragrances.name)
        .limit(perPage)
        .offset(offset),
      ctx.db.select({ count: count() }).from(masterFragrances),
    ]);

    const totalCount = totalRow?.count ?? 0;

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

    return {
      items: catalogItems,
      totalCount,
      totalPages: Math.ceil(totalCount / perPage),
      currentPage: page,
    };
  }),

  /** Paginated list with search (admin). AC #5 */
  list: adminProcedure.input(listFragrancesSchema).query(async ({ ctx, input }) => {
    const { page, perPage, search } = input;
    const offset = (page - 1) * perPage;

    // Build where clause
    const whereClause = search
      ? or(
          sql`to_tsvector('simple', ${masterFragrances.name} || ' ' || ${masterFragrances.brand}) @@ plainto_tsquery('simple', ${search})`,
          sql`similarity(${masterFragrances.name}, ${search}) > 0.3`,
          sql`similarity(${masterFragrances.brand}, ${search}) > 0.3`,
        )
      : undefined;

    const [items, [totalRow]] = await Promise.all([
      ctx.db
        .select()
        .from(masterFragrances)
        .where(whereClause)
        .orderBy(
          search
            ? sql`similarity(${masterFragrances.name}, ${search}) DESC`
            : masterFragrances.brand,
        )
        .limit(perPage)
        .offset(offset),
      ctx.db
        .select({ count: count() })
        .from(masterFragrances)
        .where(whereClause),
    ]);

    return {
      items,
      total: totalRow?.count ?? 0,
      page,
      perPage,
      totalPages: Math.ceil((totalRow?.count ?? 0) / perPage),
    };
  }),

  /** Get single fragrance with notes (admin). AC #5 */
  getById: adminProcedure
    .input(z.object({ id: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const fragrance = await ctx.db.query.masterFragrances.findFirst({
        where: eq(masterFragrances.id, input.id),
        with: { notes: true },
      });

      if (!fragrance) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Аромат не знайдено" });
      }

      return fragrance;
    }),

  /** Create fragrance with notes (admin). AC #5 */
  create: adminProcedure
    .input(createFragranceSchema)
    .mutation(async ({ ctx, input }) => {
      const { notes, imageUrl, ...data } = input;
      const slug = generateFragranceSlug(data.brand, data.name, data.concentration);

      return await ctx.db.transaction(async (tx) => {
        // Check slug uniqueness inside transaction
        const existing = await tx
          .select({ id: masterFragrances.id })
          .from(masterFragrances)
          .where(eq(masterFragrances.slug, slug))
          .limit(1);

        if (existing.length > 0) {
          throw new TRPCError({
            code: "CONFLICT",
            message: `Аромат зі слагом "${slug}" вже існує`,
          });
        }

        const [fragrance] = await tx
          .insert(masterFragrances)
          .values({
            ...data,
            slug,
            imageUrl: imageUrl || null,
          })
          .returning();

        if (fragrance && notes.length > 0) {
          await tx.insert(fragranceNotes).values(
            notes.map((note) => ({
              fragranceId: fragrance.id,
              type: note.type,
              name: note.name,
            })),
          );
        }

        return fragrance;
      });
    }),

  /** Update fragrance — name/brand/slug immutable (admin). AC #5 */
  update: adminProcedure
    .input(updateFragranceSchema)
    .mutation(async ({ ctx, input }) => {
      const { id, notes, imageUrl, ...data } = input;

      return await ctx.db.transaction(async (tx) => {
        const existing = await tx
          .select({ id: masterFragrances.id })
          .from(masterFragrances)
          .where(eq(masterFragrances.id, id))
          .limit(1);

        if (existing.length === 0) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Аромат не знайдено" });
        }

        // Build update values, filtering out undefined
        const updateValues: Record<string, unknown> = {};
        if (data.concentration !== undefined) updateValues.concentration = data.concentration;
        if (data.gender !== undefined) updateValues.gender = data.gender;
        if (data.year !== undefined) updateValues.year = data.year;
        if (data.perfumer !== undefined) updateValues.perfumer = data.perfumer;
        if (data.description !== undefined) updateValues.description = data.description;
        if (imageUrl !== undefined) updateValues.imageUrl = imageUrl || null;

        if (Object.keys(updateValues).length > 0) {
          await tx
            .update(masterFragrances)
            .set(updateValues)
            .where(eq(masterFragrances.id, id));
        }

        // Replace notes atomically if provided
        if (notes !== undefined) {
          await tx
            .delete(fragranceNotes)
            .where(eq(fragranceNotes.fragranceId, id));

          if (notes.length > 0) {
            await tx.insert(fragranceNotes).values(
              notes.map((note) => ({
                fragranceId: id,
                type: note.type,
                name: note.name,
              })),
            );
          }
        }

        return { success: true };
      });
    }),

  /** Delete fragrance (admin). AC #5 */
  delete: adminProcedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const result = await ctx.db
        .delete(masterFragrances)
        .where(eq(masterFragrances.id, input.id))
        .returning({ id: masterFragrances.id });

      if (result.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Аромат не знайдено" });
      }

      return { success: true };
    }),

  /**
   * Public filtered catalog query. Story 2.4, AC #3–#8, #10.
   * Filters on masterFragrances columns available now.
   * TODO: Add seller_listings joins when Story 3.1 is complete (price/type/volume/rating).
   */
  filteredList: publicProcedure
    .input(catalogFiltersSchema)
    .query(async ({ ctx, input }) => {
      const perPage = CATALOG_PAGE_SIZE;
      const offset = (input.page - 1) * perPage;

      // Build cache key (deterministic via serialized URL params)
      const cacheKey = `catalog:filtered:${serializeCatalogParams(input)}`;
      try {
        const cached = await redis.get(cacheKey);
        if (cached) return JSON.parse(cached) as { items: CatalogItem[]; totalCount: number; totalPages: number; currentPage: number };
      } catch {
        // Redis unavailable — proceed without cache
      }

      // Build WHERE conditions
      const conditions = buildFilterConditions(input);

      // Build search clause
      let searchCondition;
      let searchOrderClause;
      if (input.q && input.q.length >= 2) {
        const sanitized = sanitizeSearchInput(input.q);
        const tsQuery = buildTsQuery(sanitized);
        if (tsQuery) {
          searchCondition = or(
            sql`to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')) @@ to_tsquery('simple', ${tsQuery})`,
            sql`similarity(${masterFragrances.name}, ${sanitized}) > 0.3`,
            sql`similarity(${masterFragrances.brand}, ${sanitized}) > 0.3`,
          );
          searchOrderClause = sql`(
            ts_rank(
              to_tsvector('simple', coalesce(${masterFragrances.name}, '') || ' ' || coalesce(${masterFragrances.brand}, '')),
              to_tsquery('simple', ${tsQuery})
            ) * 0.6
            + GREATEST(similarity(${masterFragrances.name}, ${sanitized}), similarity(${masterFragrances.brand}, ${sanitized})) * 0.4
          ) DESC`;
        }
      }

      // Combine all conditions
      const allConditions = [conditions, searchCondition].filter(Boolean);
      const whereClause = allConditions.length > 0 ? and(...allConditions) : undefined;

      // Sort mapping
      const orderClause = searchOrderClause ?? getSortClause(input.sort);

      const [items, [totalRow]] = await Promise.all([
        ctx.db
          .select()
          .from(masterFragrances)
          .where(whereClause)
          .orderBy(orderClause)
          .limit(perPage)
          .offset(offset),
        ctx.db
          .select({ total: count() })
          .from(masterFragrances)
          .where(whereClause),
      ]);

      const totalCount = totalRow?.total ?? 0;

      const catalogItems: CatalogItem[] = items.map((item) => ({
        id: item.id,
        name: item.name,
        brand: item.brand,
        slug: item.slug,
        concentration: item.concentration,
        gender: item.gender,
        imageUrl: item.imageUrl,
        year: item.year,
        // TODO: Join seller_listings for price/count when available
        lowestPrice: null,
        sellerCount: 0,
        hasListings: false,
      }));

      const result = {
        items: catalogItems,
        totalCount,
        totalPages: Math.ceil(totalCount / perPage),
        currentPage: input.page,
      };

      // Cache result (30s TTL)
      redis.setex(cacheKey, 30, JSON.stringify(result)).catch(() => {});

      return result;
    }),

  /**
   * Filter facets — available filter options with counts. Story 2.4, AC #3.
   * Returns brand list with counts, gender options, and available price range.
   */
  filterFacets: publicProcedure.query(async ({ ctx }) => {
    const cacheKey = "catalog:facets";
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached) as FilterFacets;
    } catch {
      // Redis unavailable
    }

    const [brandRows, genderRows] = await Promise.all([
      ctx.db
        .select({
          brand: masterFragrances.brand,
          count: count(),
        })
        .from(masterFragrances)
        .groupBy(masterFragrances.brand)
        .orderBy(desc(count()))
        .limit(100),
      ctx.db
        .select({
          gender: masterFragrances.gender,
          count: count(),
        })
        .from(masterFragrances)
        .groupBy(masterFragrances.gender),
    ]);

    const result: FilterFacets = {
      brands: brandRows.map((r) => ({ name: r.brand, count: r.count })),
      genders: genderRows.map((r) => r.gender),
    };

    redis.setex(cacheKey, 30, JSON.stringify(result)).catch(() => {});

    return result;
  }),

  /** Submit fragrance request (seller). Story 2.5, AC #7 */
  submitRequest: sellerProcedure
    .input(
      z.object({
        fragranceName: z.string().min(2, "Мінімум 2 символи").max(200),
        brand: z.string().min(1, "Вкажіть бренд").max(100),
        concentration: z
          .enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"])
          .optional(),
        notes: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .insert(fragranceRequests)
        .values({
          fragranceName: input.fragranceName,
          brand: input.brand,
          concentration: input.concentration ?? null,
          notes: input.notes ?? null,
          requesterSellerId: ctx.session.user.id,
        })
        .returning();

      return request;
    }),

  /** List pending fragrance requests (admin). Story 2.5, AC #9 */
  listRequests: adminProcedure.query(async ({ ctx }) => {
    return ctx.db.query.fragranceRequests.findMany({
      orderBy: (fr, { desc }) => [desc(fr.createdAt)],
      with: { requester: true },
    });
  }),

  /** Approve fragrance request (admin). Story 2.5, AC #9 */
  approveRequest: adminProcedure
    .input(
      z.object({
        requestId: z.string().min(1),
        adminNotes: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const request = await ctx.db.query.fragranceRequests.findFirst({
        where: eq(fragranceRequests.id, input.requestId),
      });

      if (!request) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Запит не знайдено" });
      }

      if (request.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Цей запит вже оброблено",
        });
      }

      // Create master fragrance entry from request
      const slug = generateFragranceSlug(
        request.brand,
        request.fragranceName,
        request.concentration ?? "edp",
      );

      return await ctx.db.transaction(async (tx) => {
        // Check slug collision — append suffix if needed (max 50 attempts)
        let finalSlug = slug;
        let suffix = 2;
        const MAX_SLUG_ATTEMPTS = 50;
        while (true) {
          const existing = await tx
            .select({ id: masterFragrances.id })
            .from(masterFragrances)
            .where(eq(masterFragrances.slug, finalSlug))
            .limit(1);
          if (existing.length === 0) break;
          if (suffix > MAX_SLUG_ATTEMPTS) {
            throw new TRPCError({
              code: "INTERNAL_SERVER_ERROR",
              message: `Не вдалося згенерувати унікальний slug після ${MAX_SLUG_ATTEMPTS} спроб`,
            });
          }
          finalSlug = `${slug}-${suffix}`;
          suffix++;
        }

        // Create fragrance
        const [fragrance] = await tx
          .insert(masterFragrances)
          .values({
            name: request.fragranceName,
            brand: request.brand,
            slug: finalSlug,
            concentration: request.concentration ?? "edp",
            gender: "unisex", // Default — admin can edit later
          })
          .returning();

        // Update request status
        await tx
          .update(fragranceRequests)
          .set({
            status: "approved",
            adminNotes: input.adminNotes ?? null,
          })
          .where(eq(fragranceRequests.id, input.requestId));

        return { fragrance, requestId: input.requestId };
      });
    }),

  /** Reject fragrance request (admin). Story 2.5, AC #9 */
  rejectRequest: adminProcedure
    .input(
      z.object({
        requestId: z.string().min(1),
        reason: z.string().min(1, "Вкажіть причину відхилення").max(500),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const request = await ctx.db.query.fragranceRequests.findFirst({
        where: eq(fragranceRequests.id, input.requestId),
      });

      if (!request) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Запит не знайдено" });
      }

      if (request.status !== "pending") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Цей запит вже оброблено",
        });
      }

      await ctx.db
        .update(fragranceRequests)
        .set({
          status: "rejected",
          adminNotes: input.reason,
        })
        .where(eq(fragranceRequests.id, input.requestId));

      return { success: true, requestId: input.requestId };
    }),
});

// ─── Helper types ──────────────────────────────────────
interface FilterFacets {
  brands: { name: string; count: number }[];
  genders: string[];
}

// Filter conditions & sort helpers → src/server/lib/catalog-filters.ts
