/**
 * Seller Public Profile Page (Story 1.5, AC #3, #6).
 *
 * Server Component with SSR for SEO.
 * Displays seller name, verification badge, legal info (FR33),
 * registration date, and placeholder sections for future features.
 */

import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { db } from "~/server/db";
import { getSellerPublicProfile } from "~/server/services/trust";
import { SellerBadge } from "~/components/product/SellerBadge";

interface Props {
  params: Promise<{ sellerId: string }>;
}

/**
 * Cached profile fetch — deduplicates DB query between
 * generateMetadata() and page component within one request.
 */
const getCachedProfile = cache((sellerId: string) =>
  getSellerPublicProfile(db, sellerId),
);

// ─── SEO Metadata (Task 4, AC #6) ──────────────────────

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sellerId } = await params;
  const profile = await getCachedProfile(sellerId);

  if (!profile) {
    return {
      title: "Продавець не знайдений",
    };
  }

  const title = `${profile.displayName} — Продавець на fragrance | Аромати та парфумерія`;
  const description = `${profile.badge.label}. На платформі з ${profile.memberSince}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
  };
}

// ─── Page Component (Task 3, AC #3) ────────────────────

export default async function SellerProfilePage({ params }: Props) {
  const { sellerId } = await params;
  const profile = await getCachedProfile(sellerId);

  if (!profile) {
    notFound();
  }

  // Generate initials for avatar placeholder
  const initials = profile.displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="mx-auto max-w-lg px-4 py-8">
      {/* Avatar + Name + Badge */}
      <header className="flex flex-col items-center text-center">
        {/* Avatar placeholder — initials circle */}
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-warm-sand text-lg font-semibold text-dark-sage"
          aria-hidden="true"
        >
          {initials}
        </div>

        {/* Seller name */}
        <h1 className="mt-4 font-display text-[22px] font-semibold text-deep-forest">
          {profile.displayName}
        </h1>

        {/* Verification badge */}
        <div className="mt-2">
          <SellerBadge category={profile.badge.category} size="md" />
        </div>

        {/* FR33: Legal info — FOP/PIB */}
        <p className="mt-2 text-sm text-dark-sage">{profile.legalInfo}</p>

        {/* Registration date */}
        <p className="mt-1 text-xs text-lichen">
          На платформі з {profile.memberSince}
        </p>
      </header>

      {/* Divider */}
      <hr className="my-6 border-warm-sand" />

      {/* Stats placeholder */}
      <section aria-label="Статистика продавця">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm font-medium text-lichen">Рейтинг</p>
            <p className="mt-1 text-lg font-semibold text-lichen">—</p>
            <p className="text-xs text-lichen">Скоро</p>
          </div>
          <div>
            <p className="text-sm font-medium text-lichen">Продажів</p>
            <p className="mt-1 text-lg font-semibold text-lichen">—</p>
            <p className="text-xs text-lichen">Скоро</p>
          </div>
          <div>
            <p className="text-sm font-medium text-lichen">Відгуків</p>
            <p className="mt-1 text-lg font-semibold text-lichen">—</p>
            <p className="text-xs text-lichen">Скоро</p>
          </div>
        </div>
      </section>

      {/* Divider */}
      <hr className="my-6 border-warm-sand" />

      {/* Listings placeholder */}
      <section aria-label="Товари продавця">
        <h2 className="font-display text-lg font-semibold text-deep-forest">
          Товари продавця
        </h2>
        <p className="mt-4 text-center text-sm text-lichen">
          Поки немає оголошень
        </p>
      </section>
    </article>
  );
}
