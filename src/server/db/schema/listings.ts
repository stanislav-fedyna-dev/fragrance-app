/**
 * Listings domain schema: seller_listings, listing_images.
 * Story 3.1 — AC #1, #2
 */
import { relations } from "drizzle-orm";
import { index, pgEnum, timestamp, text, integer } from "drizzle-orm/pg-core";
import { createTable, users } from "../schema";
import { masterFragrances } from "./catalog";

// ─── Enums ──────────────────────────────────────────────
export const listingTypeEnum = pgEnum("listing_type", [
  "bottle",
  "decant",
  "miniature",
]);

export const listingConditionEnum = pgEnum("listing_condition", [
  "new",
  "used",
]);

// ─── Seller Listings (AC #1) ────────────────────────────
export const sellerListings = createTable(
  "seller_listing",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sellerId: d
      .varchar("seller_id", { length: 255 })
      .notNull()
      .references(() => users.id),
    fragranceId: d
      .varchar("fragrance_id", { length: 255 })
      .notNull()
      .references(() => masterFragrances.id),
    type: listingTypeEnum("type").notNull(),
    condition: listingConditionEnum("condition").notNull(),
    volumeMl: integer("volume_ml").notNull(),
    remainingMl: integer("remaining_ml"), // only for used items
    price: integer("price").notNull(), // kopiykas
    quantity: integer("quantity").notNull().default(1),
    comment: text("comment"),
    isActive: d.boolean("is_active").notNull().default(true),
    createdAt: d
      .timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: d
      .timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  }),
  (t) => [
    index("idx_listings_seller_active").on(t.sellerId, t.isActive),
    index("idx_listings_fragrance_active").on(t.fragranceId, t.isActive),
  ],
);

// ─── Listing Images (AC #2) ─────────────────────────────
export const listingImages = createTable(
  "listing_image",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    listingId: d
      .varchar("listing_id", { length: 255 })
      .notNull()
      .references(() => sellerListings.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    position: integer("position").notNull(),
    blurPlaceholder: text("blur_placeholder"), // base64 data URI for Next.js Image blur
    createdAt: d
      .timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  }),
  (t) => [index("idx_listing_images_listing_id").on(t.listingId)],
);

// ─── Relations ──────────────────────────────────────────
export const sellerListingsRelations = relations(
  sellerListings,
  ({ one, many }) => ({
    seller: one(users, {
      fields: [sellerListings.sellerId],
      references: [users.id],
    }),
    fragrance: one(masterFragrances, {
      fields: [sellerListings.fragranceId],
      references: [masterFragrances.id],
    }),
    images: many(listingImages),
  }),
);

export const listingImagesRelations = relations(listingImages, ({ one }) => ({
  listing: one(sellerListings, {
    fields: [listingImages.listingId],
    references: [sellerListings.id],
  }),
}));
