/**
 * SEO utility — shared metadata builder for all public pages.
 * Story 2.5, AC #1, #2, #3.
 */
import { type Metadata } from "next";

export const SITE_NAME = "Парфум Маркет";
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://parfum-market.ua";
export const DEFAULT_DESCRIPTION =
  "Маркетплейс парфумерії в Україні — купуйте оригінальні парфуми, відливанти та мініатюри від перевірених продавців";

interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  url?: string;
  /** OG type — "website" for pages, "article" for product pages (schema.org Product via JSON-LD). */
  type?: "website" | "article";
  noIndex?: boolean;
}

/**
 * Build Next.js Metadata object with OG defaults, canonical URL, and uk_UA locale.
 * Canonical URL builder strips filter/sort params — pass clean path only.
 */
export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  image = "/og-default.jpg",
  url,
  type = "website",
  noIndex = false,
}: SeoOptions): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const canonicalUrl = url ? `${SITE_URL}${url}` : SITE_URL;

  return {
    title: fullTitle,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      images: [
        {
          url: image.startsWith("http") ? image : `${SITE_URL}${image}`,
          width: 1200,
          height: 630,
        },
      ],
      locale: "uk_UA",
      type,
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
