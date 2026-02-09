/**
 * JSON-LD Product schema component — Story 2.5, AC #4.
 * Renders <script type="application/ld+json"> with schema.org/Product data.
 */
import { SITE_URL } from "~/lib/seo";

interface ProductJsonLdProps {
  name: string;
  description: string;
  brand: string;
  image: string;
  slug: string;
  offers: {
    price: number; // kopiykas
    sellerName: string;
    availability: "InStock" | "OutOfStock";
  }[];
  rating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

export function ProductJsonLd({
  name,
  description,
  brand,
  image,
  slug,
  offers,
  rating,
}: ProductJsonLdProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image,
    brand: { "@type": "Organization", name: brand },
    url: `${SITE_URL}/catalog/${slug}`,
    offers: offers.map((o) => ({
      "@type": "Offer",
      price: (o.price / 100).toFixed(2),
      priceCurrency: "UAH",
      availability: `https://schema.org/${o.availability}`,
      seller: { "@type": "Organization", name: o.sellerName },
    })),
    ...(rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: rating.ratingValue,
        reviewCount: rating.reviewCount,
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
