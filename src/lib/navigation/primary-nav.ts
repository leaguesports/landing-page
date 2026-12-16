import { intentOrDirectoryHref, intentPath } from "../intent/paths.ts";

export type PrimaryNavItem = {
  id: "watch" | "play" | "events" | "guides";
  label: string;
  href: string;
};

/** Play is a venue finder: it lists places to play, not the scoring tools. */
export const PLAY_FINDER_HREF = "/play";

/**
 * Sitemap (Dec 2026): the header, mobile menu and footer point at the same
 * four sections. Cities live inside Watch and Play; search is in the header.
 */
export const PRIMARY_NAV: readonly PrimaryNavItem[] = [
  { id: "watch", label: "Watch", href: intentPath("watch") },
  { id: "play", label: "Play", href: PLAY_FINDER_HREF },
  { id: "events", label: "Events", href: "/events" },
  { id: "guides", label: "Guides", href: "/guides" },
];

export type NavCity = {
  slug: string;
  name: string;
  watchHref: string;
  playHref: string;
};

export type NavSuggestion = {
  href: string;
  label: string;
};

function navCity(slug: string, name: string): NavCity {
  return {
    slug,
    name,
    watchHref: intentPath("watch", slug),
    playHref: intentOrDirectoryHref({ intent: "play", location: slug }),
  };
}

export const NAV_CITIES: readonly NavCity[] = [
  navCity("johannesburg", "Johannesburg"),
  navCity("cape-town", "Cape Town"),
  navCity("durban", "Durban"),
  navCity("pretoria", "Pretoria"),
];

/** Desktop Watch menu: sports to filter bars by broadcast. */
export const NAV_WATCH_SPORTS: readonly NavSuggestion[] = [
  { href: intentPath("watch", "soccer"), label: "Soccer" },
  { href: intentPath("watch", "rugby"), label: "Rugby" },
  { href: intentPath("watch", "cricket"), label: "Cricket" },
  { href: intentPath("watch", "motorsport"), label: "Motorsport" },
];

/**
 * Desktop Watch menu: series / competitions (CMS series + catalog aliases).
 * Labels stay short so the pop-out stays scannable.
 */
export const NAV_WATCH_SERIES: readonly NavSuggestion[] = [
  { href: intentPath("watch", "premier-league"), label: "Premier League" },
  { href: intentPath("watch", "six-nations"), label: "Six Nations" },
  { href: intentPath("watch", "united-rugby-championship"), label: "URC" },
  { href: intentPath("watch", "f1"), label: "Formula 1" },
  { href: intentPath("watch", "moto-gp"), label: "MotoGP" },
];

/** Desktop Watch menu: city venue hubs. */
export const NAV_WATCH_VENUES: readonly NavSuggestion[] = NAV_CITIES.map(
  (city) => ({ href: city.watchHref, label: city.name }),
);

/** Desktop Play menu: sports people pick to find a place to play. */
export const NAV_PLAY_SPORTS: readonly NavSuggestion[] = [
  { href: intentPath("play", "padel"), label: "Padel" },
  { href: intentPath("play", "golf"), label: "Golf" },
  { href: intentPath("play", "tennis"), label: "Tennis" },
  { href: intentPath("play", "squash"), label: "Squash" },
  { href: intentPath("play", "darts"), label: "Darts" },
  { href: intentPath("play", "pool"), label: "Pool" },
];

export type NavMenuGroup = {
  heading: string;
  links: readonly NavSuggestion[];
};

/** Pop-out groups for desktop header items that have suggestions. */
export function primaryNavMenuGroups(
  id: PrimaryNavItem["id"],
): readonly NavMenuGroup[] {
  if (id === "watch") {
    return [
      { heading: "Sports", links: NAV_WATCH_SPORTS },
      { heading: "Series", links: NAV_WATCH_SERIES },
      { heading: "Venues", links: NAV_WATCH_VENUES },
    ];
  }
  if (id === "play") {
    return [{ heading: "Sports", links: NAV_PLAY_SPORTS }];
  }
  return [];
}

/** Which section a path belongs to, for the mobile menu's selected state. */
export function activePrimaryNav(
  pathname: string,
  search = "",
): PrimaryNavItem["id"] | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/watch" || path.startsWith("/watch/")) return "watch";
  if (path === "/play" || path.startsWith("/play/")) return "play";
  if (path === "/events" || path.startsWith("/events/")) return "events";
  if (path === "/guides" || path.startsWith("/guides/")) return "guides";
  if (path === "/venues") {
    return new URLSearchParams(search).get("intent") === "watch" ? "watch" : "play";
  }
  return null;
}
