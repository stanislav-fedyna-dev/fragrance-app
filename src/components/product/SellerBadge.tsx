/**
 * SellerBadge component (Story 1.5, AC #1, #2, #4).
 *
 * Renders a verification badge for a seller with icon + label.
 * Supports 5 badge categories and 2 size variants.
 *
 * Usage:
 *   <SellerBadge category="verified" size="sm" />
 *   <SellerBadge category="top" size="md" />
 */

import type { SellerBadgeCategory } from "~/server/services/trust";

interface SellerBadgeProps {
  category: SellerBadgeCategory;
  salesCount?: number;
  rating?: number;
  size?: "sm" | "md";
}

const BADGE_CONFIG: Record<
  SellerBadgeCategory,
  { label: string; icon: string; ariaLabel: string }
> = {
  verified_new: {
    label: "✓ Верифікований · Новий продавець",
    icon: "✓",
    ariaLabel: "Верифікований · Новий продавець",
  },
  verified: {
    label: "✓ Верифікований",
    icon: "✓",
    ariaLabel: "Верифікований",
  },
  trusted: {
    label: "✓ Надійний продавець",
    icon: "✓",
    ariaLabel: "Надійний продавець",
  },
  top: {
    label: "⭐ Топ-продавець",
    icon: "⭐",
    ariaLabel: "Топ-продавець",
  },
  pending: {
    label: "Очікує верифікації",
    icon: "",
    ariaLabel: "Очікує верифікації",
  },
};

const SIZE_CLASSES = {
  sm: "h-6 px-2 text-[11px] font-medium",
  md: "h-8 px-3 text-[13px] font-semibold",
} as const;

export function SellerBadge({
  category,
  size = "sm",
}: SellerBadgeProps) {
  const config = BADGE_CONFIG[category];
  const isPending = category === "pending";

  const bgClass = isPending
    ? "bg-lichen text-deep-forest"
    : "bg-emerald text-cream";

  return (
    <span
      role="status"
      aria-label={config.ariaLabel}
      className={`inline-flex items-center gap-1 rounded-pill ${SIZE_CLASSES[size]} ${bgClass}`}
    >
      {config.label}
    </span>
  );
}
