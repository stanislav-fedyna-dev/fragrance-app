/**
 * ProductJsonLd component tests — Story 2.5, AC #4.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { ProductJsonLd } from "~/components/seo/ProductJsonLd";

describe("ProductJsonLd (Story 2.5, AC #4)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://parfum-market.ua");
  });

  const baseProps = {
    name: "Sauvage",
    description: "Eau de Parfum by Dior",
    brand: "Dior",
    image: "https://cdn.example.com/sauvage.jpg",
    slug: "dior-sauvage-edp",
    offers: [
      {
        price: 350000, // 3500.00 UAH in kopiykas
        sellerName: "Perfume Store UA",
        availability: "InStock" as const,
      },
    ],
  };

  it("renders script tag with application/ld+json type", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeTruthy();
  });

  it("includes @context and @type Product", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    const json = JSON.parse(script!.textContent!);
    expect(json["@context"]).toBe("https://schema.org");
    expect(json["@type"]).toBe("Product");
  });

  it("sets product name, description, brand, image", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.name).toBe("Sauvage");
    expect(json.description).toBe("Eau de Parfum by Dior");
    expect(json.brand).toEqual({ "@type": "Organization", name: "Dior" });
    expect(json.image).toBe("https://cdn.example.com/sauvage.jpg");
  });

  it("converts price from kopiykas to hryvnia", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.offers[0].price).toBe("3500.00");
    expect(json.offers[0].priceCurrency).toBe("UAH");
  });

  it("sets correct availability URL", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.offers[0].availability).toBe("https://schema.org/InStock");
  });

  it("includes seller as Organization", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.offers[0].seller).toEqual({
      "@type": "Organization",
      name: "Perfume Store UA",
    });
  });

  it("includes aggregateRating when rating provided", () => {
    const { container } = render(
      <ProductJsonLd
        {...baseProps}
        rating={{ ratingValue: 4.5, reviewCount: 12 }}
      />,
    );
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.5,
      reviewCount: 12,
    });
  });

  it("omits aggregateRating when no rating provided", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.aggregateRating).toBeUndefined();
  });

  it("generates correct product URL from slug", () => {
    const { container } = render(<ProductJsonLd {...baseProps} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.url).toBe("https://parfum-market.ua/catalog/dior-sauvage-edp");
  });

  it("handles multiple offers", () => {
    const props = {
      ...baseProps,
      offers: [
        { price: 350000, sellerName: "Store A", availability: "InStock" as const },
        { price: 320000, sellerName: "Store B", availability: "OutOfStock" as const },
      ],
    };
    const { container } = render(<ProductJsonLd {...props} />);
    const json = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(json.offers).toHaveLength(2);
    expect(json.offers[1].availability).toBe("https://schema.org/OutOfStock");
  });
});
