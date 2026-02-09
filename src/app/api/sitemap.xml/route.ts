/**
 * Dynamic sitemap route — Story 2.5, AC #5.
 * GET /api/sitemap.xml → XML sitemap with all product + static pages.
 * ISR revalidation: 24 hours.
 */
import { db } from "~/server/db";
import { masterFragrances } from "~/server/db/schema/catalog";
import { generateSitemapXml } from "~/lib/sitemap";

export const revalidate = 86400; // 24 hours

export async function GET() {
  const fragrances = await db
    .select({
      slug: masterFragrances.slug,
      updatedAt: masterFragrances.updatedAt,
    })
    .from(masterFragrances);

  const xml = generateSitemapXml(fragrances);

  return new Response(xml, {
    headers: { "Content-Type": "application/xml" },
  });
}
