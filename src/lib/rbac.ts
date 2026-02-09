/**
 * RBAC route matching and role validation.
 * Used by middleware for route-level access control.
 *
 * Route Group → URL pattern mapping:
 *   (public)/*  → default (anything not matched below)
 *   (auth)/*    → /login, /register, /forgot-password, /reset-password
 *   (buyer)/*   → /profile, /orders, /favorites, /checkout, /settings
 *   (seller)/*  → /seller, /seller/*
 *   (admin)/*   → /admin, /admin/*
 *   api/*       → /api/* (handled by tRPC procedures, not middleware RBAC)
 */

/** Matches userRoleEnum values from schema. */
export type UserRole = "buyer" | "seller" | "admin";

export type RouteGroup = "public" | "auth" | "buyer" | "seller" | "admin" | "api";

/** Auth group: no auth required, redirect away if already logged in. */
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

/**
 * Buyer group: requires any authenticated user.
 * Extend this array as new buyer-only pages are created.
 */
const BUYER_PREFIXES = [
  "/profile",
  "/orders",
  "/favorites",
  "/checkout",
  "/settings",
  "/seller-register", // requires auth, but not seller role (buyer → seller flow)
];

/** Seller group prefix: requires seller or admin role. */
const SELLER_PREFIX = "/seller";

/** Admin group prefix: requires admin role. */
const ADMIN_PREFIX = "/admin";

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function matchesPrefixes(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => matchesPrefix(pathname, prefix));
}

/**
 * Determine which route group a pathname belongs to.
 * Order matters: more specific groups are checked first.
 */
export function getRouteGroup(pathname: string): RouteGroup {
  // API routes — tRPC procedures handle their own auth
  if (pathname.startsWith("/api/")) return "api";

  // Admin routes (before seller to avoid /admin matching /a*)
  if (matchesPrefix(pathname, ADMIN_PREFIX)) return "admin";

  // Seller routes
  if (matchesPrefix(pathname, SELLER_PREFIX)) return "seller";

  // Auth routes (exact match)
  if (AUTH_ROUTES.includes(pathname)) return "auth";

  // Buyer routes (prefix match)
  if (matchesPrefixes(pathname, BUYER_PREFIXES)) return "buyer";

  // Everything else is public
  return "public";
}

/**
 * Check if a user role satisfies the requirements for a route group.
 * Returns true if access should be granted.
 *
 * Role hierarchy: admin > seller > buyer > guest
 */
export function hasRequiredRole(
  group: RouteGroup,
  role: UserRole | null,
): boolean {
  switch (group) {
    case "public":
    case "auth":
    case "api":
      return true;
    case "buyer":
      return role !== null;
    case "seller":
      return role === "seller" || role === "admin";
    case "admin":
      return role === "admin";
  }
}
