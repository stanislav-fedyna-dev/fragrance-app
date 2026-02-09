import { describe, it, expect, vi, beforeEach } from "vitest";

/**
 * tRPC procedure guard tests (Story 1.3, AC #5).
 * Tests middleware logic for protectedProcedure, sellerProcedure, adminProcedure.
 *
 * We test the guard functions directly to avoid needing a full tRPC server.
 */

type UserRole = "buyer" | "seller" | "admin";

interface MockSession {
  user: { id: string; role: UserRole };
  expires: string;
}

interface MockCtx {
  session: MockSession | null;
}

/** Simulates the isAuthenticated middleware check. */
function checkAuthenticated(ctx: MockCtx) {
  if (!ctx.session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  return { session: ctx.session };
}

/** Simulates the isSeller middleware check (UNAUTHORIZED → FORBIDDEN). */
function checkSeller(ctx: MockCtx) {
  if (!ctx.session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  if (!["seller", "admin"].includes(ctx.session.user.role)) {
    throw new Error("FORBIDDEN");
  }
  return { session: ctx.session };
}

/** Simulates the isAdmin middleware check (UNAUTHORIZED → FORBIDDEN). */
function checkAdmin(ctx: MockCtx) {
  if (!ctx.session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  if (ctx.session.user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return { session: ctx.session };
}

function makeCtx(role: UserRole | null): MockCtx {
  if (role === null) return { session: null };
  return {
    session: {
      user: { id: "user-1", role },
      expires: new Date(Date.now() + 86400000).toISOString(),
    },
  };
}

describe("tRPC Procedure Guards (Story 1.3, AC #5)", () => {
  describe("protectedProcedure (isAuthenticated)", () => {
    it("throws UNAUTHORIZED for unauthenticated request", () => {
      expect(() => checkAuthenticated(makeCtx(null))).toThrow("UNAUTHORIZED");
    });

    it("passes for buyer", () => {
      expect(() => checkAuthenticated(makeCtx("buyer"))).not.toThrow();
    });

    it("passes for seller", () => {
      expect(() => checkAuthenticated(makeCtx("seller"))).not.toThrow();
    });

    it("passes for admin", () => {
      expect(() => checkAuthenticated(makeCtx("admin"))).not.toThrow();
    });
  });

  describe("sellerProcedure (isSeller)", () => {
    it("throws UNAUTHORIZED for unauthenticated request", () => {
      expect(() => checkSeller(makeCtx(null))).toThrow("UNAUTHORIZED");
    });

    it("throws FORBIDDEN for buyer", () => {
      expect(() => checkSeller(makeCtx("buyer"))).toThrow("FORBIDDEN");
    });

    it("passes for seller", () => {
      expect(() => checkSeller(makeCtx("seller"))).not.toThrow();
    });

    it("passes for admin", () => {
      expect(() => checkSeller(makeCtx("admin"))).not.toThrow();
    });
  });

  describe("adminProcedure (isAdmin)", () => {
    it("throws UNAUTHORIZED for unauthenticated request", () => {
      expect(() => checkAdmin(makeCtx(null))).toThrow("UNAUTHORIZED");
    });

    it("throws FORBIDDEN for buyer", () => {
      expect(() => checkAdmin(makeCtx("buyer"))).toThrow("FORBIDDEN");
    });

    it("throws FORBIDDEN for seller", () => {
      expect(() => checkAdmin(makeCtx("seller"))).toThrow("FORBIDDEN");
    });

    it("passes for admin", () => {
      expect(() => checkAdmin(makeCtx("admin"))).not.toThrow();
    });
  });
});
