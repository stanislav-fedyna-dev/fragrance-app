/**
 * Trust Service (Story 1.5, AC #4, #5).
 *
 * Badge calculation logic for seller verification categories.
 * Queries seller_profiles + aggregated sales count + average rating.
 *
 * For MVP: salesCount=0, rating=null until Epics 5 & 7 are implemented.
 */

import { eq } from "drizzle-orm";
import { sellerProfiles } from "~/server/db/schema";
import type { db as DrizzleDb } from "~/server/db";

// ─── Types ──────────────────────────────────────────────

export type SellerBadgeCategory =
  | "verified_new"
  | "verified"
  | "trusted"
  | "top"
  | "pending";

export interface SellerBadgeInfo {
  category: SellerBadgeCategory;
  label: string;
  icon: string; // '✓' or '⭐' or ''
  salesCount: number;
  rating: number | null;
}

export interface SellerPublicProfile {
  displayName: string;
  legalInfo: string;
  badge: SellerBadgeInfo;
  memberSince: string;
  verificationStatus: "pending" | "verified" | "rejected";
}

// ─── Badge calculation (pure function) ──────────────────

export function calculateBadge(
  salesCount: number,
  rating: number | null,
): SellerBadgeInfo {
  if (salesCount >= 100 && rating !== null && rating >= 4.8) {
    return {
      category: "top",
      label: "Топ-продавець",
      icon: "⭐",
      salesCount,
      rating,
    };
  }
  if (salesCount >= 20 && rating !== null && rating >= 4.0) {
    return {
      category: "trusted",
      label: "Надійний продавець",
      icon: "✓",
      salesCount,
      rating,
    };
  }
  if (salesCount >= 1) {
    return {
      category: "verified",
      label: "Верифікований",
      icon: "✓",
      salesCount,
      rating,
    };
  }
  return {
    category: "verified_new",
    label: "Верифікований · Новий продавець",
    icon: "✓",
    salesCount,
    rating,
  };
}

// ─── DB-aware badge retrieval ───────────────────────────

export async function getSellerBadge(
  database: typeof DrizzleDb,
  sellerId: string,
): Promise<SellerBadgeInfo> {
  const profile = await database.query.sellerProfiles.findFirst({
    where: eq(sellerProfiles.userId, sellerId),
  });

  if (!profile || profile.verificationStatus === "pending") {
    return {
      category: "pending",
      label: "Очікує верифікації",
      icon: "",
      salesCount: 0,
      rating: null,
    };
  }

  if (profile.verificationStatus === "rejected") {
    return {
      category: "pending",
      label: "Верифікацію відхилено",
      icon: "",
      salesCount: 0,
      rating: null,
    };
  }

  // For MVP: salesCount and rating will be 0/null until Epics 5 & 7
  // TODO: query from orders when available
  // TODO: query from reviews when available
  const salesCount = 0;
  const rating = null;

  return calculateBadge(salesCount, rating);
}

// ─── Public profile retrieval ───────────────────────────

/**
 * Formats a Date into Ukrainian month + year string.
 * e.g., "січня 2026"
 */
function formatMemberSince(date: Date): string {
  const months = [
    "січня",
    "лютого",
    "березня",
    "квітня",
    "травня",
    "червня",
    "липня",
    "серпня",
    "вересня",
    "жовтня",
    "листопада",
    "грудня",
  ];
  return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

export async function getSellerPublicProfile(
  database: typeof DrizzleDb,
  sellerId: string,
): Promise<SellerPublicProfile | null> {
  const profile = await database.query.sellerProfiles.findFirst({
    where: eq(sellerProfiles.userId, sellerId),
    with: { user: true },
  });

  if (!profile) return null;

  // Only show verified or pending sellers publicly
  if (
    profile.verificationStatus !== "verified" &&
    profile.verificationStatus !== "pending"
  ) {
    return null;
  }

  const badge = await getSellerBadge(database, sellerId);

  const displayName =
    profile.type === "fop"
      ? profile.companyName ?? "Продавець"
      : profile.fullName ?? profile.user.name ?? "Продавець";

  // FR33: legal info display — FOP shows company name, individual shows full name
  // NEVER expose ЄДРПОУ, passport/ID numbers, phone, email
  const legalInfo =
    profile.type === "fop"
      ? `ФОП "${profile.companyName}"`
      : profile.fullName ?? "";

  return {
    displayName,
    legalInfo,
    badge,
    memberSince: formatMemberSince(profile.createdAt),
    verificationStatus: profile.verificationStatus,
  };
}
