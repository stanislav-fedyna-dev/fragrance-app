/**
 * Full-grid skeleton — renders multiple CatalogCardSkeleton items.
 * Story 2.2, AC #8.
 */

import { CatalogCardSkeleton } from "./CatalogCardSkeleton";

interface CatalogGridSkeletonProps {
  variant?: "grid" | "list";
  /** Number of skeleton items to render. Defaults to 12. */
  count?: number;
}

export function CatalogGridSkeleton({
  variant = "grid",
  count = 12,
}: CatalogGridSkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i);

  if (variant === "list") {
    return (
      <div className="flex flex-col gap-2">
        {items.map((i) => (
          <CatalogCardSkeleton key={i} variant="list" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4 lg:gap-4">
      {items.map((i) => (
        <CatalogCardSkeleton key={i} variant="grid" />
      ))}
    </div>
  );
}
