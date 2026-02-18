/**
 * Seller Listings Dashboard — Story 3.2, AC #1.
 * Displays all seller's listings in a paginated table/card view.
 */
import Link from "next/link";
import { Button } from "~/components/ui/button";
import { ListingsTable } from "~/components/seller/ListingsTable";
import { api, HydrateClient } from "~/trpc/server";
import { buildMetadata } from "~/lib/seo";

export const metadata = buildMetadata({
  title: "Мої оголошення",
  description: "Управління вашими оголошеннями про продаж парфумерії",
  noIndex: true,
});

export default async function SellerListingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);

  const data = await api.seller.listMyListings({ page, limit: 20 });

  return (
    <HydrateClient>
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold text-deep-forest">
            Мої оголошення
          </h1>
          <Link href="/listings/new/">
            <Button>+ Нове оголошення</Button>
          </Link>
        </div>

        <ListingsTable
          listings={data.listings.map((l) => ({
            id: l.id,
            type: l.type,
            condition: l.condition,
            price: l.price,
            quantity: l.quantity,
            isActive: l.isActive,
            createdAt: l.createdAt,
            fragrance: l.fragrance,
            images: l.images.map((img) => ({
              url: img.url,
              blurPlaceholder: img.blurPlaceholder,
            })),
          }))}
          page={data.page}
          totalPages={data.totalPages}
        />
      </div>
    </HydrateClient>
  );
}
