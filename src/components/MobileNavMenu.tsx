"use client";

import {
  activePrimaryNav,
  PRIMARY_NAV,
  type PrimaryNavItem,
} from "@/lib/navigation/primary-nav";
import { BookOpen, CalendarDays, Menu, Target, Tv, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useState } from "react";

function NavIcon({ id }: { id: PrimaryNavItem["id"] }) {
  const className = "h-6 w-6 shrink-0";
  if (id === "watch") return <Tv className={className} aria-hidden />;
  if (id === "play") return <Target className={className} aria-hidden />;
  if (id === "events") return <CalendarDays className={className} aria-hidden />;
  return <BookOpen className={className} aria-hidden />;
}

/**
 * Phones and tablets: a header menu button that opens a full-screen panel.
 * Desktop keeps the inline header nav instead.
 */
export function MobileNavMenu() {
  const pathname = usePathname() ?? "";
  const search = useSearchParams()?.toString() ?? "";
  const active = activePrimaryNav(pathname, search);
  const [open, setOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const menuId = useId();
  const titleId = useId();

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center text-white transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"
      >
        <Menu className="h-6 w-6" strokeWidth={2} aria-hidden />
      </button>

      <div
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        {...(!open ? ({ inert: true } as const) : {})}
        className={`fixed inset-0 z-[60] flex flex-col bg-[#0c0f0c] transition-transform duration-300 ease-out ${
          open
            ? "pointer-events-auto translate-x-0"
            : "pointer-events-none -translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-3 sm:px-6">
          <p id={titleId} className="text-sm font-semibold text-white">
            Menu
          </p>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center text-white transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"
          >
            <X className="h-6 w-6" strokeWidth={2} aria-hidden />
          </button>
        </div>

        <nav
          aria-label="Sections"
          className="flex-1 overflow-y-auto px-3 py-4 sm:px-6"
        >
          <ul className="space-y-1">
            {PRIMARY_NAV.map((item) => {
              const selected = item.id === active;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    aria-current={selected ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-14 items-center gap-4 rounded-xl px-3 text-lg font-semibold transition-colors ${
                      selected
                        ? "bg-white/10 text-white"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <NavIcon id={item.id} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
