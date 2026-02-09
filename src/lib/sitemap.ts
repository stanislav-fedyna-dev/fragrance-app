/**
 * Sitemap XML generator — Story 2.5, AC #5.
 * Generates XML sitemap with static pages + dynamic product pages.
 */
import { SITE_URL } from "~/lib/seo";

interface SitemapFragrance {
  slug: string;
  updatedAt: Date;
}

const staticPages = [
  { url: "/", changefreq: "daily", priority: "1.0" },
  { url: "/catalog", changefreq: "daily", priority: "0.9" },
];

/**
 * Generate sitemap XML string from a list of fragrances.
 * Extracted for testability — called by the API route.
 */
export function generateSitemapXml(fragrances: SitemapFragrance[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPages
  .map(
    (p) => `  <url>
    <loc>${SITE_URL}${p.url}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join("\n")}
${fragrances
  .map(
    (f) => `  <url>
    <loc>${SITE_URL}/catalog/${f.slug}</loc>
    <lastmod>${f.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;
}
