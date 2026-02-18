import { eq, and, count, desc, asc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  sellerProcedure,
} from "~/server/api/trpc";
import {
  sellerRegistrationSchema,
  documentUrlsSchema,
} from "~/lib/validators/seller";
import { createListingSchema, updateListingSchema } from "~/lib/validators/listing";
import {
  sellerProfiles,
  sellerDocuments,
  users,
} from "~/server/db/schema";
import { sellerListings, listingImages } from "~/server/db/schema/listings";
import { masterFragrances } from "~/server/db/schema/catalog";
import { getSellerPublicProfile } from "~/server/services/trust";

export const sellerRouter = createTRPCRouter({
  /**
   * Public query: get seller's public profile (Story 1.5, AC #3).
   * Does NOT expose PII (idNumber, phone, edrpou, email).
   */
  getPublicProfile: publicProcedure
    .input(z.object({ sellerId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const profile = await getSellerPublicProfile(ctx.db, input.sellerId);
      if (!profile) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Продавця не знайдено",
        });
      }
      return profile;
    }),

  register: protectedProcedure
    .input(
      z.object({
        registration: sellerRegistrationSchema,
        documentUrls: documentUrlsSchema,
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user already has a seller profile
      const existing = await ctx.db.query.sellerProfiles.findFirst({
        where: eq(sellerProfiles.userId, ctx.session.user.id),
      });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Ви вже подали заявку продавця",
        });
      }

      const { registration, documentUrls } = input;

      return await ctx.db.transaction(async (tx) => {
        // Create seller profile
        const [profile] = await tx
          .insert(sellerProfiles)
          .values({
            userId: ctx.session.user.id,
            type: registration.sellerType,
            companyName:
              registration.sellerType === "fop"
                ? registration.companyName
                : null,
            edrpou:
              registration.sellerType === "fop" ? registration.edrpou : null,
            fullName:
              registration.sellerType === "individual"
                ? registration.fullName
                : null,
            idNumber:
              registration.sellerType === "individual"
                ? registration.idNumber
                : null,
            phone: registration.phone,
          })
          .returning();

        // Create document records
        await tx.insert(sellerDocuments).values(
          documentUrls.map((url) => ({
            sellerProfileId: profile!.id,
            type: "verification",
            fileUrl: url,
          })),
        );

        // Update user role to seller
        await tx
          .update(users)
          .set({ role: "seller" })
          .where(eq(users.id, ctx.session.user.id));

        return { success: true };
      });
    }),

  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.query.sellerProfiles.findFirst({
      where: eq(sellerProfiles.userId, ctx.session.user.id),
      with: { documents: true },
    });
    return profile ?? null;
  }),

  /**
   * Create a new listing (Story 3.1, AC #9, #10).
   * Requires seller role. Verifies fragrance exists in master catalog.
   * Price stored as kopiykas (integer).
   */
  createListing: sellerProcedure
    .input(createListingSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify fragrance exists in master catalog
      const fragrance = await ctx.db.query.masterFragrances.findFirst({
        where: eq(masterFragrances.id, input.fragranceId),
      });
      if (!fragrance) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Парфум не знайдено в каталозі",
        });
      }

      // Insert listing
      const [listing] = await ctx.db
        .insert(sellerListings)
        .values({
          sellerId: ctx.session.user.id,
          fragranceId: input.fragranceId,
          type: input.type,
          condition: input.condition,
          volumeMl: input.volumeMl,
          remainingMl: input.remainingMl ?? null,
          price: input.price,
          quantity: input.quantity,
          comment: input.comment ?? null,
        })
        .returning();

      return listing;
    }),

  /**
   * List seller's own listings with pagination (Story 3.2, AC #1).
   * Includes first image (position 0) and fragrance data.
   * Sorted by created_at DESC. 20 per page.
   */
  listMyListings: sellerProcedure
    .input(
      z.object({
        page: z.number().int().positive().default(1),
        limit: z.number().int().positive().max(50).default(20),
      }),
    )
    .query(async ({ input, ctx }) => {
      const offset = (input.page - 1) * input.limit;

      const [listings, totalResult] = await Promise.all([
        ctx.db.query.sellerListings.findMany({
          where: eq(sellerListings.sellerId, ctx.session.user.id),
          with: {
            fragrance: {
              columns: {
                name: true,
                brand: true,
                imageUrl: true,
                slug: true,
              },
            },
            images: {
              where: eq(listingImages.position, 0),
              limit: 1,
            },
          },
          orderBy: desc(sellerListings.createdAt),
          limit: input.limit,
          offset,
        }),
        ctx.db
          .select({ total: count() })
          .from(sellerListings)
          .where(eq(sellerListings.sellerId, ctx.session.user.id)),
      ]);

      const total = totalResult[0]?.total ?? 0;

      return {
        listings,
        total,
        page: input.page,
        totalPages: Math.ceil(total / input.limit),
      };
    }),

  /**
   * Get a single listing owned by the seller (Story 3.2, AC #2).
   * Includes fragrance data and all images.
   */
  getMyListing: sellerProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const listing = await ctx.db.query.sellerListings.findFirst({
        where: and(
          eq(sellerListings.id, input.id),
          eq(sellerListings.sellerId, ctx.session.user.id),
        ),
        with: {
          fragrance: true,
          images: {
            orderBy: asc(listingImages.position),
          },
        },
      });

      if (!listing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Оголошення не знайдено",
        });
      }

      return listing;
    }),

  /**
   * Update a listing's editable fields (Story 3.2, AC #2).
   * Only price, quantity, comment can be changed.
   * Triggers ISR revalidation of product page.
   */
  updateListing: sellerProcedure
    .input(updateListingSchema)
    .mutation(async ({ input, ctx }) => {
      // Verify ownership
      const existing = await ctx.db.query.sellerListings.findFirst({
        where: and(
          eq(sellerListings.id, input.id),
          eq(sellerListings.sellerId, ctx.session.user.id),
        ),
        with: {
          fragrance: { columns: { slug: true } },
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Оголошення не знайдено",
        });
      }

      const updateData: Partial<typeof sellerListings.$inferInsert> = {};
      if (input.price !== undefined) updateData.price = input.price;
      if (input.quantity !== undefined) updateData.quantity = input.quantity;
      if (input.comment !== undefined) updateData.comment = input.comment;

      const [updated] = await ctx.db
        .update(sellerListings)
        .set(updateData)
        .where(eq(sellerListings.id, input.id))
        .returning();

      // ISR revalidation
      if (existing.fragrance?.slug) {
        revalidatePath(`/catalog/${existing.fragrance.slug}`);
      }

      return updated;
    }),

  /**
   * Toggle listing active/inactive (Story 3.2, AC #3).
   * Triggers ISR revalidation.
   */
  toggleListingActive: sellerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const existing = await ctx.db.query.sellerListings.findFirst({
        where: and(
          eq(sellerListings.id, input.id),
          eq(sellerListings.sellerId, ctx.session.user.id),
        ),
        with: {
          fragrance: { columns: { slug: true } },
        },
      });

      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Оголошення не знайдено",
        });
      }

      const [updated] = await ctx.db
        .update(sellerListings)
        .set({ isActive: !existing.isActive })
        .where(eq(sellerListings.id, input.id))
        .returning();

      // ISR revalidation
      if (existing.fragrance?.slug) {
        revalidatePath(`/catalog/${existing.fragrance.slug}`);
      }

      return { isActive: updated!.isActive };
    }),

  /**
   * Reorder listing images (Story 3.2, AC #7).
   * Updates positions to match provided order.
   */
  reorderListingImages: sellerProcedure
    .input(
      z.object({
        listingId: z.string(),
        imageIds: z.array(z.string()),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // Verify listing ownership
      const listing = await ctx.db.query.sellerListings.findFirst({
        where: and(
          eq(sellerListings.id, input.listingId),
          eq(sellerListings.sellerId, ctx.session.user.id),
        ),
      });

      if (!listing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Оголошення не знайдено",
        });
      }

      // Update positions in a transaction to ensure consistency
      return await ctx.db.transaction(async (tx) => {
        for (let i = 0; i < input.imageIds.length; i++) {
          await tx
            .update(listingImages)
            .set({ position: i })
            .where(
              and(
                eq(listingImages.id, input.imageIds[i]!),
                eq(listingImages.listingId, input.listingId),
              ),
            );
        }

        // Return updated images
        return await tx.query.listingImages.findMany({
          where: eq(listingImages.listingId, input.listingId),
          orderBy: asc(listingImages.position),
        });
      });
    }),
});
