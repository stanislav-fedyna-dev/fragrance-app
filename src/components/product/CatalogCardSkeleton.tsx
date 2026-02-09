/**
 * Shape-matched skeleton components for CatalogCard.
 * Story 2.2, AC #8.
 */

import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";

interface CatalogCardSkeletonProps {
  variant: "grid" | "list";
}

export function CatalogCardSkeleton({ variant }: CatalogCardSkeletonProps) {
  if (variant === "list") {
    return <ListSkeleton />;
  }
  return <GridSkeleton />;
}

/** Grid skeleton — matches CatalogCardGrid layout */
function GridSkeleton() {
  return (
    <div className="overflow-hidden rounded-card bg-white shadow-sm">
      <Skeleton className="h-[140px] w-full bg-warm-sand" />
      <div className="space-y-2 p-3">
        <Skeleton className="h-3 w-10 bg-warm-sand" />
        <Skeleton className="h-4 w-3/4 bg-warm-sand" />
        <Skeleton className="h-4 w-1/2 bg-warm-sand" />
        <Skeleton className="mt-2 h-5 w-16 bg-warm-sand" />
      </div>
    </div>
  );
}

/** List skeleton — matches CatalogCardList layout */
function ListSkeleton() {
  return (
    <div className="flex gap-3 border-b border-border py-3">
      <Skeleton className="h-[110px] w-[110px] shrink-0 rounded-pill bg-warm-sand" />
      <div className="flex flex-1 flex-col justify-between py-1">
        <div className="space-y-2">
          <Skeleton className="h-3 w-12 bg-warm-sand" />
          <Skeleton className="h-4 w-3/4 bg-warm-sand" />
          <Skeleton className="h-3 w-1/3 bg-warm-sand" />
        </div>
        <Skeleton className="h-5 w-20 bg-warm-sand" />
      </div>
    </div>
  );
}
