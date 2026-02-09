/**
 * Catalog domain schema: master_fragrances, fragrance_notes, fragrance_requests.
 * Story 2.1 — AC #1, #2, #3, #7
 */
import { relations, sql } from "drizzle-orm";
import { index, pgEnum, timestamp, text, integer } from "drizzle-orm/pg-core";
import { createTable, users } from "../schema";

// ─── Enums ──────────────────────────────────────────────
export const concentrationEnum = pgEnum("concentration", [
  "edt",
  "edp",
  "parfum",
  "cologne",
  "eau_fraiche",
]);

export const genderEnum = pgEnum("gender", [
  "masculine",
  "feminine",
  "unisex",
]);

export const noteTypeEnum = pgEnum("note_type", ["top", "heart", "base"]);

export const requestStatusEnum = pgEnum("request_status", [
  "pending",
  "approved",
  "rejected",
]);

// ─── Master Fragrances (AC #1) ──────────────────────────
export const masterFragrances = createTable(
  "master_fragrance",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: d.text("name").notNull(),
    brand: d.text("brand").notNull(),
    slug: d.text("slug").notNull().unique(),
    concentration: concentrationEnum("concentration").notNull(),
    gender: genderEnum("gender").notNull(),
    year: d.integer("year"),
    perfumer: d.text("perfumer"),
    description: d.text("description"),
    imageUrl: d.text("image_url"),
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
    // GIN index for full-text search (AC #2)
    index("idx_fragrances_fts").using(
      "gin",
      sql`to_tsvector('simple', ${t.name} || ' ' || ${t.brand})`,
    ),
  ],
);

// ─── Fragrance Notes (AC #1) ────────────────────────────
export const fragranceNotes = createTable(
  "fragrance_note",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    fragranceId: d
      .varchar("fragrance_id", { length: 255 })
      .notNull()
      .references(() => masterFragrances.id, { onDelete: "cascade" }),
    type: noteTypeEnum("type").notNull(),
    name: d.text("name").notNull(),
  }),
  (t) => [index("fragrance_note_fragrance_id_idx").on(t.fragranceId)],
);

// ─── Fragrance Requests (AC #7, Story 2.5 AC #8) ────────
export const fragranceRequests = createTable(
  "fragrance_request",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    fragranceName: d.text("fragrance_name").notNull(),
    brand: d.text("brand").notNull(),
    concentration: concentrationEnum("concentration"),
    notes: d.text("notes"),
    requesterSellerId: d
      .varchar("requester_seller_id", { length: 255 })
      .notNull()
      .references(() => users.id),
    status: requestStatusEnum("status").notNull().default("pending"),
    adminNotes: d.text("admin_notes"),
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
  (t) => [index("fragrance_request_seller_id_idx").on(t.requesterSellerId)],
);

// ─── Relations ──────────────────────────────────────────
export const masterFragrancesRelations = relations(
  masterFragrances,
  ({ many }) => ({
    notes: many(fragranceNotes),
  }),
);

export const fragranceNotesRelations = relations(fragranceNotes, ({ one }) => ({
  fragrance: one(masterFragrances, {
    fields: [fragranceNotes.fragranceId],
    references: [masterFragrances.id],
  }),
}));

export const fragranceRequestsRelations = relations(
  fragranceRequests,
  ({ one }) => ({
    requester: one(users, {
      fields: [fragranceRequests.requesterSellerId],
      references: [users.id],
    }),
  }),
);
