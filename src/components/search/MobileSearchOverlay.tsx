"use client";

/**
 * MobileSearchOverlay — full-screen search for mobile.
 * Story 2.3, AC #1, #8.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, ArrowLeft, Clock, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "~/components/ui/sheet";
import { api } from "~/trpc/react";
import { useDebounce } from "~/hooks/useDebounce";
import {
  getRecentSearches,
  addRecentSearch,
  clearRecentSearches,
} from "~/lib/recent-searches";
import { SearchDropdown } from "./SearchDropdown";
import { VisuallyHidden } from "~/components/ui/visually-hidden";

interface MobileSearchOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileSearchOverlay({
  open,
  onOpenChange,
}: MobileSearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();
  const { data: session } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = api.catalog.search.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 },
  );

  const products = data?.products ?? [];
  const brands = data?.brands ?? [];
  const suggestions = data?.suggestions ?? [];
  const showDropdown = debouncedQuery.length >= 2;
  const showRecent = !showDropdown && recentSearches.length > 0;

  // Load recent searches when overlay opens
  useEffect(() => {
    if (open) {
      setRecentSearches(getRecentSearches());
      // Auto-focus input
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setActiveIndex(-1);
    }
  }, [open]);

  const navigateTo = useCallback(
    (url: string) => {
      if (query.trim()) addRecentSearch(query.trim());
      onOpenChange(false);
      router.push(url);
    },
    [query, router, onOpenChange],
  );

  const handleShowAll = useCallback(() => {
    if (query.trim()) {
      navigateTo(`/catalog?q=${encodeURIComponent(query.trim())}`);
    }
  }, [query, navigateTo]);

  const handleRecentClick = (term: string) => {
    setQuery(term);
    addRecentSearch(term);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const totalItems = products.length + brands.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown) {
      if (e.key === "Enter" && query.trim()) {
        handleShowAll();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) => (prev < totalItems ? prev + 1 : 0));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : totalItems));
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < products.length) {
          navigateTo(`/catalog/${products[activeIndex]!.id}`);
        } else if (activeIndex >= products.length && activeIndex < totalItems) {
          const brand = brands[activeIndex - products.length]!;
          navigateTo(`/catalog?q=${encodeURIComponent(brand.name)}`);
        } else {
          handleShowAll();
        }
        break;
      case "Escape":
        onOpenChange(false);
        break;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="top"
        className="h-full p-0"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <VisuallyHidden>
          <SheetTitle>Пошук парфумів</SheetTitle>
        </VisuallyHidden>

        {/* Search header */}
        <div className="flex items-center gap-2 border-b border-lichen px-3 py-2">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="shrink-0 rounded-sm p-1 text-dark-sage hover:text-sage"
            aria-label="Закрити пошук"
          >
            <ArrowLeft className="size-5" />
          </button>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-dark-sage/50" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Пошук парфумів..."
              className="h-9 w-full rounded-lg border border-lichen bg-white pl-8 pr-8 text-sm text-deep-forest placeholder:text-dark-sage/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
              role="combobox"
              aria-expanded={showDropdown}
              aria-haspopup="listbox"
              aria-autocomplete="list"
              aria-label="Пошук парфумів"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-dark-sage/50 hover:text-dark-sage"
                aria-label="Очистити пошук"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content area */}
        <div className="relative flex-1 overflow-y-auto">
          {/* Recent searches */}
          {showRecent && (
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-dark-sage/60">
                  Нещодавні пошуки
                </span>
                <button
                  type="button"
                  onClick={handleClearRecent}
                  className="text-xs text-sage hover:underline"
                >
                  Очистити історію
                </button>
              </div>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm text-deep-forest transition-colors hover:bg-cream"
                  onClick={() => handleRecentClick(term)}
                >
                  <Clock className="size-4 shrink-0 text-dark-sage/40" />
                  {term}
                </button>
              ))}
            </div>
          )}

          {/* Search results */}
          {showDropdown && (
            <SearchDropdown
              products={products}
              brands={brands}
              query={debouncedQuery}
              isLoading={isLoading && debouncedQuery.length >= 2}
              activeIndex={activeIndex}
              onSelect={navigateTo}
              onShowAll={handleShowAll}
              suggestions={suggestions}
              inline
              userRole={(session?.user?.role as "buyer" | "seller" | "admin") ?? null}
              isAuthenticated={!!session?.user}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
