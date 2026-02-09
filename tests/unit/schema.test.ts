import { describe, it, expect } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  users,
  accounts,
  sessions,
  verificationTokens,
  userRoleEnum,
} from "~/server/db/schema";

describe("DB Schema (AC #1, #2)", () => {
  it("users table exists with fragrance_ prefix", () => {
    expect(getTableName(users)).toBe("fragrance_user");
  });

  it("users table has role and passwordHash columns", () => {
    const columnNames = Object.keys(users);
    expect(columnNames).toContain("role");
    expect(columnNames).toContain("passwordHash");
    expect(columnNames).toContain("email");
    expect(columnNames).toContain("createdAt");
    expect(columnNames).toContain("updatedAt");
  });

  it("userRoleEnum has buyer, seller, admin values", () => {
    expect(userRoleEnum.enumValues).toEqual(["buyer", "seller", "admin"]);
  });

  it("accounts table exists for OAuth (NextAuth standard)", () => {
    expect(getTableName(accounts)).toBe("fragrance_account");
  });

  it("sessions table exists (NextAuth standard)", () => {
    expect(getTableName(sessions)).toBe("fragrance_session");
  });

  it("verificationTokens table exists for password reset", () => {
    expect(getTableName(verificationTokens)).toBe(
      "fragrance_verification_token",
    );
  });
});
