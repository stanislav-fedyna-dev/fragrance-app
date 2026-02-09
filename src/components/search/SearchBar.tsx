"use client";

/**
 * SearchBar — desktop autocomplete search input.
 * Story 2.3, AC #1, #2, #3, #10.
 */

import { useState, useRef, useEffect, useCallback } from "react";
// useEffect used for click-outside handler
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, X } from "lucide-react";
import { api } from "~/trpc/react";
import { useDebounce } from "~/hooks/useDebounce";
import { addRecentSearch } from "~/lib/recent-searches";
import { SearchDropdown } from "./SearchDropdown";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query, 300);
  const router = useRouter();
  const { data: session } = useSession();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = api.catalog.search.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 },
  );

  const products = data?.products ?? [];
  const brands = data?.brands ?? [];
  const suggestions = data?.suggestions ?? [];
  const totalItems = products.length + brands.length;
  const dropdownId = "search-dropdown";

  // Derive dropdown visibility from query length (no effect needed)
  const shouldShowDropdown = isOpen && debouncedQuery.length >= 2;

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navigateTo = useCallback(
    (url: string) => {
      if (query.trim()) addRecentSearch(query.trim());
      setIsOpen(false);
      setQuery("");
      router.push(url);
    },
    [query, router],
  );

  const handleShowAll = useCallback(() => {
    if (query.trim()) {
      navigateTo(`/catalog?q=${encodeURIComponent(query.trim())}`);
    }
  }, [query, navigateTo]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setIsOpen(value.length >= 2);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!shouldShowDropdown) {
      if (e.key === "Enter" && query.trim()) {
        handleShowAll();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < totalItems ? prev + 1 : 0,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) =>
          prev > 0 ? prev - 1 : totalItems,
        );
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < products.length) {
          navigateTo(`/catalog/${products[activeIndex]!.id}`);
        } else if (
          activeIndex >= products.length &&
          activeIndex < totalItems
        ) {
          const brand = brands[activeIndex - products.length]!;
          navigateTo(
            `/catalog?q=${encodeURIComponent(brand.name)}`,
          );
        } else {
          handleShowAll();
        }
        break;
      case "Escape":
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative hidden md:block">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-dark-sage/50" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.length >= 2) setIsOpen(true);
          }}
          placeholder="Пошук парфумів..."
          className="h-9 w-full min-w-[320px] max-w-[480px] rounded-lg border border-lichen bg-white pl-8 pr-8 text-sm text-deep-forest placeholder:text-dark-sage/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
          role="combobox"
          aria-expanded={shouldShowDropdown}
          aria-controls={shouldShowDropdown ? dropdownId : undefined}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-label="Пошук парфумів"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-0.5 text-dark-sage/50 hover:text-dark-sage"
            aria-label="Очистити пошук"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {shouldShowDropdown && (
        <SearchDropdown
          id={dropdownId}
          products={products}
          brands={brands}
          query={debouncedQuery}
          isLoading={isLoading && debouncedQuery.length >= 2}
          activeIndex={activeIndex}
          onSelect={navigateTo}
          onShowAll={handleShowAll}
          suggestions={suggestions}
          userRole={(session?.user?.role as "buyer" | "seller" | "admin") ?? null}
          isAuthenticated={!!session?.user}
        />
      )}
    </div>
  );
}
