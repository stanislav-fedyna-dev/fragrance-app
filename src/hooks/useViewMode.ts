"use client";

/**
 * useViewMode — localStorage-backed grid/list toggle.
 * Story 2.2, AC #5.
 */

import { useState, useEffect } from "react";

export type ViewMode = "grid" | "list";
const STORAGE_KEY = "catalog-view-mode";

export function useViewMode(
  defaultMode: ViewMode = "grid",
): [ViewMode, (mode: ViewMode) => void] {
  const [mode, setMode] = useState<ViewMode>(defaultMode);

  // Read from localStorage after mount (avoid SSR mismatch)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as ViewMode | null;
      if (stored === "grid" || stored === "list") {
        setMode(stored);
      }
    } catch {
      // localStorage unavailable (SSR, private browsing, etc.)
    }
  }, []);

  const updateMode = (newMode: ViewMode) => {
    setMode(newMode);
    try {
      localStorage.setItem(STORAGE_KEY, newMode);
    } catch {
      // localStorage unavailable
    }
  };

  return [mode, updateMode];
}
