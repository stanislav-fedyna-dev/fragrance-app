"use client";

/**
 * CreateListingForm — seller listing creation form.
 * Story 3.1, AC #5, #6, #7, #8, #9.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "~/trpc/react";
import { createListingSchema } from "~/lib/validators/listing";
import { hryvniasToKopiykas, formatPricePerMl } from "~/lib/format-price";
import {
  FragranceSearchSelect,
  type SelectedFragrance,
} from "./FragranceSearchSelect";

/** Common decant volumes (Story 3.1, AC #6, Task 8). */
const COMMON_DECANT_VOLUMES = [2, 3, 5, 10, 15, 20] as const;

const typeOptions = [
  { value: "bottle", label: "Флакон" },
  { value: "decant", label: "Відливант" },
  { value: "miniature", label: "Мініатюра" },
] as const;

const conditionOptions = [
  { value: "new", label: "Новий" },
  { value: "used", label: "Вживаний" },
] as const;

export function CreateListingForm() {
  const router = useRouter();
  const [selectedFragrance, setSelectedFragrance] =
    useState<SelectedFragrance | null>(null);

  // Form state
  const [type, setType] = useState<"bottle" | "decant" | "miniature">(
    "bottle",
  );
  const [condition, setCondition] = useState<"new" | "used">("new");
  const [volumeMl, setVolumeMl] = useState("");
  const [remainingMl, setRemainingMl] = useState("");
  const [priceHryvnias, setPriceHryvnias] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createListing = api.seller.createListing.useMutation();

  const volumeNum = Number(volumeMl) || 0;
  const priceNum = Number(priceHryvnias) || 0;
  const remainingNum = Number(remainingMl) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFragrance) return;
    setErrors({});

    const priceKopiykas = hryvniasToKopiykas(priceNum);

    const input = {
      fragranceId: selectedFragrance.id,
      type,
      condition,
      volumeMl: volumeNum,
      remainingMl: condition === "used" ? remainingNum : undefined,
      price: priceKopiykas,
      quantity: Number(quantity) || 1,
      comment: comment.trim() || undefined,
    };

    const parsed = createListingSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path.join(".");
        if (path && !fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      toast.error(parsed.error.issues[0]?.message ?? "Помилка валідації");
      return;
    }

    try {
      await createListing.mutateAsync(parsed.data);
      toast.success("Оголошення створено!");
      router.push("/dashboard");
    } catch {
      toast.error("Не вдалося створити оголошення");
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* Step 1: Search & select fragrance */}
      <FragranceSearchSelect
        onSelect={setSelectedFragrance}
        onClear={() => setSelectedFragrance(null)}
        selectedFragrance={selectedFragrance}
      />

      {/* Step 2: Form fields (after fragrance selected) */}
      {selectedFragrance && (
        <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* Тип (AC #5) */}
          <div>
            <label
              htmlFor="type"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Тип
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) =>
                setType(
                  e.target.value as "bottle" | "decant" | "miniature",
                )
              }
              className="h-10 w-full rounded-lg border border-lichen/40 bg-white px-3 text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
            >
              {typeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Decant volume suggestions (AC #6, Task 8) */}
          {type === "decant" && (
            <div className="flex flex-wrap gap-2">
              {COMMON_DECANT_VOLUMES.map((vol) => (
                <button
                  key={vol}
                  type="button"
                  onClick={() => setVolumeMl(String(vol))}
                  className="rounded-full border border-lichen/30 px-3 py-1 text-xs text-dark-sage hover:border-sage hover:bg-cream"
                >
                  {vol} мл
                </button>
              ))}
            </div>
          )}

          {/* Стан (AC #5) */}
          <div>
            <label
              htmlFor="condition"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Стан
            </label>
            <select
              id="condition"
              value={condition}
              onChange={(e) =>
                setCondition(e.target.value as "new" | "used")
              }
              className="h-10 w-full rounded-lg border border-lichen/40 bg-white px-3 text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
            >
              {conditionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Об'єм (AC #5) */}
          <div>
            <label
              htmlFor="volumeMl"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Об&apos;єм
            </label>
            <div className="relative">
              <input
                id="volumeMl"
                type="number"
                min={1}
                value={volumeMl}
                onChange={(e) => setVolumeMl(e.target.value)}
                className="h-10 w-full rounded-lg border border-lichen/40 bg-white px-3 pr-12 text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-lichen">
                мл
              </span>
            </div>
            {errors.volumeMl && (
              <p className="mt-1 text-xs text-red-500">{errors.volumeMl}</p>
            )}
          </div>

          {/* Залишилось — only for used items (AC #7) */}
          {condition === "used" && (
            <div>
              <label
                htmlFor="remainingMl"
                className="mb-1.5 block text-sm font-medium text-deep-forest"
              >
                Залишилось
              </label>
              <div className="relative">
                <input
                  id="remainingMl"
                  type="number"
                  min={1}
                  value={remainingMl}
                  onChange={(e) => setRemainingMl(e.target.value)}
                  className="h-10 w-full rounded-lg border border-lichen/40 bg-white px-3 pr-12 text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-lichen">
                  мл
                </span>
              </div>
              {volumeNum > 0 && remainingNum > 0 && (
                <p className="mt-1 text-xs text-lichen">
                  Залишилось {remainingMl} мл з {volumeMl} мл
                </p>
              )}
              {errors.remainingMl && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.remainingMl}
                </p>
              )}
            </div>
          )}

          {/* Ціна (AC #8) */}
          <div>
            <label
              htmlFor="priceHryvnias"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Ціна
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-lichen">
                ₴
              </span>
              <input
                id="priceHryvnias"
                type="number"
                min={1}
                value={priceHryvnias}
                onChange={(e) => setPriceHryvnias(e.target.value)}
                className="h-10 w-full rounded-lg border border-lichen/40 bg-white pl-8 pr-3 text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
              />
            </div>
            {errors.price && (
              <p className="mt-1 text-xs text-red-500">{errors.price}</p>
            )}
            {/* Price per ml for decants (AC #6) */}
            {type === "decant" && priceNum > 0 && volumeNum > 0 && (
              <p className="mt-1 text-sm text-sage">
                {formatPricePerMl(
                  hryvniasToKopiykas(priceNum),
                  volumeNum,
                )}
              </p>
            )}
          </div>

          {/* Кількість (AC #5) */}
          <div>
            <label
              htmlFor="quantity"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Кількість
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const current = Number(quantity) || 1;
                  if (current > 1) setQuantity(String(current - 1));
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-lichen/40 text-dark-sage hover:bg-cream"
              >
                −
              </button>
              <input
                id="quantity"
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-10 w-16 rounded-lg border border-lichen/40 bg-white text-center text-sm text-deep-forest focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
              />
              <button
                type="button"
                onClick={() => {
                  const current = Number(quantity) || 1;
                  setQuantity(String(current + 1));
                }}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-lichen/40 text-dark-sage hover:bg-cream"
              >
                +
              </button>
            </div>
            {errors.quantity && (
              <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>
            )}
          </div>

          {/* Коментар (AC #5 — optional) */}
          <div>
            <label
              htmlFor="comment"
              className="mb-1.5 block text-sm font-medium text-deep-forest"
            >
              Коментар
              <span className="ml-1 font-normal text-lichen">
                (необов&apos;язково)
              </span>
            </label>
            <textarea
              id="comment"
              maxLength={500}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-lichen/40 bg-white px-3 py-2 text-sm text-deep-forest placeholder:text-dark-sage/40 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
              placeholder="Додаткова інформація про товар..."
            />
            <p className="mt-1 text-right text-xs text-lichen">
              {comment.length}/500
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={createListing.isPending}
            className="h-11 w-full rounded-lg bg-sage font-medium text-white transition-colors hover:bg-sage/90 disabled:opacity-50"
          >
            {createListing.isPending ? "Створення..." : "Створити оголошення"}
          </button>
        </form>
      )}
    </div>
  );
}
