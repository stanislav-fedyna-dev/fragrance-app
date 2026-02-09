/**
 * Product detail page — SSR with SEO metadata + JSON-LD.
 * Story 2.5, AC #4, #10.
 * URL pattern: /catalog/{slug} where slug = brand-name-concentration (transliterated).
 */
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { type Metadata } from "next";
import Image from "next/image";
import { db } from "~/server/db";
import { masterFragrances, fragranceNotes } from "~/server/db/schema/catalog";
import { buildMetadata } from "~/lib/seo";
import { ProductJsonLd } from "~/components/seo/ProductJsonLd";
import { concentrationLabels } from "~/lib/concentration";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Fetch fragrance by slug — shared between generateMetadata and page. */
async function getFragrance(slug: string) {
  const fragrance = await db.query.masterFragrances.findFirst({
    where: eq(masterFragrances.slug, slug),
    with: { notes: true },
  });
  return fragrance ?? null;
}

/** SEO metadata — AC #4: title = "{name} — {brand} | Парфум Маркет" */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const fragrance = await getFragrance(slug);

  if (!fragrance) {
    return { title: "Аромат не знайдено" };
  }

  const concentration = concentrationLabels[fragrance.concentration] ?? fragrance.concentration;
  const title = `${fragrance.name} — ${fragrance.brand} ${concentration}`;
  const description = fragrance.description
    ?? `${fragrance.name} від ${fragrance.brand} (${concentration}). Купуйте оригінальний парфум на Парфум Маркет.`;

  return buildMetadata({
    title,
    description,
    image: fragrance.imageUrl ?? undefined,
    url: `/catalog/${slug}`,
    type: "article",
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const fragrance = await getFragrance(slug);

  if (!fragrance) {
    notFound();
  }

  const concentration =
    concentrationLabels[fragrance.concentration] ?? fragrance.concentration;

  // Group notes by type
  const notesByType = {
    top: fragrance.notes.filter((n) => n.type === "top"),
    heart: fragrance.notes.filter((n) => n.type === "heart"),
    base: fragrance.notes.filter((n) => n.type === "base"),
  };

  const description =
    fragrance.description ??
    `${fragrance.name} від ${fragrance.brand} (${concentration})`;

  return (
    <>
      {/* JSON-LD Product Schema — AC #4 */}
      <ProductJsonLd
        name={fragrance.name}
        description={description}
        brand={fragrance.brand}
        image={fragrance.imageUrl ?? "/og-default.jpg"}
        slug={fragrance.slug}
        offers={[]}
        /* TODO: real offers from seller_listings (Story 3.x) */
      />

      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Product header */}
        <div className="flex flex-col gap-6 md:flex-row">
          {/* Image */}
          <div className="flex size-64 shrink-0 items-center justify-center rounded-lg bg-lichen/20 md:size-80">
            {fragrance.imageUrl ? (
              <Image
                src={fragrance.imageUrl}
                alt={`${fragrance.name} ${fragrance.brand}`}
                width={320}
                height={320}
                className="size-full rounded-lg object-cover"
                priority
              />
            ) : (
              <span className="text-4xl text-dark-sage/30">🌿</span>
            )}
          </div>

          {/* Details */}
          <div className="flex-1">
            <p className="text-sm font-medium text-sage">{fragrance.brand}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-deep-forest">
              {fragrance.name}
            </h1>
            <span className="mt-2 inline-block rounded-full bg-lichen/40 px-3 py-1 text-sm font-medium text-dark-sage">
              {concentration}
            </span>
            {fragrance.year && (
              <span className="ml-2 text-sm text-dark-sage/60">
                {fragrance.year} рік
              </span>
            )}
            {fragrance.perfumer && (
              <p className="mt-2 text-sm text-dark-sage">
                Парфумер: {fragrance.perfumer}
              </p>
            )}
            {fragrance.description && (
              <p className="mt-4 text-sm leading-relaxed text-dark-sage">
                {fragrance.description}
              </p>
            )}
          </div>
        </div>

        {/* Notes pyramid */}
        {fragrance.notes.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display text-xl font-semibold text-deep-forest">
              Піраміда нот
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {(["top", "heart", "base"] as const).map((type) => {
                const notes = notesByType[type];
                if (notes.length === 0) return null;
                const labels = {
                  top: "Верхні ноти",
                  heart: "Ноти серця",
                  base: "Базові ноти",
                };
                return (
                  <div key={type} className="rounded-lg bg-cream p-4">
                    <h3 className="text-sm font-semibold text-sage">
                      {labels[type]}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {notes.map((n) => (
                        <span
                          key={n.id}
                          className="rounded-full bg-white px-2.5 py-1 text-xs text-dark-sage"
                        >
                          {n.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Placeholder for seller listings (Story 3.x) */}
        <div className="mt-8 rounded-lg border border-lichen/50 p-6 text-center">
          <p className="text-sm text-dark-sage/60">
            Пропозиції продавців з'являться тут після запуску лістингів
          </p>
        </div>
      </div>
    </>
  );
}
