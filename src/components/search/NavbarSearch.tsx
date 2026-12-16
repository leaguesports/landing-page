"use client";

import { useVenueNameSearch } from "@/hooks/useVenueNameSearch";
import {
  NAVBAR_SEARCH_START,
  navbarSearchSubmitHref,
  planNavbarSearch,
  type NavbarSearchGroup,
} from "@/lib/search/navbarSearch";
import { track } from "@/lib/analytics/track";
import { LoaderCircle, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

const TRIGGER_CLASS =
  "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-zinc-950 shadow-sm transition-colors hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]";

const INPUT_CLASS =
  "h-12 w-full min-w-0 rounded-2xl border border-white/12 bg-white/5 pr-11 pl-11 text-[15px] text-white outline-none placeholder:text-zinc-500 focus:border-[var(--color-brand)]/45 focus:ring-2 focus:ring-[var(--color-brand)]/20 [&::-webkit-search-cancel-button]:hidden";

const GROUP_LABEL: Record<NavbarSearchGroup | "venue", string> = {
  match: "Go to",
  name: "Venue name",
  venue: "Venues",
  sport: "Sports",
  place: "Places",
  start: "Explore",
};

type SearchRow = {
  id: string;
  label: string;
  detail: string;
  href: string;
  group: NavbarSearchGroup | "venue";
};

function venueQueryFromUrl(pathname: string, query: string | null): string {
  if (pathname !== "/venues") return "";
  return query?.trim() ?? "";
}

export function NavbarSearchFallback() {
  return (
    <button
      type="button"
      disabled
      aria-hidden
      tabIndex={-1}
      className={`${TRIGGER_CLASS} opacity-70`}
    >
      <Search className="h-4 w-4" aria-hidden />
    </button>
  );
}

export function NavbarSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQuery = venueQueryFromUrl(pathname, params.get("q"));
  const navigationKey = `${pathname}\n${urlQuery}`;
  const listId = useId();
  const inputId = useId();
  const titleId = useId();
  const dialogId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [field, setField] = useState(() => ({
    key: navigationKey,
    query: urlQuery,
    open: false,
    active: -1,
  }));

  if (field.key !== navigationKey) {
    setField({
      key: navigationKey,
      query: urlQuery,
      open: false,
      active: -1,
    });
  }

  const query = field.key === navigationKey ? field.query : urlQuery;
  const open = field.key === navigationKey ? field.open : false;
  const active = field.key === navigationKey ? field.active : -1;
  const venueSearch = useVenueNameSearch(query);
  const trimmed = query.trim();
  const plan = useMemo(() => planNavbarSearch(trimmed), [trimmed]);

  const rows = useMemo(() => {
    if (!trimmed) return [...NAVBAR_SEARCH_START];
    const venues: SearchRow[] = venueSearch.results
      .slice(0, 5)
      .map((venue) => ({
        id: `venue-${venue.cmsId}`,
        label: venue.name,
        detail: venue.city ?? "South Africa",
        href: `/venues/${venue.slug}`,
        group: "venue",
      }));
    const combined = [
      ...(plan.destination ? [plan.destination] : []),
      ...venues,
      ...plan.catalog,
      ...(plan.nameSearch ? [plan.nameSearch] : []),
    ];
    const seen = new Set<string>();
    return combined.filter((row) => {
      if (seen.has(row.href)) return false;
      seen.add(row.href);
      return true;
    });
  }, [plan, trimmed, venueSearch.results]);

  const updateField = useCallback(
    (next: { query?: string; open?: boolean; active?: number }) => {
      setField((current) => {
        const base =
          current.key === navigationKey
            ? current
            : {
                key: navigationKey,
                query: urlQuery,
                open: false,
                active: -1,
              };
        return { ...base, key: navigationKey, ...next };
      });
    },
    [navigationKey, urlQuery],
  );

  const close = useCallback(() => {
    updateField({ open: false, active: -1 });
  }, [updateField]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("keydown", onKeyDown);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      window.cancelAnimationFrame(frame);
    };
  }, [open, close]);

  useEffect(() => {
    if (active < 0) return;
    document.getElementById(`${listId}-option-${active}`)?.scrollIntoView({
      block: "nearest",
    });
  }, [active, listId]);

  function go(
    href: string,
    resultClick?: { row: SearchRow; position: number },
  ) {
    if (resultClick) {
      track("search_result_click", {
        search_location: "navbar",
        result_group: resultClick.row.group,
        result_position: resultClick.position,
        query_length: trimmed.length,
      });
    }
    updateField({ open: false, active: -1 });
    router.push(href);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const highlighted = active >= 0 ? rows[active] : null;
    if (highlighted) {
      go(highlighted.href, { row: highlighted, position: active });
      return;
    }
    track("search_submit", {
      search_location: "navbar",
      query_length: trimmed.length,
      result_count: rows.length,
      has_results: rows.length > 0,
    });
    go(navbarSearchSubmitHref(trimmed, venueSearch.results));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      updateField({
        active: Math.min(active + 1, rows.length - 1),
      });
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      updateField({
        active: Math.max(active - 1, 0),
      });
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  }

  const showHint =
    venueSearch.tooShort &&
    plan.catalog.length === 0 &&
    !plan.destination;
  const showEmpty =
    venueSearch.empty &&
    plan.catalog.length === 0 &&
    !plan.destination &&
    venueSearch.results.length === 0;
  const showError = Boolean(venueSearch.error);

  const modal =
    mounted && open
      ? createPortal(
          <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-start sm:justify-center sm:pt-[min(12vh,6rem)] sm:px-6">
            <button
              type="button"
              aria-label="Dismiss search"
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={close}
            />
            <div
              ref={panelRef}
              id={dialogId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="relative z-10 flex max-h-[min(36rem,88vh)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#141814] shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:rounded-3xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/8 px-5 py-4">
                <div className="min-w-0">
                  <h2
                    id={titleId}
                    className="font-display text-2xl tracking-wide text-white"
                  >
                    Search
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-500">
                    Venues, sports, and cities
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close search"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/4 text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <form
                role="search"
                onSubmit={handleSubmit}
                className="border-b border-white/8 px-4 py-3"
              >
                <label className="sr-only" htmlFor={inputId}>
                  Search venues, sports, and cities
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
                    aria-hidden
                  />
                  <input
                    ref={inputRef}
                    id={inputId}
                    type="search"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded
                    aria-controls={listId}
                    aria-activedescendant={
                      active >= 0 ? `${listId}-option-${active}` : undefined
                    }
                    value={query}
                    placeholder="Try padel, Cape Town, soccer…"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    onChange={(event) => {
                      updateField({
                        query: event.target.value,
                        active: -1,
                      });
                    }}
                    onKeyDown={handleKeyDown}
                    className={INPUT_CLASS}
                  />
                  {venueSearch.pending ? (
                    <LoaderCircle
                      className="absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 animate-spin text-zinc-500"
                      aria-hidden
                    />
                  ) : trimmed ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => {
                        updateField({ query: "", active: -1 });
                        inputRef.current?.focus();
                      }}
                      className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  ) : null}
                </div>
              </form>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <ul
                  id={listId}
                  role="listbox"
                  aria-label="Search suggestions"
                  className="py-2"
                >
                  {rows.map((row, index) => {
                    const heading =
                      index === 0 || rows[index - 1]?.group !== row.group
                        ? GROUP_LABEL[row.group]
                        : null;
                    const selected = index === active;
                    return (
                      <li key={row.id} role="presentation">
                        {heading ? (
                          <p className="px-5 pt-2 pb-1 text-[11px] font-semibold tracking-[0.16em] text-zinc-500 uppercase">
                            {heading}
                          </p>
                        ) : null}
                        <button
                          id={`${listId}-option-${index}`}
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onMouseEnter={() => updateField({ active: index })}
                          onClick={() => go(row.href, { row, position: index })}
                          className={[
                            "flex w-full min-h-11 items-center justify-between gap-3 px-5 py-2.5 text-left transition-colors",
                            selected
                              ? "bg-[var(--color-brand)]/12"
                              : "hover:bg-white/5",
                          ].join(" ")}
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-white">
                              {row.label}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-zinc-500">
                              {row.detail}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  {venueSearch.pending && trimmed ? (
                    <li className="px-5 py-2 text-sm text-zinc-500">
                      Searching venues…
                    </li>
                  ) : null}
                  {showHint ? (
                    <li className="px-5 py-2 text-sm text-zinc-500">
                      {venueSearch.hint}
                    </li>
                  ) : null}
                  {showError ? (
                    <li className="px-5 py-2 text-sm text-amber-300">
                      {venueSearch.errorCopy}
                    </li>
                  ) : null}
                  {showEmpty ? (
                    <li className="px-5 py-2 text-sm text-zinc-500">
                      {venueSearch.emptyCopy}
                    </li>
                  ) : null}
                </ul>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        aria-label="Search"
        onClick={() => updateField({ open: true, active: -1 })}
        className={TRIGGER_CLASS}
      >
        <Search className="h-4 w-4" aria-hidden />
      </button>
      {modal}
    </>
  );
}
