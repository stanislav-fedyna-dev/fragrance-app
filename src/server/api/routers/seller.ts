import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
} from "~/server/api/trpc";
import {
  sellerRegistrationSchema,
  documentUrlsSchema,
} from "~/lib/validators/seller";
import {
  sellerProfiles,
  sellerDocuments,
  users,
} from "~/server/db/schema";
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
});
