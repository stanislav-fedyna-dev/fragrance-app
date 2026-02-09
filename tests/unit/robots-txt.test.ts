/**
 * robots.txt validation — Story 2.5, AC #6.
 * Tests the dynamic robots() function instead of static file.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://parfum-market.ua");
});

describe("robots.ts (Story 2.5, AC #6)", () => {
  it("returns rules allowing all crawlers", async () => {
    const { default: robots } = await import("~/app/robots");
    const result = robots();
    expect(result.rules).toBeDefined();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const mainRule = rules.find((r) => r.userAgent === "*");
    expect(mainRule).toBeDefined();
    expect(mainRule!.allow).toBe("/");
  });

  it("disallows /api/", async () => {
    const { default: robots } = await import("~/app/robots");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const mainRule = rules.find((r) => r.userAgent === "*");
    expect(mainRule!.disallow).toContain("/api/");
  });

  it("disallows /(seller)/", async () => {
    const { default: robots } = await import("~/app/robots");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const mainRule = rules.find((r) => r.userAgent === "*");
    expect(mainRule!.disallow).toContain("/(seller)/");
  });

  it("disallows /(admin)/", async () => {
    const { default: robots } = await import("~/app/robots");
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    const mainRule = rules.find((r) => r.userAgent === "*");
    expect(mainRule!.disallow).toContain("/(admin)/");
  });

  it("references sitemap URL using SITE_URL", async () => {
    const { default: robots } = await import("~/app/robots");
    const result = robots();
    expect(result.sitemap).toBe(
      "https://parfum-market.ua/api/sitemap.xml",
    );
  });
});
