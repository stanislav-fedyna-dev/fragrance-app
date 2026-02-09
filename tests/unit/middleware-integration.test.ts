import { describe, it, expect } from "vitest";
import { getRouteGroup, hasRequiredRole, type UserRole } from "~/lib/rbac";

/**
 * Middleware integration verification (Story 1.3, Task 6).
 *
 * Tests the complete RBAC flow: route matching + role validation
 * for each acceptance criterion.
 *
 * Note: Full middleware testing (NextRequest/NextResponse, getToken mock)
 * requires next-auth server runtime. These tests verify the RBAC logic
 * that the middleware depends on, covering all AC scenarios.
 */

/** Simulate middleware decision: can user access this path? */
function canAccess(pathname: string, role: UserRole | null): {
  allowed: boolean;
  action: "pass" | "redirect-login" | "redirect-login-callback" | "forbidden" | "redirect-home";
} {
  const group = getRouteGroup(pathname);

  // Public & API: always pass
  if (group === "public" || group === "api") {
    return { allowed: true, action: "pass" };
  }

  // Auth routes: redirect authenticated users away
  if (group === "auth") {
    if (role !== null) {
      return { allowed: false, action: "redirect-home" };
    }
    return { allowed: true, action: "pass" };
  }

  // Protected routes: check auth first
  if (role === null) {
    if (group === "buyer") {
      return { allowed: false, action: "redirect-login-callback" };
    }
    return { allowed: false, action: "redirect-login" };
  }

  // Role check
  if (!hasRequiredRole(group, role)) {
    return { allowed: false, action: "forbidden" };
  }

  return { allowed: true, action: "pass" };
}

describe("AC #1: Public routes pass through without authentication", () => {
  const publicPaths = ["/", "/catalog", "/catalog/perfume-123", "/about"];

  for (const path of publicPaths) {
    it(`guest can access ${path}`, () => {
      expect(canAccess(path, null).allowed).toBe(true);
    });

    it(`buyer can access ${path}`, () => {
      expect(canAccess(path, "buyer").allowed).toBe(true);
    });
  }
});

describe("AC #2: Buyer routes redirect unauthenticated to /login?callbackUrl=", () => {
  const buyerPaths = ["/profile", "/orders", "/orders/123", "/favorites", "/checkout"];

  for (const path of buyerPaths) {
    it(`unauthenticated user redirected from ${path}`, () => {
      const result = canAccess(path, null);
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("redirect-login-callback");
    });

    it(`buyer can access ${path}`, () => {
      expect(canAccess(path, "buyer").allowed).toBe(true);
    });

    it(`seller can access ${path}`, () => {
      expect(canAccess(path, "seller").allowed).toBe(true);
    });

    it(`admin can access ${path}`, () => {
      expect(canAccess(path, "admin").allowed).toBe(true);
    });
  }
});

describe("AC #3: Seller routes require seller role, buyer gets 403", () => {
  const sellerPaths = ["/seller", "/seller/dashboard", "/seller/listings"];

  for (const path of sellerPaths) {
    it(`unauthenticated user redirected from ${path}`, () => {
      const result = canAccess(path, null);
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("redirect-login");
    });

    it(`buyer accessing ${path} gets 403`, () => {
      const result = canAccess(path, "buyer");
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("forbidden");
    });

    it(`seller can access ${path}`, () => {
      expect(canAccess(path, "seller").allowed).toBe(true);
    });

    it(`admin can access ${path}`, () => {
      expect(canAccess(path, "admin").allowed).toBe(true);
    });
  }
});

describe("AC #4: Admin routes require admin role, non-admin gets 403", () => {
  const adminPaths = ["/admin", "/admin/dashboard", "/admin/users"];

  for (const path of adminPaths) {
    it(`unauthenticated user redirected from ${path}`, () => {
      const result = canAccess(path, null);
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("redirect-login");
    });

    it(`buyer accessing ${path} gets 403`, () => {
      const result = canAccess(path, "buyer");
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("forbidden");
    });

    it(`seller accessing ${path} gets 403`, () => {
      const result = canAccess(path, "seller");
      expect(result.allowed).toBe(false);
      expect(result.action).toBe("forbidden");
    });

    it(`admin can access ${path}`, () => {
      expect(canAccess(path, "admin").allowed).toBe(true);
    });
  }
});

describe("AC #5: tRPC procedures throw correct errors (tested in trpc-guards.test.ts)", () => {
  it("api routes pass through middleware (tRPC handles own auth)", () => {
    expect(canAccess("/api/trpc/user.me", null).action).toBe("pass");
    expect(canAccess("/api/trpc/seller.listings", "buyer").action).toBe("pass");
  });
});

describe("AC #6: Public layout renders correctly (tested in layout-components.test.tsx)", () => {
  it("auth routes redirect authenticated users away", () => {
    const result = canAccess("/login", "buyer");
    expect(result.allowed).toBe(false);
    expect(result.action).toBe("redirect-home");
  });

  it("auth routes allow unauthenticated users", () => {
    expect(canAccess("/login", null).allowed).toBe(true);
    expect(canAccess("/register", null).allowed).toBe(true);
  });
});
