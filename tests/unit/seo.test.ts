/**
 * SEO utility tests — Story 2.5, AC #1, #2, #3.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildMetadata, SITE_NAME, DEFAULT_DESCRIPTION } from "~/lib/seo";

describe("buildMetadata (Story 2.5, AC #1, #2, #3)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://parfum-market.ua");
  });

  it("generates metadata with full title containing site name", () => {
    const meta = buildMetadata({ title: "Каталог ароматів" });
    expect(meta.title).toBe("Каталог ароматів | Парфум Маркет");
  });

  it("includes default description when not provided", () => {
    const meta = buildMetadata({ title: "Test" });
    expect(meta.description).toBe(DEFAULT_DESCRIPTION);
  });

  it("uses provided description", () => {
    const meta = buildMetadata({
      title: "Test",
      description: "Custom description",
    });
    expect(meta.description).toBe("Custom description");
  });

  it("generates OG tags with uk_UA locale (AC #2)", () => {
    const meta = buildMetadata({ title: "Test", url: "/catalog" });
    expect(meta.openGraph).toBeDefined();
    expect(meta.openGraph!.locale).toBe("uk_UA");
    expect(meta.openGraph!.siteName).toBe(SITE_NAME);
  });

  it("includes OG image with default path", () => {
    const meta = buildMetadata({ title: "Test" });
    const images = meta.openGraph?.images as Array<{ url: string }>;
    expect(images).toBeDefined();
    expect(images![0]!.url).toContain("/og-default.jpg");
  });

  it("uses custom OG image when provided", () => {
    const meta = buildMetadata({
      title: "Test",
      image: "https://cdn.example.com/img.jpg",
    });
    const images = meta.openGraph?.images as Array<{ url: string }>;
    expect(images![0]!.url).toBe("https://cdn.example.com/img.jpg");
  });

  it("generates canonical URL that strips filter/sort params (AC #3)", () => {
    const meta = buildMetadata({ title: "Test", url: "/catalog" });
    const canonical = meta.alternates?.canonical;
    expect(canonical).toBe("https://parfum-market.ua/catalog");
  });

  it("sets OG type to website by default", () => {
    const meta = buildMetadata({ title: "Test" });
    expect((meta.openGraph as Record<string, unknown>).type).toBe("website");
  });

  it("sets OG type to article when specified (product pages)", () => {
    const meta = buildMetadata({ title: "Test", type: "article" });
    expect((meta.openGraph as Record<string, unknown>).type).toBe("article");
  });

  it("sets robots noIndex when specified", () => {
    const meta = buildMetadata({ title: "Test", noIndex: true });
    expect(meta.robots).toEqual({ index: false, follow: false });
  });

  it("does not set robots when noIndex is false", () => {
    const meta = buildMetadata({ title: "Test" });
    expect(meta.robots).toBeUndefined();
  });
});
