"use client";

/**
 * FragranceSearchSelect — autocomplete search for master catalog fragrances.
 * Story 3.1, AC #4.
 * Reuses catalog.search tRPC query and useDebounce from Story 2.3.
 */

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Search, X } from "lucide-react";
import { api } from "~/trpc/react";
import { useDebounce } from "~/hooks/useDebounce";
import { concentrationShortLabels } from "~/lib/concentration";

export interface SelectedFragrance {
  id: string;
  name: string;
  brand: string;
  concentration: string;
  imageUrl: string | null;
}

interface FragranceSearchSelectProps {
  onSelect: (fragrance: SelectedFragrance) => void;
  onClear?: () => void;
  selectedFragrance?: SelectedFragrance | null;
}

export function FragranceSearchSelect({
  onSelect,
  onClear,
  selectedFragrance,
}: FragranceSearchSelectProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = api.catalog.search.useQuery(
    { query: debouncedQuery },
    { enabled: debouncedQuery.length >= 2 },
  );

  const products = data?.products ?? [];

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

  // If fragrance is already selected, show card
  if (selectedFragrance) {
    return (
      <div className="rounded-lg border border-lichen/30 bg-white p-4">
        <div className="flex items-center gap-4">
          {selectedFragrance.imageUrl ? (
            <Image
              src={selectedFragrance.imageUrl}
              alt={selectedFragrance.name}
              width={64}
              height={64}
              className="h-16 w-16 rounded-md object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-cream text-lichen">
              <Search className="size-6" />
            </div>
          )}
          <div className="flex-1">
            <p className="font-semibold text-deep-forest">
              {selectedFragrance.name}
            </p>
            <p className="text-sm text-lichen">{selectedFragrance.brand}</p>
            {selectedFragrance.concentration && (
              <p className="text-xs text-dark-sage/60">
                {concentrationShortLabels[selectedFragrance.concentration] ??
                  selectedFragrance.concentration}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              onClear?.();
            }}
            className="text-sm text-sage hover:text-deep-forest"
          >
            Змінити
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-dark-sage/50" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(e.target.value.length >= 2);
          }}
          onFocus={() => {
            if (query.length >= 2) setIsOpen(true);
          }}
          placeholder="Пошук парфуму в каталозі..."
          className="h-11 w-full rounded-lg border border-lichen/40 bg-white pl-10 pr-10 text-sm text-deep-forest placeholder:text-dark-sage/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-sage/50 hover:text-dark-sage"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Autocomplete dropdown */}
      {isOpen && debouncedQuery.length >= 2 && (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-lichen/30 bg-white shadow-lg">
          {isLoading ? (
            <div className="px-4 py-3 text-sm text-lichen">
              Шукаємо парфуми...
            </div>
          ) : products.length === 0 ? (
            <div className="px-4 py-3 text-sm text-lichen">
              Нічого не знайдено
            </div>
          ) : (
            <ul className="max-h-64 overflow-y-auto py-1">
              {products.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-cream"
                    onClick={() => {
                      onSelect({
                        id: product.id,
                        name: product.name,
                        brand: product.brand,
                        concentration: product.concentration,
                        imageUrl: product.imageUrl,
                      });
                      setQuery("");
                      setIsOpen(false);
                    }}
                  >
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded bg-cream text-lichen">
                        <Search className="size-4" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-deep-forest">
                        {product.name}
                      </p>
                      <p className="text-xs text-lichen">
                        {product.brand}
                        {product.concentration &&
                          ` · ${concentrationShortLabels[product.concentration] ?? product.concentration}`}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
