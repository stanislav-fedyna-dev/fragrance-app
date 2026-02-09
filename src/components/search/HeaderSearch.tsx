"use client";

/**
 * HeaderSearch — combines desktop SearchBar and mobile search trigger.
 * Story 2.3, AC #1.
 *
 * Desktop (≥768px): renders SearchBar inline.
 * Mobile (<768px): renders search icon button → opens MobileSearchOverlay.
 */

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "~/components/ui/button";
import { SearchBar } from "./SearchBar";
import { MobileSearchOverlay } from "./MobileSearchOverlay";

export function HeaderSearch() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop: inline SearchBar */}
      <SearchBar />

      {/* Mobile: search icon button */}
      <Button
        variant="ghost"
        size="icon-sm"
        className="text-dark-sage hover:text-sage md:hidden"
        aria-label="Пошук"
        onClick={() => setMobileOpen(true)}
      >
        <Search className="size-5" />
      </Button>

      {/* Mobile: full-screen overlay */}
      <MobileSearchOverlay open={mobileOpen} onOpenChange={setMobileOpen} />
    </>
  );
}
