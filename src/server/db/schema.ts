import { relations } from "drizzle-orm";
import {
  index,
  pgEnum,
  pgTableCreator,
  primaryKey,
  timestamp,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";
/** NextAuth account type — matches AdapterAccount["type"] without runtime import. */
type AccountType = "oauth" | "oidc" | "email" | "webauthn";

/**
 * Multi-project schema feature of Drizzle ORM.
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const createTable = pgTableCreator((name) => `fragrance_${name}`);

// ─── Enums ──────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", ["buyer", "seller", "admin"]);
export const sellerTypeEnum = pgEnum("seller_type", ["fop", "individual"]);
export const verificationStatusEnum = pgEnum("verification_status", [
  "pending",
  "verified",
  "rejected",
]);

// ─── Users (AC #1, #2) ─────────────────────────────────
export const users = createTable("user", (d) => ({
  id: d
    .varchar({ length: 255 })
    .notNull()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: d.varchar({ length: 255 }),
  email: d.varchar({ length: 255 }).notNull().unique(),
  emailVerified: d.timestamp({ mode: "date", withTimezone: true }),
  image: d.varchar({ length: 255 }),
  role: userRoleEnum("role").notNull().default("buyer"),
  passwordHash: d.text("password_hash"), // nullable for OAuth-only users
  createdAt: d
    .timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: d
    .timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
}));

export const usersRelations = relations(users, ({ many, one }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  sellerProfile: one(sellerProfiles),
}));

// ─── Accounts (NextAuth standard) ──────────────────────
export const accounts = createTable(
  "account",
  (d) => ({
    userId: d
      .varchar({ length: 255 })
      .notNull()
      .references(() => users.id),
    type: d.varchar({ length: 255 }).$type<AccountType>().notNull(),
    provider: d.varchar({ length: 255 }).notNull(),
    providerAccountId: d.varchar({ length: 255 }).notNull(),
    refresh_token: d.text(),
    access_token: d.text(),
    expires_at: d.integer(),
    token_type: d.varchar({ length: 255 }),
    scope: d.varchar({ length: 255 }),
    id_token: d.text(),
    session_state: d.varchar({ length: 255 }),
  }),
  (t) => [
    primaryKey({ columns: [t.provider, t.providerAccountId] }),
    index("account_user_id_idx").on(t.userId),
  ],
);

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

// ─── Sessions (NextAuth standard) ──────────────────────
export const sessions = createTable(
  "session",
  (d) => ({
    sessionToken: d.varchar({ length: 255 }).notNull().primaryKey(),
    userId: d
      .varchar({ length: 255 })
      .notNull()
      .references(() => users.id),
    expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
  }),
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

// ─── Verification Tokens (NextAuth standard) ───────────
export const verificationTokens = createTable(
  "verification_token",
  (d) => ({
    identifier: d.varchar({ length: 255 }).notNull(),
    token: d.varchar({ length: 255 }).notNull(),
    expires: d.timestamp({ mode: "date", withTimezone: true }).notNull(),
  }),
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

// ─── Posts (T3 scaffold — will be removed in future stories) ──
export const posts = createTable(
  "post",
  (d) => ({
    id: d.integer().primaryKey().generatedByDefaultAsIdentity(),
    name: d.varchar({ length: 256 }),
    createdById: d
      .varchar({ length: 255 })
      .notNull()
      .references(() => users.id),
    createdAt: d
      .timestamp({ withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  }),
  (t) => [
    index("created_by_idx").on(t.createdById),
    index("name_idx").on(t.name),
  ],
);

// ─── Seller Profiles (Story 1.4, AC #2, #3, #4) ────────
export const sellerProfiles = createTable(
  "seller_profile",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: d
      .varchar("user_id", { length: 255 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" })
      .unique(),
    type: sellerTypeEnum("type").notNull(),
    companyName: d.text("company_name"), // FOP only
    edrpou: d.text("edrpou"), // FOP only, 8 digits
    fullName: d.text("full_name"), // Individual only
    idNumber: d.text("id_number"), // Individual only
    phone: d.text("phone").notNull(),
    telegramChatId: d.text("telegram_chat_id"),
    verificationStatus: verificationStatusEnum("verification_status")
      .notNull()
      .default("pending"),
    verifiedAt: d.timestamp("verified_at", { mode: "date", withTimezone: true }),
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
  (t) => [index("seller_profile_user_id_idx").on(t.userId)],
);

export const sellerProfilesRelations = relations(
  sellerProfiles,
  ({ one, many }) => ({
    user: one(users, {
      fields: [sellerProfiles.userId],
      references: [users.id],
    }),
    documents: many(sellerDocuments),
  }),
);

// ─── Seller Documents (Story 1.4, AC #5) ───────────────
export const sellerDocuments = createTable(
  "seller_document",
  (d) => ({
    id: d
      .varchar({ length: 255 })
      .notNull()
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sellerProfileId: d
      .varchar("seller_profile_id", { length: 255 })
      .notNull()
      .references(() => sellerProfiles.id, { onDelete: "cascade" }),
    type: d.text("type").notNull(), // 'fop_certificate', 'passport', 'id_card', etc.
    fileUrl: d.text("file_url").notNull(),
    uploadedAt: d
      .timestamp("uploaded_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  }),
  (t) => [index("seller_doc_profile_id_idx").on(t.sellerProfileId)],
);

export const sellerDocumentsRelations = relations(
  sellerDocuments,
  ({ one }) => ({
    sellerProfile: one(sellerProfiles, {
      fields: [sellerDocuments.sellerProfileId],
      references: [sellerProfiles.id],
    }),
  }),
);
