"use client";

import {
  activePrimaryNav,
  PRIMARY_NAV,
  type PrimaryNavItem,
} from "@/lib/navigation/primary-nav";
import { BookOpen, CalendarDays, Menu, Target, Tv, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

function NavIcon({ id }: { id: PrimaryNavItem["id"] }) {
  const className = "h-5 w-5 shrink-0";
  if (id === "watch") return <Tv className={className} aria-hidden />;
  if (id === "play") return <Target className={className} aria-hidden />;
  if (id === "events") return <CalendarDays className={className} aria-hidden />;
  return <BookOpen className={className} aria-hidden />;
}

/**
 * Phones and tablets: a header menu button for primary sections. Desktop
 * keeps the inline header nav instead.
 */
export function MobileNavMenu() {
  const pathname = usePathname() ?? "";
  const search = useSearchParams()?.toString() ?? "";
  const active = activePrimaryNav(pathname, search);
  const [open, setOpen] = useState(false);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent | TouchEvent) {
      const root = rootRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative lg:hidden">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 shadow-sm transition-colors hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden />
        ) : (
          <Menu className="h-5 w-5" aria-hidden />
        )}
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label="Sections"
          className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#141814] py-1 shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
        >
          {PRIMARY_NAV.map((item) => {
            const selected = item.id === active;
            return (
              <Link
                key={item.id}
                href={item.href}
                role="menuitem"
                aria-current={selected ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  selected
                    ? "bg-white/5 text-white"
                    : "text-zinc-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <NavIcon id={item.id} />
                {item.label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
