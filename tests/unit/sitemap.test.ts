/**
 * Dynamic sitemap tests — Story 2.5, AC #5.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock DB
const mockFragrances = [
  { slug: "dior-sauvage-edp", updatedAt: new Date("2026-01-15") },
  { slug: "chanel-no-5-edp", updatedAt: new Date("2026-01-20") },
];

vi.mock("~/server/db", () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockResolvedValue(mockFragrances),
    }),
  },
}));

vi.mock("~/server/db/schema/catalog", () => ({
  masterFragrances: {
    slug: "slug",
    updatedAt: "updated_at",
  },
}));

describe("Sitemap XML (Story 2.5, AC #5)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://parfum-market.ua");
  });

  it("generates valid XML sitemap with static and product pages", async () => {
    const { generateSitemapXml } = await import("~/lib/sitemap");

    const xml = await generateSitemapXml(mockFragrances);

    // Valid XML header
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain("http://www.sitemaps.org/schemas/sitemap/0.9");

    // Static pages present
    expect(xml).toContain("<loc>https://parfum-market.ua/</loc>");
    expect(xml).toContain("<loc>https://parfum-market.ua/catalog</loc>");

    // Product pages from DB
    expect(xml).toContain(
      "<loc>https://parfum-market.ua/catalog/dior-sauvage-edp</loc>",
    );
    expect(xml).toContain(
      "<loc>https://parfum-market.ua/catalog/chanel-no-5-edp</loc>",
    );
  });

  it("includes <lastmod> for product pages", async () => {
    const { generateSitemapXml } = await import("~/lib/sitemap");
    const xml = await generateSitemapXml(mockFragrances);

    expect(xml).toContain("<lastmod>2026-01-15</lastmod>");
    expect(xml).toContain("<lastmod>2026-01-20</lastmod>");
  });

  it("has correct priorities: home=1.0, catalog=0.9, products=0.8", async () => {
    const { generateSitemapXml } = await import("~/lib/sitemap");
    const xml = await generateSitemapXml(mockFragrances);

    // Home page priority 1.0
    expect(xml).toMatch(
      /<url>\s*<loc>https:\/\/parfum-market\.ua\/<\/loc>[\s\S]*?<priority>1\.0<\/priority>/,
    );
    // Catalog page priority 0.9
    expect(xml).toMatch(
      /<url>\s*<loc>https:\/\/parfum-market\.ua\/catalog<\/loc>[\s\S]*?<priority>0\.9<\/priority>/,
    );
    // Product pages priority 0.8
    expect(xml).toMatch(
      /<url>\s*<loc>https:\/\/parfum-market\.ua\/catalog\/dior-sauvage-edp<\/loc>[\s\S]*?<priority>0\.8<\/priority>/,
    );
  });

  it("includes <changefreq> for all pages", async () => {
    const { generateSitemapXml } = await import("~/lib/sitemap");
    const xml = await generateSitemapXml(mockFragrances);

    // Static pages: daily
    expect(xml).toContain("<changefreq>daily</changefreq>");
    // Product pages: weekly
    expect(xml).toContain("<changefreq>weekly</changefreq>");
  });

  it("does not include private routes", async () => {
    const { generateSitemapXml } = await import("~/lib/sitemap");
    const xml = await generateSitemapXml(mockFragrances);

    expect(xml).not.toContain("/api/");
    expect(xml).not.toContain("/(seller)");
    expect(xml).not.toContain("/(admin)");
    expect(xml).not.toContain("/admin");
  });
});
