"use client";

/**
 * FilterSheet — Mobile bottom sheet for individual filter categories.
 * Story 2.4, AC #1.
 */
import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
} from "~/components/ui/sheet";
import { Checkbox } from "~/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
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

type FilterCategory = "brand" | "price" | "gender" | "type" | "volume" | "rating";

interface BrandFacet {
  name: string;
  count: number;
}

interface FilterSheetProps {
  category: FilterCategory | null;
  onClose: () => void;
  brandFacets?: BrandFacet[];
}

const SHEET_TITLES: Record<FilterCategory, string> = {
  brand: "Бренд",
  price: "Ціна",
  gender: "Стать",
  type: "Тип",
  volume: "Об'єм",
  rating: "Рейтинг продавця",
};

export function FilterSheet({
  category,
  onClose,
  brandFacets = [],
}: FilterSheetProps) {
  const { filters, setFilter, setFilters } = useCatalogFilters();

  // Local state for pending changes (applied on "Застосувати")
  const [localBrands, setLocalBrands] = useState<string[]>([]);
  const [localMinPrice, setLocalMinPrice] = useState("");
  const [localMaxPrice, setLocalMaxPrice] = useState("");
  const [localGender, setLocalGender] = useState<string>("all");
  const [localTypes, setLocalTypes] = useState<string[]>([]);
  const [localMinVolume, setLocalMinVolume] = useState("");
  const [localMaxVolume, setLocalMaxVolume] = useState("");
  const [localMinRating, setLocalMinRating] = useState("any");
  const [brandSearch, setBrandSearch] = useState("");

  // Sync local state when sheet opens
  useEffect(() => {
    if (category) {
      setLocalBrands([...filters.brands]);
      setLocalMinPrice(filters.minPrice != null ? String(filters.minPrice / 100) : "");
      setLocalMaxPrice(filters.maxPrice != null ? String(filters.maxPrice / 100) : "");
      setLocalGender(filters.gender ?? "all");
      setLocalTypes([...filters.types]);
      setLocalMinVolume(filters.minVolume != null ? String(filters.minVolume) : "");
      setLocalMaxVolume(filters.maxVolume != null ? String(filters.maxVolume) : "");
      setLocalMinRating(filters.minRating != null ? String(filters.minRating) : "any");
      setBrandSearch("");
    }
  }, [category, filters]);

  const handleApply = () => {
    if (!category) return;

    switch (category) {
      case "brand":
        setFilter("brands", localBrands);
        break;
      case "price": {
        const min = parseInt(localMinPrice, 10);
        const max = parseInt(localMaxPrice, 10);
        setFilters({
          minPrice: !isNaN(min) && min > 0 ? min * 100 : undefined,
          maxPrice: !isNaN(max) && max > 0 ? max * 100 : undefined,
        });
        break;
      }
      case "gender":
        setFilter(
          "gender",
          localGender === "all" ? undefined : (localGender as GenderOption),
        );
        break;
      case "type":
        setFilter("types", localTypes as TypeOption[]);
        break;
      case "volume": {
        const minV = parseInt(localMinVolume, 10);
        const maxV = parseInt(localMaxVolume, 10);
        setFilters({
          minVolume: !isNaN(minV) && minV > 0 ? minV : undefined,
          maxVolume: !isNaN(maxV) && maxV > 0 ? maxV : undefined,
        });
        break;
      }
      case "rating":
        setFilter(
          "minRating",
          localMinRating === "any" ? undefined : parseFloat(localMinRating),
        );
        break;
    }
    onClose();
  };

  const handleReset = () => {
    if (!category) return;
    switch (category) {
      case "brand":
        setLocalBrands([]);
        break;
      case "price":
        setLocalMinPrice("");
        setLocalMaxPrice("");
        break;
      case "gender":
        setLocalGender("all");
        break;
      case "type":
        setLocalTypes([]);
        break;
      case "volume":
        setLocalMinVolume("");
        setLocalMaxVolume("");
        break;
      case "rating":
        setLocalMinRating("any");
        break;
    }
  };

  const toggleBrand = (name: string) => {
    setLocalBrands((prev) =>
      prev.includes(name) ? prev.filter((b) => b !== name) : [...prev, name],
    );
  };

  const toggleType = (type: string) => {
    setLocalTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const filteredBrands = brandSearch
    ? brandFacets.filter((b) =>
        b.name.toLowerCase().includes(brandSearch.toLowerCase()),
      )
    : brandFacets;

  return (
    <Sheet open={category !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{category ? SHEET_TITLES[category] : ""}</SheetTitle>
          <SheetDescription className="sr-only">
            Фільтр: {category ? SHEET_TITLES[category] : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {category === "brand" && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-sage/50" />
                <Input
                  placeholder="Пошук бренду..."
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              <div className="space-y-3">
                {filteredBrands.map((brand) => (
                  <label
                    key={brand.name}
                    className="flex cursor-pointer items-center gap-3 text-sm"
                  >
                    <Checkbox
                      checked={localBrands.includes(brand.name)}
                      onCheckedChange={() => toggleBrand(brand.name)}
                    />
                    <span className="flex-1">{brand.name}</span>
                    <span className="text-xs text-dark-sage/50">
                      {brand.count}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {category === "price" && (
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sm text-dark-sage/50">
                  ₴
                </span>
                <Input
                  type="number"
                  placeholder="від"
                  value={localMinPrice}
                  onChange={(e) => setLocalMinPrice(e.target.value)}
                  className="pl-6"
                  min={0}
                />
              </div>
              <span className="text-dark-sage/50">—</span>
              <div className="relative flex-1">
                <span className="absolute left-2 top-1/2 -translate-y-1/2 text-sm text-dark-sage/50">
                  ₴
                </span>
                <Input
                  type="number"
                  placeholder="до"
                  value={localMaxPrice}
                  onChange={(e) => setLocalMaxPrice(e.target.value)}
                  className="pl-6"
                  min={0}
                />
              </div>
            </div>
          )}

          {category === "gender" && (
            <RadioGroup value={localGender} onValueChange={setLocalGender}>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="all" id="sheet-gender-all" />
                <Label htmlFor="sheet-gender-all" className="cursor-pointer">
                  Усі
                </Label>
              </div>
              {genderOptions.map((g) => (
                <div key={g} className="flex items-center gap-3">
                  <RadioGroupItem value={g} id={`sheet-gender-${g}`} />
                  <Label
                    htmlFor={`sheet-gender-${g}`}
                    className="cursor-pointer"
                  >
                    {genderLabels[g]}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {category === "type" && (
            <div className="space-y-3">
              {typeOptions.map((t) => (
                <label
                  key={t}
                  className="flex cursor-pointer items-center gap-3 text-sm"
                >
                  <Checkbox
                    checked={localTypes.includes(t)}
                    onCheckedChange={() => toggleType(t)}
                  />
                  {typeLabels[t]}
                </label>
              ))}
            </div>
          )}

          {category === "volume" && (
            <div className="flex items-center gap-3">
              <Input
                type="number"
                placeholder="від"
                value={localMinVolume}
                onChange={(e) => setLocalMinVolume(e.target.value)}
                min={0}
              />
              <span className="text-dark-sage/50">—</span>
              <Input
                type="number"
                placeholder="до"
                value={localMaxVolume}
                onChange={(e) => setLocalMaxVolume(e.target.value)}
                min={0}
              />
              <span className="text-sm text-dark-sage/50">мл</span>
            </div>
          )}

          {category === "rating" && (
            <Select value={localMinRating} onValueChange={setLocalMinRating}>
              <SelectTrigger className="w-full">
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
          )}
        </div>

        <SheetFooter>
          <button
            type="button"
            onClick={handleReset}
            className="text-sm font-medium text-sage hover:underline"
          >
            Скинути
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="w-full rounded-lg bg-sage py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage/90"
          >
            Застосувати
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
