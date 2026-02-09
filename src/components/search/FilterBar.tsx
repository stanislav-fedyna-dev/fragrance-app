/**
 * FilterBar — placeholder for future filter functionality.
 * Story 2.2, Task 9 (future-ready for Story 2.4).
 */

const FILTER_PILLS = ["Бренд", "Ціна", "Стать", "Тип"] as const;

export function FilterBar() {
  return (
    <div className="my-4 flex gap-2 overflow-x-auto pb-1" role="toolbar" aria-label="Фільтри">
      {FILTER_PILLS.map((label) => (
        <button
          key={label}
          type="button"
          disabled
          className="inline-flex shrink-0 items-center rounded-pill border border-lichen bg-cream px-3 py-1.5 font-sans text-[13px] text-dark-sage opacity-50 cursor-not-allowed"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
