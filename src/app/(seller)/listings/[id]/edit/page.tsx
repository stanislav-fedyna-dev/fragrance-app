/**
 * Edit Listing Page — Story 3.2, AC #2.
 * Shows fragrance info as read-only + editable fields.
 */
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

import { Badge } from "~/components/ui/badge";
import { EditListingForm } from "~/components/seller/EditListingForm";
import { ListingImagesSection } from "~/components/seller/ListingImagesSection";
import { api, HydrateClient } from "~/trpc/server";
import { buildMetadata } from "~/lib/seo";

export const metadata = buildMetadata({
  title: "Редагувати оголошення",
  description: "Редагування оголошення про продаж парфумерії",
  noIndex: true,
});

const typeLabels: Record<string, string> = {
  bottle: "Флакон",
  decant: "Відливант",
  miniature: "Мініатюра",
};

const conditionLabels: Record<string, string> = {
  new: "Новий",
  used: "Вживаний",
};

const concentrationLabels: Record<string, string> = {
  edt: "EDT",
  edp: "EDP",
  parfum: "Parfum",
  cologne: "Cologne",
  eau_fraiche: "Eau Fraîche",
};

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let listing;
  try {
    listing = await api.seller.getMyListing({ id });
  } catch {
    notFound();
  }

  return (
    <HydrateClient>
      <div>
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-lichen">
          <Link href="/listings" className="hover:text-deep-forest">
            Мої оголошення
          </Link>
          <span>/</span>
          <span className="text-deep-forest">Редагувати оголошення</span>
        </nav>

        <h1 className="font-display mb-6 text-2xl font-bold text-deep-forest">
          Редагувати оголошення
        </h1>

        {/* Read-only fragrance info card */}
        <div className="mb-6 rounded-lg border border-lichen/30 bg-white p-4">
          <div className="flex gap-4">
            {listing.fragrance.imageUrl && (
              <Image
                src={listing.fragrance.imageUrl}
                alt={listing.fragrance.name}
                width={80}
                height={80}
                className="h-20 w-20 rounded-lg object-cover"
              />
            )}
            <div>
              <h2 className="font-medium text-deep-forest">
                {listing.fragrance.name}
              </h2>
              <p className="text-sm text-lichen">{listing.fragrance.brand}</p>
              <div className="mt-2 flex gap-2">
                <Badge variant="secondary">
                  {concentrationLabels[listing.fragrance.concentration] ??
                    listing.fragrance.concentration}
                </Badge>
                <Badge variant="outline">
                  {typeLabels[listing.type] ?? listing.type}
                </Badge>
                <Badge variant="outline">
                  {conditionLabels[listing.condition] ?? listing.condition}
                </Badge>
                <Badge variant="outline">{listing.volumeMl} мл</Badge>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-lichen">
            Парфум, тип, стан та об&apos;єм не можна змінити. Створіть нове
            оголошення для інших параметрів.
          </p>
        </div>

        {/* Photo upload section (AC #7, #8, #9) */}
        <div className="mb-6 rounded-lg border border-lichen/30 bg-white p-6">
          <ListingImagesSection
            listingId={listing.id}
            initialImages={listing.images.map((img) => ({
              id: img.id,
              url: img.url,
              position: img.position,
              blurPlaceholder: img.blurPlaceholder,
            }))}
            fallbackImageUrl={listing.fragrance.imageUrl}
          />
        </div>

        {/* Editable form */}
        <div className="rounded-lg border border-lichen/30 bg-white p-6">
          <EditListingForm
            listingId={listing.id}
            defaultValues={{
              price: listing.price,
              quantity: listing.quantity,
              comment: listing.comment,
            }}
          />
        </div>
      </div>
    </HydrateClient>
  );
}
