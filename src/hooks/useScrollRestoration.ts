"use client";

/**
 * useScrollRestoration — save/restore scroll Y via sessionStorage.
 * Story 2.4, AC #11.
 */
import { useEffect } from "react";

const STORAGE_PREFIX = "catalog-scroll-";

export function useScrollRestoration() {
  useEffect(() => {
    const key = `${STORAGE_PREFIX}${window.location.search}`;
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const y = parseInt(saved, 10);
      if (!isNaN(y)) {
        // Delay to let the DOM render before scrolling
        requestAnimationFrame(() => window.scrollTo(0, y));
      }
      sessionStorage.removeItem(key);
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      sessionStorage.setItem(
        `${STORAGE_PREFIX}${window.location.search}`,
        String(window.scrollY),
      );
    };

    // Save scroll on popstate (back/forward) and beforeunload
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      // Save when navigating away within SPA
      sessionStorage.setItem(
        `${STORAGE_PREFIX}${window.location.search}`,
        String(window.scrollY),
      );
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);
}
