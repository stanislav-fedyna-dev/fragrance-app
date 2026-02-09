"use client";

/**
 * ViewToggle — grid/list view switch.
 * Story 2.2, AC #5.
 */

import { LayoutGrid, List } from "lucide-react";
import { cn } from "~/lib/utils";
import type { ViewMode } from "~/hooks/useViewMode";

interface ViewToggleProps {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
}

export function ViewToggle({ mode, onModeChange }: ViewToggleProps) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Режим перегляду">
      <button
        type="button"
        role="radio"
        aria-checked={mode === "grid"}
        aria-label="Сітка"
        onClick={() => onModeChange("grid")}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-input transition-colors",
          mode === "grid"
            ? "bg-sage text-cream"
            : "bg-transparent text-lichen hover:text-dark-sage",
        )}
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={mode === "list"}
        aria-label="Список"
        onClick={() => onModeChange("list")}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-input transition-colors",
          mode === "list"
            ? "bg-sage text-cream"
            : "bg-transparent text-lichen hover:text-dark-sage",
        )}
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  );
}
