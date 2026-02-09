/**
 * Database seed script.
 * Run with: pnpm db:seed
 *
 * Story 2.1, AC #4: Inserts 500+ fragrances + admin user. Idempotent.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { sql } from "drizzle-orm";
import { hash } from "bcryptjs";

import * as schema from "../src/server/db/schema";
import {
  masterFragrances,
  fragranceNotes,
} from "../src/server/db/schema/catalog";
import { users } from "../src/server/db/schema";
import { generateFragranceSlug } from "../src/lib/slug";
import { getSeedData } from "./data/fragrances";

// Direct connection (not using env helper since this runs outside Next.js)
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("❌ DATABASE_URL is not set");
  process.exit(1);
}

const conn = postgres(DATABASE_URL);
const db = drizzle(conn, { schema });

async function main() {
  console.log("🌱 Starting seed...");

  // ── 1. Enable pg_trgm extension (AC #2) ────────────
  await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
  console.log("✅ pg_trgm extension enabled");

  // ── 2. Create trigram indexes (AC #2) ──────────────
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS idx_fragrances_name_trgm
      ON fragrance_master_fragrance USING gin(name gin_trgm_ops)
  `);
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS idx_fragrances_brand_trgm
      ON fragrance_master_fragrance USING gin(brand gin_trgm_ops)
  `);
  console.log("✅ Trigram indexes created");

  // ── 3. Seed admin user (AC #4) ─────────────────────
  const adminPasswordHash = await hash("admin123456", 12);
  await db
    .insert(users)
    .values({
      name: "Admin",
      email: "admin@fragrance.ua",
      role: "admin",
      passwordHash: adminPasswordHash,
    })
    .onConflictDoNothing({ target: users.email });
  console.log("✅ Admin user seeded");

  // ── 4. Seed fragrances (AC #4) ─────────────────────
  const fragrances = getSeedData();
  let insertedCount = 0;
  let notesCount = 0;

  for (const f of fragrances) {
    const slug = generateFragranceSlug(f.brand, f.name, f.concentration);

    const [inserted] = await db
      .insert(masterFragrances)
      .values({
        name: f.name,
        brand: f.brand,
        slug,
        concentration: f.concentration,
        gender: f.gender,
        year: f.year,
        perfumer: f.perfumer,
        description: f.description,
      })
      .onConflictDoNothing({ target: masterFragrances.slug })
      .returning();

    if (inserted) {
      insertedCount++;
      if (f.notes.length > 0) {
        await db.insert(fragranceNotes).values(
          f.notes.map((note) => ({
            fragranceId: inserted.id,
            type: note.type,
            name: note.name,
          })),
        );
        notesCount += f.notes.length;
      }
    }
  }

  console.log(
    `✅ Seed complete: ${insertedCount} fragrances, ${notesCount} notes inserted (${fragrances.length} total in data)`,
  );
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await conn.end();
    process.exit(0);
  });
