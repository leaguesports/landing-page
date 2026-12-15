"use client";

import { Search, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { NavbarSearch, NavbarSearchFallback } from "./NavbarSearch";

/**
 * Phones: a search button in the header instead of a squeezed input. Tapping
 * it drops a full-width search row under the header.
 */
export function MobileSearchToggle() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const input = document.querySelector<HTMLInputElement>(
      "[data-mobile-search] input",
    );
    input?.focus();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={open ? "Close search" : "Search"}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 shadow-sm sm:hidden"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden />
        ) : (
          <Search className="h-5 w-5" aria-hidden />
        )}
      </button>
      {open ? (
        <div
          data-mobile-search=""
          className="absolute inset-x-0 top-full border-b border-black/10 bg-[var(--color-brand)] px-3 pb-3 sm:hidden"
        >
          <Suspense fallback={<NavbarSearchFallback />}>
            <NavbarSearch />
          </Suspense>
        </div>
      ) : null}
    </>
  );
}
