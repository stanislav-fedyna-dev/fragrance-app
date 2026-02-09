/**
 * Catalog tRPC router — admin CRUD for master fragrances.
 * Story 2.1, AC #5.
 */
import { TRPCError } from "@trpc/server";
import { eq, sql, and, or, count } from "drizzle-orm";
import { z } from "zod";

import {
  createTRPCRouter,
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
} from "~/lib/validators/catalog";
import { generateFragranceSlug } from "~/lib/slug";

export const catalogRouter = createTRPCRouter({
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

  /** Submit fragrance request (seller). AC #7 / FR14 */
  submitRequest: sellerProcedure
    .input(
      z.object({
        fragranceName: z.string().min(1, "Назва обов'язкова"),
        brand: z.string().min(1, "Бренд обов'язковий"),
        concentration: z
          .enum(["edt", "edp", "parfum", "cologne", "eau_fraiche"])
          .optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .insert(fragranceRequests)
        .values({
          fragranceName: input.fragranceName,
          brand: input.brand,
          concentration: input.concentration ?? null,
          requesterSellerId: ctx.session.user.id,
        })
        .returning();

      return request;
    }),
});
