"use client";

/**
 * Client-side auth utilities (Story 1.3, AC #6).
 *
 * Re-exports NextAuth client hooks for consistent import paths.
 * Server components should use `auth()` from `~/server/auth` instead.
 */
export { useSession, SessionProvider, signIn, signOut } from "next-auth/react";
