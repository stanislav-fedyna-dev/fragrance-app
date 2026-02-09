import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

import { getRouteGroup, hasRequiredRole } from "~/lib/rbac";
import type { UserRole } from "~/lib/rbac";

/**
 * Middleware chain: Rate Limiter → Auth Check → RBAC → Route Handler
 * Story 1.2: Rate limiting for auth routes.
 * Story 1.3: RBAC for all route groups.
 */

// ─── Rate Limiter (Story 1.2, AC #7) ───────────────────
const RATE_LIMIT = 10;
const WINDOW_MS = 60_000; // 1 minute

const rateLimitMap = new Map<
  string,
  { count: number; resetTime: number }
>();

/**
 * Cleanup stale entries every 5 minutes.
 *
 * NOTE (Tech Debt): setInterval in Edge Runtime / middleware may not persist
 * across cold starts or serverless invocations. For MVP this is acceptable —
 * stale entries are also cleaned lazily in isRateLimited(). In production,
 * replace with Redis-based rate limiting (see architecture doc).
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of rateLimitMap) {
    if (now > value.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60_000);

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT;
}

// ─── Middleware (Story 1.3, AC #1-4) ────────────────────
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Rate limiting for auth routes (Story 1.2)
  const isAuthRoute =
    pathname.startsWith("/api/auth") ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (isAuthRoute) {
    const ip = getClientIp(request);

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Забагато спроб. Спробуйте через хвилину" },
        { status: 429 },
      );
    }
  }

  // 2. Determine route group
  const routeGroup = getRouteGroup(pathname);

  // Public and API routes pass through without auth check
  if (routeGroup === "public" || routeGroup === "api") {
    return NextResponse.next();
  }

  // 3. Get session token (JWT strategy — no DB hit in middleware)
  const token = await getToken({ req: request });
  const role = (token?.role as UserRole) ?? null;

  // 4. Auth routes: redirect authenticated users away
  if (routeGroup === "auth") {
    if (token) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  // 5. Protected routes: require authentication
  if (!token) {
    if (routeGroup === "buyer") {
      // AC #2: redirect to login with callbackUrl
      const callbackUrl = encodeURIComponent(pathname);
      return NextResponse.redirect(
        new URL(`/login?callbackUrl=${callbackUrl}`, request.url),
      );
    }
    // Seller/Admin without session → login
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 6. Role-based access check (AC #3, #4)
  if (!hasRequiredRole(routeGroup, role)) {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/webhooks).*)"],
};
