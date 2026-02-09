import Link from "next/link";
import { Search } from "lucide-react";
import type { Session } from "next-auth";

import { Button } from "~/components/ui/button";
import { UserMenu } from "~/components/layout/UserMenu";

/**
 * Public layout header (Story 1.3, AC #6).
 *
 * Mobile: logo left, search icon center, auth button right.
 * Desktop: logo, search bar (placeholder), nav links (future), auth controls.
 *
 * Design: 48px height, cream bg (#FAF9F6), bottom border (#E8E5DE).
 * Logo: "fragrance" in Playfair Display, sage (#1B4D3E).
 */
export function Header({ session }: { session: Session | null }) {
  return (
    <header className="sticky top-0 z-40 h-12 border-b border-[#E8E5DE] bg-cream">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="font-display text-xl font-bold tracking-tight text-sage"
        >
          fragrance
        </Link>

        {/* Search icon (mobile) / Search bar placeholder (desktop) */}
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-dark-sage hover:text-sage"
            aria-label="Пошук"
          >
            <Search className="size-5" />
          </Button>
        </div>

        {/* Auth controls */}
        <div className="flex items-center gap-2">
          {session?.user ? (
            <UserMenu user={session.user} />
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">Увійти</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
