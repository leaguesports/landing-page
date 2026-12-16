"use client";

import {
  activePrimaryNav,
  PRIMARY_NAV,
  primaryNavMenuGroups,
  type PrimaryNavItem,
} from "@/lib/navigation/primary-nav";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

const TRIGGER_CLASS =
  "inline-flex min-h-10 items-center gap-1 rounded-full px-3 text-[15px] font-bold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]";

const PANEL_LINK_CLASS =
  "block rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:bg-white/10 focus-visible:text-white";

type OpenId = PrimaryNavItem["id"] | null;

function NavItemWithMenu({
  item,
  open,
  onOpen,
  onClose,
}: {
  item: PrimaryNavItem;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const pathname = usePathname() ?? "";
  const search = useSearchParams()?.toString() ?? "";
  const active = activePrimaryNav(pathname, search) === item.id;
  const groups = primaryNavMenuGroups(item.id);
  const hasMenu = groups.length > 0;
  const menuId = useId();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearCloseTimer() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function scheduleClose() {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => onClose(), 120);
  }

  useEffect(() => () => clearCloseTimer(), []);

  if (!hasMenu) {
    return (
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={TRIGGER_CLASS}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        clearCloseTimer();
        onOpen();
      }}
      onMouseLeave={scheduleClose}
      onFocusCapture={() => {
        clearCloseTimer();
        onOpen();
      }}
      onBlurCapture={(event) => {
        const next = event.relatedTarget as Node | null;
        if (next && event.currentTarget.contains(next)) return;
        scheduleClose();
      }}
    >
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        className={TRIGGER_CLASS}
      >
        {item.label}
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </Link>

      <div
        id={menuId}
        role="menu"
        aria-label={`${item.label} suggestions`}
        aria-hidden={!open}
        {...(!open ? ({ inert: true } as const) : {})}
        className={`absolute left-1/2 top-full z-50 w-max min-w-[16rem] -translate-x-1/2 pt-2 transition-[opacity,transform] duration-200 ease-out ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#121612] shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
          <div
            className={`grid gap-px bg-white/5 ${
              groups.length >= 3
                ? "grid-cols-3"
                : groups.length === 2
                  ? "grid-cols-2"
                  : "grid-cols-1"
            }`}
          >
            {groups.map((group) => (
              <div key={group.heading} className="bg-[#121612] p-3 sm:p-4">
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  {group.heading}
                </p>
                <ul className="space-y-0.5">
                  {group.links.map((link) => (
                    <li key={link.href} role="none">
                      <Link
                        href={link.href}
                        role="menuitem"
                        onClick={onClose}
                        className={PANEL_LINK_CLASS}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-white/8 px-3 py-2.5 sm:px-4">
            <Link
              href={item.href}
              role="menuitem"
              onClick={onClose}
              className="block rounded-lg px-3 py-2 text-sm font-semibold text-[var(--color-brand)] transition-colors hover:bg-white/5 focus:outline-none focus-visible:bg-white/5"
            >
              Browse all {item.label.toLowerCase()}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Desktop header nav with pop-out suggestion panels on Watch and Play.
 * Hidden below the lg breakpoint — MobileNavMenu covers phones and tablets.
 */
export function DesktopNavMenu() {
  const pathname = usePathname() ?? "";
  const [openId, setOpenId] = useState<OpenId>(null);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const rootRef = useRef<HTMLElement>(null);

  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    if (openId !== null) setOpenId(null);
  }

  useEffect(() => {
    if (!openId) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenId(null);
    }

    function onPointerDown(event: MouseEvent | TouchEvent) {
      const root = rootRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setOpenId(null);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [openId]);

  return (
    <nav
      ref={rootRef}
      aria-label="Main"
      className="hidden items-center gap-1 lg:flex"
    >
      {PRIMARY_NAV.map((item) => (
        <NavItemWithMenu
          key={item.id}
          item={item}
          open={openId === item.id}
          onOpen={() => setOpenId(item.id)}
          onClose={() => setOpenId((current) => (current === item.id ? null : current))}
        />
      ))}
    </nav>
  );
}
