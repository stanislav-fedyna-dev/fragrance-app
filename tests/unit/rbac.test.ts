import { describe, it, expect } from "vitest";
import { getRouteGroup, hasRequiredRole } from "~/lib/rbac";

describe("RBAC Route Matching (Story 1.3)", () => {
  describe("getRouteGroup()", () => {
    // AC #1: Public routes pass through
    it("returns 'public' for root path", () => {
      expect(getRouteGroup("/")).toBe("public");
    });

    it("returns 'public' for unmatched paths", () => {
      expect(getRouteGroup("/about")).toBe("public");
      expect(getRouteGroup("/catalog")).toBe("public");
      expect(getRouteGroup("/catalog/perfume-123")).toBe("public");
    });

    // Auth routes
    it("returns 'auth' for auth pages", () => {
      expect(getRouteGroup("/login")).toBe("auth");
      expect(getRouteGroup("/register")).toBe("auth");
      expect(getRouteGroup("/forgot-password")).toBe("auth");
      expect(getRouteGroup("/reset-password")).toBe("auth");
    });

    // AC #2: Buyer routes
    it("returns 'buyer' for buyer-protected paths", () => {
      expect(getRouteGroup("/profile")).toBe("buyer");
      expect(getRouteGroup("/profile/edit")).toBe("buyer");
      expect(getRouteGroup("/orders")).toBe("buyer");
      expect(getRouteGroup("/orders/abc-123")).toBe("buyer");
      expect(getRouteGroup("/favorites")).toBe("buyer");
      expect(getRouteGroup("/checkout")).toBe("buyer");
      expect(getRouteGroup("/settings")).toBe("buyer");
    });

    // AC #3: Seller routes
    it("returns 'seller' for /seller paths", () => {
      expect(getRouteGroup("/seller")).toBe("seller");
      expect(getRouteGroup("/seller/dashboard")).toBe("seller");
      expect(getRouteGroup("/seller/listings")).toBe("seller");
      expect(getRouteGroup("/seller/listings/new")).toBe("seller");
    });

    // AC #4: Admin routes
    it("returns 'admin' for /admin paths", () => {
      expect(getRouteGroup("/admin")).toBe("admin");
      expect(getRouteGroup("/admin/dashboard")).toBe("admin");
      expect(getRouteGroup("/admin/users")).toBe("admin");
      expect(getRouteGroup("/admin/users/123")).toBe("admin");
    });

    // API routes
    it("returns 'api' for /api paths", () => {
      expect(getRouteGroup("/api/trpc/something")).toBe("api");
      expect(getRouteGroup("/api/auth/callback/google")).toBe("api");
    });
  });

  describe("hasRequiredRole()", () => {
    // AC #1: Public routes — no role needed
    it("grants access to public routes for guests", () => {
      expect(hasRequiredRole("public", null)).toBe(true);
    });

    it("grants access to public routes for any role", () => {
      expect(hasRequiredRole("public", "buyer")).toBe(true);
      expect(hasRequiredRole("public", "seller")).toBe(true);
      expect(hasRequiredRole("public", "admin")).toBe(true);
    });

    // Auth routes — no role needed (redirect logic is in middleware)
    it("grants access to auth routes for guests", () => {
      expect(hasRequiredRole("auth", null)).toBe(true);
    });

    // API routes — tRPC handles auth
    it("grants access to api routes (tRPC handles auth)", () => {
      expect(hasRequiredRole("api", null)).toBe(true);
    });

    // AC #2: Buyer routes — any authenticated user
    it("denies buyer routes for guests", () => {
      expect(hasRequiredRole("buyer", null)).toBe(false);
    });

    it("grants buyer routes for buyer role", () => {
      expect(hasRequiredRole("buyer", "buyer")).toBe(true);
    });

    it("grants buyer routes for seller role", () => {
      expect(hasRequiredRole("buyer", "seller")).toBe(true);
    });

    it("grants buyer routes for admin role", () => {
      expect(hasRequiredRole("buyer", "admin")).toBe(true);
    });

    // AC #3: Seller routes — seller or admin
    it("denies seller routes for guests", () => {
      expect(hasRequiredRole("seller", null)).toBe(false);
    });

    it("denies seller routes for buyer", () => {
      expect(hasRequiredRole("seller", "buyer")).toBe(false);
    });

    it("grants seller routes for seller", () => {
      expect(hasRequiredRole("seller", "seller")).toBe(true);
    });

    it("grants seller routes for admin", () => {
      expect(hasRequiredRole("seller", "admin")).toBe(true);
    });

    // AC #4: Admin routes — admin only
    it("denies admin routes for guests", () => {
      expect(hasRequiredRole("admin", null)).toBe(false);
    });

    it("denies admin routes for buyer", () => {
      expect(hasRequiredRole("admin", "buyer")).toBe(false);
    });

    it("denies admin routes for seller", () => {
      expect(hasRequiredRole("admin", "seller")).toBe(false);
    });

    it("grants admin routes for admin", () => {
      expect(hasRequiredRole("admin", "admin")).toBe(true);
    });
  });
});
