-- Story 2.1, AC #2: pg_trgm extension + trigram indexes for fuzzy search
-- The GIN tsvector index is defined in the Drizzle schema (catalog.ts).
-- Trigram indexes require raw SQL because Drizzle doesn't support gin_trgm_ops natively.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_fragrances_name_trgm
  ON fragrance_master_fragrance USING gin(name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_fragrances_brand_trgm
  ON fragrance_master_fragrance USING gin(brand gin_trgm_ops);
