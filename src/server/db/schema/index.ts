/**
 * Barrel export for all Drizzle schemas.
 * Re-export the base schema (users, accounts, sessions, verification_tokens, posts).
 */
export * from "../schema";

/**
 * Catalog domain: master_fragrances, fragrance_notes, fragrance_requests.
 * Story 2.1
 */
export * from "./catalog";
