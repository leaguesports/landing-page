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
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-white transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] sm:hidden"
      >
        {open ? (
          <X className="h-6 w-6" strokeWidth={2} aria-hidden />
        ) : (
          <Search className="h-6 w-6" strokeWidth={2} aria-hidden />
        )}
      </button>
      {open ? (
        <div
          data-mobile-search=""
          className="absolute inset-x-0 top-full border-b border-white/10 bg-[#0b0f0c] px-3 pb-3 sm:hidden"
        >
          <Suspense fallback={<NavbarSearchFallback />}>
            <NavbarSearch />
          </Suspense>
        </div>
      ) : null}
    </>
  );
}
