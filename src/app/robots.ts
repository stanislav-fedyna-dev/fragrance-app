/**
 * Dynamic robots.txt — Story 2.5, AC #6.
 * Uses NEXT_PUBLIC_APP_URL for sitemap reference.
 */
import { type MetadataRoute } from "next";
import { SITE_URL } from "~/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/(seller)/", "/(admin)/"],
      },
    ],
    sitemap: `${SITE_URL}/api/sitemap.xml`,
  };
}
