"use client";

/**
 * CatalogFiltersClient — Client wrapper for scroll restoration.
 * Story 2.4, AC #11.
 */
import { useScrollRestoration } from "~/hooks/useScrollRestoration";

export function CatalogFiltersClient({
  children,
}: {
  children: React.ReactNode;
}) {
  useScrollRestoration();
  return <>{children}</>;
}
