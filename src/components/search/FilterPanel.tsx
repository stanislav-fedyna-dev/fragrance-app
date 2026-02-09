"use client";

/**
 * FilterPanel — Desktop sidebar filter panel (≥768px).
 * Story 2.4, AC #2, #3–#8, #13.
 */
import { useState, useMemo, useEffect, useRef } from "react";
import { Search } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "~/components/ui/accordion";
import { Checkbox } from "~/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Input } from "~/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { Label } from "~/components/ui/label";
import { useDebounce } from "~/hooks/useDebounce";
import { useCatalogFilters } from "~/hooks/useCatalogFilters";
import {
  genderLabels,
  genderOptions,
  typeLabels,
  typeOptions,
  ratingPresets,
  type GenderOption,
  type TypeOption,
} from "~/lib/catalogParams";

interface BrandFacet {
  name: string;
  count: number;
}

interface FilterPanelProps {
  brandFacets?: BrandFacet[];
}

const INITIAL_BRAND_COUNT = 10;

export function FilterPanel({ brandFacets = [] }: FilterPanelProps) {
  const { filters, setFilter, resetFilters, activeFilterCount } =
    useCatalogFilters();

  return (
    <div className="space-y-1">
      <Accordion
        type="multiple"
        defaultValue={["brand", "price", "gender", "type", "volume", "rating"]}
        className="w-full"
      >
        {/* AC #3: Brand filter */}
        <BrandSection
          brands={brandFacets}
          selected={filters.brands}
          onChange={(brands) => setFilter("brands", brands)}
        />

        {/* AC #4: Price filter */}
        <PriceSection
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          onChangeMin={(v) => setFilter("minPrice", v)}
          onChangeMax={(v) => setFilter("maxPrice", v)}
        />

        {/* AC #5: Gender filter */}
        <GenderSection
          value={filters.gender}
          onChange={(v) => setFilter("gender", v)}
        />

        {/* AC #6: Type filter */}
        <TypeSection
          selected={filters.types}
          onChange={(types) => setFilter("types", types)}
        />

        {/* AC #7: Volume filter */}
        <VolumeSection
          minVolume={filters.minVolume}
          maxVolume={filters.maxVolume}
          onChangeMin={(v) => setFilter("minVolume", v)}
          onChangeMax={(v) => setFilter("maxVolume", v)}
        />

        {/* AC #8: Seller rating filter */}
        <RatingSection
          value={filters.minRating}
          onChange={(v) => setFilter("minRating", v)}
        />
      </Accordion>

      {/* AC #13: Reset filters */}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="mt-4 text-sm font-medium text-sage hover:underline"
        >
          Скинути фільтри
        </button>
      )}
    </div>
  );
}

// ─── Brand Section (AC #3) ─────────────────────────────
function BrandSection({
  brands,
  selected,
  onChange,
}: {
  brands: BrandFacet[];
  selected: string[];
  onChange: (brands: string[]) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [brandSearch, setBrandSearch] = useState("");

  const filteredBrands = useMemo(() => {
    let list = brands;
    if (brandSearch) {
      const q = brandSearch.toLowerCase();
      list = list.filter((b) => b.name.toLowerCase().includes(q));
    }
    if (!showAll && !brandSearch) {
      list = list.slice(0, INITIAL_BRAND_COUNT);
    }
    return list;
  }, [brands, showAll, brandSearch]);

  const toggleBrand = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter((b) => b !== name)
        : [...selected, name],
    );
  };

  return (
    <AccordionItem value="brand">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Бренд
        {selected.length > 0 && (
          <span className="ml-1 text-xs text-sage">({selected.length})</span>
        )}
      </AccordionTrigger>
      <AccordionContent>
        {brands.length > INITIAL_BRAND_COUNT && (
          <div className="relative mb-2">
            <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-dark-sage/50" />
            <Input
              placeholder="Пошук бренду..."
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              className="h-8 pl-7 text-xs"
            />
          </div>
        )}
        <div className="max-h-[240px] space-y-2 overflow-y-auto">
          {filteredBrands.map((brand) => (
            <label
              key={brand.name}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <Checkbox
                checked={selected.includes(brand.name)}
                onCheckedChange={() => toggleBrand(brand.name)}
              />
              <span className="flex-1 truncate">{brand.name}</span>
              <span className="text-xs text-dark-sage/50">{brand.count}</span>
            </label>
          ))}
        </div>
        {!brandSearch && brands.length > INITIAL_BRAND_COUNT && (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="mt-2 text-xs font-medium text-sage hover:underline"
          >
            {showAll ? "Згорнути" : "Показати всі"}
          </button>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Price Section (AC #4) ─────────────────────────────
function PriceSection({
  minPrice,
  maxPrice,
  onChangeMin,
  onChangeMax,
}: {
  minPrice?: number;
  maxPrice?: number;
  onChangeMin: (v: number | undefined) => void;
  onChangeMax: (v: number | undefined) => void;
}) {
  const [localMin, setLocalMin] = useState(
    minPrice != null ? String(minPrice / 100) : "",
  );
  const [localMax, setLocalMax] = useState(
    maxPrice != null ? String(maxPrice / 100) : "",
  );

  // Sync local state when URL/props change (e.g., back/forward navigation)
  useEffect(() => {
    const expected = minPrice != null ? String(minPrice / 100) : "";
    setLocalMin((prev) => {
      const prevKopiykas = parseInt(prev, 10) * 100;
      return prevKopiykas === minPrice ? prev : expected;
    });
  }, [minPrice]);

  useEffect(() => {
    const expected = maxPrice != null ? String(maxPrice / 100) : "";
    setLocalMax((prev) => {
      const prevKopiykas = parseInt(prev, 10) * 100;
      return prevKopiykas === maxPrice ? prev : expected;
    });
  }, [maxPrice]);

  const debouncedMin = useDebounce(localMin, 500);
  const debouncedMax = useDebounce(localMax, 500);

  // Apply debounced values
  useDebouncedEffect(debouncedMin, (v) => {
    const num = parseInt(v, 10);
    onChangeMin(!isNaN(num) && num > 0 ? num * 100 : undefined);
  });

  useDebouncedEffect(debouncedMax, (v) => {
    const num = parseInt(v, 10);
    onChangeMax(!isNaN(num) && num > 0 ? num * 100 : undefined);
  });

  return (
    <AccordionItem value="price">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Ціна
      </AccordionTrigger>
      <AccordionContent>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-dark-sage/50">
              ₴
            </span>
            <Input
              type="number"
              placeholder="від"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="h-8 pl-6 text-xs"
              min={0}
              aria-label="Мінімальна ціна"
            />
          </div>
          <span className="text-xs text-dark-sage/50">—</span>
          <div className="relative flex-1">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-dark-sage/50">
              ₴
            </span>
            <Input
              type="number"
              placeholder="до"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="h-8 pl-6 text-xs"
              min={0}
              aria-label="Максимальна ціна"
            />
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Gender Section (AC #5) ────────────────────────────
function GenderSection({
  value,
  onChange,
}: {
  value?: string;
  onChange: (v: GenderOption | undefined) => void;
}) {
  return (
    <AccordionItem value="gender">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Стать
      </AccordionTrigger>
      <AccordionContent>
        <RadioGroup
          value={value ?? "all"}
          onValueChange={(v) =>
            onChange(v === "all" ? undefined : (v as GenderOption))
          }
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="all" id="gender-all" />
            <Label htmlFor="gender-all" className="text-sm cursor-pointer">
              Усі
            </Label>
          </div>
          {genderOptions.map((g) => (
            <div key={g} className="flex items-center gap-2">
              <RadioGroupItem value={g} id={`gender-${g}`} />
              <Label htmlFor={`gender-${g}`} className="text-sm cursor-pointer">
                {genderLabels[g]}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Type Section (AC #6) ──────────────────────────────
function TypeSection({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (types: TypeOption[]) => void;
}) {
  const toggleType = (type: TypeOption) => {
    onChange(
      selected.includes(type)
        ? (selected.filter((t) => t !== type) as TypeOption[])
        : ([...selected, type] as TypeOption[]),
    );
  };

  return (
    <AccordionItem value="type">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Тип
        {selected.length > 0 && (
          <span className="ml-1 text-xs text-sage">({selected.length})</span>
        )}
      </AccordionTrigger>
      <AccordionContent>
        <div className="space-y-2">
          {typeOptions.map((t) => (
            <label
              key={t}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <Checkbox
                checked={selected.includes(t)}
                onCheckedChange={() => toggleType(t)}
              />
              {typeLabels[t]}
            </label>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Volume Section (AC #7) ────────────────────────────
function VolumeSection({
  minVolume,
  maxVolume,
  onChangeMin,
  onChangeMax,
}: {
  minVolume?: number;
  maxVolume?: number;
  onChangeMin: (v: number | undefined) => void;
  onChangeMax: (v: number | undefined) => void;
}) {
  const [localMin, setLocalMin] = useState(
    minVolume != null ? String(minVolume) : "",
  );
  const [localMax, setLocalMax] = useState(
    maxVolume != null ? String(maxVolume) : "",
  );

  // Sync local state when URL/props change (e.g., back/forward navigation)
  useEffect(() => {
    const expected = minVolume != null ? String(minVolume) : "";
    setLocalMin((prev) => (parseInt(prev, 10) === minVolume ? prev : expected));
  }, [minVolume]);

  useEffect(() => {
    const expected = maxVolume != null ? String(maxVolume) : "";
    setLocalMax((prev) => (parseInt(prev, 10) === maxVolume ? prev : expected));
  }, [maxVolume]);

  const debouncedMin = useDebounce(localMin, 500);
  const debouncedMax = useDebounce(localMax, 500);

  useDebouncedEffect(debouncedMin, (v) => {
    const num = parseInt(v, 10);
    onChangeMin(!isNaN(num) && num > 0 ? num : undefined);
  });

  useDebouncedEffect(debouncedMax, (v) => {
    const num = parseInt(v, 10);
    onChangeMax(!isNaN(num) && num > 0 ? num : undefined);
  });

  return (
    <AccordionItem value="volume">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Об&#39;єм
      </AccordionTrigger>
      <AccordionContent>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="від"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            className="h-8 text-xs"
            min={0}
            aria-label="Мінімальний об'єм (мл)"
          />
          <span className="text-xs text-dark-sage/50">—</span>
          <Input
            type="number"
            placeholder="до"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            className="h-8 text-xs"
            min={0}
            aria-label="Максимальний об'єм (мл)"
          />
          <span className="text-xs text-dark-sage/50">мл</span>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Rating Section (AC #8) ────────────────────────────
function RatingSection({
  value,
  onChange,
}: {
  value?: number;
  onChange: (v: number | undefined) => void;
}) {
  return (
    <AccordionItem value="rating">
      <AccordionTrigger className="text-sm font-semibold text-deep-forest">
        Рейтинг продавця
      </AccordionTrigger>
      <AccordionContent>
        <Select
          value={value != null ? String(value) : "any"}
          onValueChange={(v) =>
            onChange(v === "any" ? undefined : parseFloat(v))
          }
        >
          <SelectTrigger className="h-8 w-full text-xs">
            <SelectValue placeholder="Будь-який" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Будь-який</SelectItem>
            {ratingPresets.map((r) => (
              <SelectItem key={r.value} value={r.value}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── Helper: apply debounced value via callback ────────
function useDebouncedEffect(value: string, callback: (v: string) => void) {
  const isFirstRender = useRef(true);
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    callbackRef.current(value);
  }, [value]);
}
