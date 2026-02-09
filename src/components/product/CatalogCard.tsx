"use client";

/**
 * CatalogCard — grid and list variants for catalog browse page.
 * Story 2.2, AC #2, #3, #4, #7.
 */

import Link from "next/link";
import Image from "next/image";
import { cn } from "~/lib/utils";
import { formatPrice } from "~/lib/format-price";
import { concentrationShortLabels, genderLabels } from "~/lib/concentration";
import type { CatalogItem } from "~/types/catalog";

interface CatalogCardProps {
  fragrance: CatalogItem;
  variant: "grid" | "list";
  /** Index in the list — first row gets priority loading for LCP */
  index?: number;
}

export function CatalogCard({ fragrance, variant, index = 99 }: CatalogCardProps) {
  if (variant === "list") {
    return <CatalogCardList fragrance={fragrance} priority={index < 4} />;
  }
  return <CatalogCardGrid fragrance={fragrance} priority={index < 4} />;
}

/** Grid variant — AC #3 */
function CatalogCardGrid({ fragrance, priority }: { fragrance: CatalogItem; priority: boolean }) {
  return (
    <Link
      href={`/${fragrance.slug}`}
      className="group block overflow-hidden rounded-card bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Image area */}
      <div className="relative h-[140px] w-full bg-warm-sand">
        {fragrance.imageUrl ? (
          <Image
            src={fragrance.imageUrl}
            alt={`${fragrance.brand} ${fragrance.name}`}
            fill
            className="object-cover"
            sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-2xl text-lichen">🌿</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-3">
        {/* Brand */}
        <p className="font-sans text-[9px] font-medium uppercase tracking-[0.5px] text-dark-sage">
          {fragrance.brand}
        </p>

        {/* Name */}
        <h3 className="mt-0.5 line-clamp-2 font-display text-[14px] font-semibold text-deep-forest">
          {fragrance.name}
        </h3>

        {/* Price */}
        <div className="mt-2">
          {fragrance.hasListings && fragrance.lowestPrice !== null ? (
            <span className="font-sans text-[16px] font-semibold text-deep-forest">
              {formatPrice(fragrance.lowestPrice)}
            </span>
          ) : (
            <span className="font-sans text-[12px] italic text-lichen">
              Скоро в продажу
            </span>
          )}
        </div>

        {/* Seller trust placeholder */}
        <div className="mt-1 h-4" />
      </div>
    </Link>
  );
}

/** List variant — AC #4 */
function CatalogCardList({ fragrance, priority }: { fragrance: CatalogItem; priority: boolean }) {
  const concentrationLabel =
    concentrationShortLabels[fragrance.concentration] ?? fragrance.concentration;
  const genderLabel = genderLabels[fragrance.gender] ?? fragrance.gender;

  return (
    <Link
      href={`/${fragrance.slug}`}
      className="group flex gap-3 border-b border-border py-3 transition-colors hover:bg-warm-sand/30"
    >
      {/* Image */}
      <div className="relative h-[110px] w-[110px] shrink-0 overflow-hidden rounded-pill bg-warm-sand">
        {fragrance.imageUrl ? (
          <Image
            src={fragrance.imageUrl}
            alt={`${fragrance.brand} ${fragrance.name}`}
            fill
            className="object-cover"
            sizes="110px"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="text-2xl text-lichen">🌿</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
        <div>
          {/* Brand */}
          <p className="font-sans text-[9px] font-medium uppercase tracking-[0.5px] text-dark-sage">
            {fragrance.brand}
          </p>
          {/* Name */}
          <h3 className="mt-0.5 line-clamp-1 font-display text-[14px] font-semibold text-deep-forest">
            {fragrance.name}
          </h3>
          {/* Concentration + Gender */}
          <p className="mt-1 font-sans text-[12px] text-lichen">
            {concentrationLabel} · {genderLabel}
          </p>
        </div>

        {/* Price + seller info */}
        <div className="flex items-center justify-between">
          {fragrance.hasListings && fragrance.lowestPrice !== null ? (
            <span className="font-sans text-[16px] font-semibold text-deep-forest">
              {formatPrice(fragrance.lowestPrice)}
            </span>
          ) : (
            <span className="font-sans text-[12px] italic text-lichen">
              Скоро в продажу
            </span>
          )}
          {/* Seller info placeholder */}
          <span />
        </div>
      </div>
    </Link>
  );
}
