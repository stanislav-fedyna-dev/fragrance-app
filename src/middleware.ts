import { type NextRequest, NextResponse } from "next/server";

/**
 * In-memory rate limiter for auth routes (AC #7).
 * 10 req/min per IP for /api/auth/* and /(auth)/* routes.
 * MVP approach — production should use Redis.
 */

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

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate limit auth routes only
  const isAuthRoute =
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password");

  if (isAuthRoute) {
    const ip = getClientIp(request);

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Забагато спроб. Спробуйте через хвилину" },
        { status: 429 },
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/api/auth/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
