/**
 * Pure search utility functions — no server dependencies.
 * Story 2.3, AC #4.
 */

/**
 * Sanitize user input for FTS: strip special chars that break tsquery.
 * Keeps Latin, Cyrillic, digits, spaces, hyphens, apostrophes.
 */
export function sanitizeSearchInput(query: string): string {
  return query.replace(/[^a-zA-Zа-яА-ЯіІїЇєЄґҐ0-9\s'-]/g, "").trim();
}

/**
 * Build tsquery from sanitized input.
 * Splits by whitespace and joins with `&` (AND).
 * Appends `:*` for prefix matching.
 */
export function buildTsQuery(sanitized: string): string {
  const terms = sanitized.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return "";
  return terms.map((t) => `${t}:*`).join(" & ");
}
