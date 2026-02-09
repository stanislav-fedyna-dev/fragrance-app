import { describe, it, expect } from "vitest";
import { hash, compare } from "bcryptjs";

const SALT_ROUNDS = 12;

describe("Password Hashing (AC #1)", () => {
  it("hashes password with bcryptjs", async () => {
    const password = "testpassword123";
    const hashed = await hash(password, SALT_ROUNDS);

    expect(hashed).not.toBe(password);
    expect(hashed).toMatch(/^\$2[aby]?\$/);
  });

  it("verifies correct password", async () => {
    const password = "testpassword123";
    const hashed = await hash(password, SALT_ROUNDS);

    const isValid = await compare(password, hashed);
    expect(isValid).toBe(true);
  });

  it("rejects incorrect password", async () => {
    const password = "testpassword123";
    const hashed = await hash(password, SALT_ROUNDS);

    const isValid = await compare("wrongpassword", hashed);
    expect(isValid).toBe(false);
  });

  it("produces different hashes for same password (salt)", async () => {
    const password = "testpassword123";
    const hash1 = await hash(password, SALT_ROUNDS);
    const hash2 = await hash(password, SALT_ROUNDS);

    expect(hash1).not.toBe(hash2);
    // Both should still verify
    expect(await compare(password, hash1)).toBe(true);
    expect(await compare(password, hash2)).toBe(true);
  });
});
