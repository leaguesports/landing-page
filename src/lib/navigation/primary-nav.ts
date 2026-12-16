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
