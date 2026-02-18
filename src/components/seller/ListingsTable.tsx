"use client";

/**
 * Seller Listings Table — responsive table/card view.
 * Story 3.2 — AC #1, #3
 */
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { api } from "~/trpc/react";
import { formatPrice } from "~/lib/format-price";

interface ListingItem {
  id: string;
  type: string;
  condition: string;
  price: number;
  quantity: number;
  isActive: boolean;
  createdAt: Date;
  fragrance: {
    name: string;
    brand: string;
    imageUrl: string | null;
    slug: string;
  };
  images: Array<{
    url: string;
    blurPlaceholder: string | null;
  }>;
}

interface ListingsTableProps {
  listings: ListingItem[];
  page: number;
  totalPages: number;
}

const typeLabels: Record<string, string> = {
  bottle: "Флакон",
  decant: "Відливант",
  miniature: "Мініатюра",
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("uk-UA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function ListingThumbnail({ listing }: { listing: ListingItem }) {
  const src =
    listing.images[0]?.url ?? listing.fragrance.imageUrl ?? "/placeholder-fragrance.webp";
  const blur = listing.images[0]?.blurPlaceholder ?? undefined;

  return (
    <Image
      src={src}
      alt={listing.fragrance.name}
      width={48}
      height={48}
      placeholder={blur ? "blur" : "empty"}
      blurDataURL={blur}
      className="h-12 w-12 rounded-lg object-cover"
    />
  );
}

function ToggleActiveButton({ listing }: { listing: ListingItem }) {
  const utils = api.useUtils();
  const toggle = api.seller.toggleListingActive.useMutation({
    onSuccess: (data) => {
      utils.seller.listMyListings.invalidate();
      toast.success(
        data.isActive ? "Оголошення активовано" : "Оголошення деактивовано",
      );
    },
    onError: () => {
      toast.error("Не вдалось змінити статус");
    },
  });

  return (
    <Button
      variant="ghost"
      size="xs"
      onClick={() => toggle.mutate({ id: listing.id })}
      disabled={toggle.isPending}
      className={listing.isActive ? "text-destructive" : "text-emerald-600"}
    >
      {listing.isActive ? "Деактивувати" : "Активувати"}
    </Button>
  );
}

export function ListingsTable({
  listings,
  page,
  totalPages,
}: ListingsTableProps) {
  if (listings.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-lichen/40 p-12 text-center">
        <p className="text-lichen">У вас ще немає оголошень</p>
        <Link href="/listings/new/">
          <Button className="mt-4">Створити перше оголошення</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-lg border border-lichen/30 md:block">
        <table className="w-full text-sm">
          <thead className="bg-warm-sand/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-dark-sage">Фото</th>
              <th className="px-4 py-3 text-left font-medium text-dark-sage">Назва</th>
              <th className="px-4 py-3 text-left font-medium text-dark-sage">Тип</th>
              <th className="px-4 py-3 text-right font-medium text-dark-sage">Ціна</th>
              <th className="px-4 py-3 text-right font-medium text-dark-sage">Кількість</th>
              <th className="px-4 py-3 text-center font-medium text-dark-sage">Статус</th>
              <th className="px-4 py-3 text-left font-medium text-dark-sage">Дата</th>
              <th className="px-4 py-3 text-right font-medium text-dark-sage">Дії</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lichen/20">
            {listings.map((listing) => (
              <tr
                key={listing.id}
                className={listing.isActive ? "" : "opacity-60"}
              >
                <td className="px-4 py-3">
                  <ListingThumbnail listing={listing} />
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-deep-forest">
                    {listing.fragrance.name}
                  </span>
                  <br />
                  <span className="text-xs text-lichen">{listing.fragrance.brand}</span>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="secondary">
                    {typeLabels[listing.type] ?? listing.type}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {formatPrice(listing.price)}
                </td>
                <td className="px-4 py-3 text-right">{listing.quantity}</td>
                <td className="px-4 py-3 text-center">
                  <Badge
                    variant={listing.isActive ? "default" : "secondary"}
                    className={
                      listing.isActive
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }
                  >
                    {listing.isActive ? "Активний" : "Неактивний"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-lichen">
                  {formatDate(listing.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/listings/${listing.id}/edit/`}>
                      <Button variant="ghost" size="xs">
                        Редагувати
                      </Button>
                    </Link>
                    <ToggleActiveButton listing={listing} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {listings.map((listing) => (
          <div
            key={listing.id}
            className={`rounded-lg border border-lichen/30 bg-white p-4 ${
              listing.isActive ? "" : "opacity-60"
            }`}
          >
            <div className="flex gap-3">
              <ListingThumbnail listing={listing} />
              <div className="flex-1">
                <p className="font-medium text-deep-forest">
                  {listing.fragrance.name}
                </p>
                <p className="text-xs text-lichen">{listing.fragrance.brand}</p>
              </div>
              <Badge
                variant={listing.isActive ? "default" : "secondary"}
                className={
                  listing.isActive
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-gray-100 text-gray-500"
                }
              >
                {listing.isActive ? "Активний" : "Неактивний"}
              </Badge>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-lichen">
                {typeLabels[listing.type] ?? listing.type} · {formatDate(listing.createdAt)}
              </span>
              <span className="font-medium">{formatPrice(listing.price)}</span>
            </div>
            <div className="mt-3 flex gap-2">
              <Link href={`/listings/${listing.id}/edit/`} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">
                  Редагувати
                </Button>
              </Link>
              <ToggleActiveButton listing={listing} />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={`/listings?page=${page - 1}`}>
              <Button variant="outline" size="sm">
                ← Попередня
              </Button>
            </Link>
          )}
          <span className="text-sm text-lichen">
            {page} з {totalPages}
          </span>
          {page < totalPages && (
            <Link href={`/listings?page=${page + 1}`}>
              <Button variant="outline" size="sm">
                Наступна →
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
