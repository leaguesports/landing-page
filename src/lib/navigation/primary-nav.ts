import { intentOrDirectoryHref, intentPath } from "../intent/paths.ts";

export type PrimaryNavItem = {
  id: "watch" | "play" | "cities" | "guides";
  label: string;
  href: string;
};

/** Play is a venue finder: it lists places to play, not the scoring tools. */
export const PLAY_FINDER_HREF = "/venues?intent=play";

export const PRIMARY_NAV: readonly PrimaryNavItem[] = [
  { id: "watch", label: "Watch", href: intentPath("watch") },
  { id: "play", label: "Play", href: PLAY_FINDER_HREF },
  { id: "cities", label: "Cities", href: "/venues" },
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

export type MobileTab = {
  id: "watch" | "play" | "venues" | "guides";
  label: string;
  href: string;
};

export const MOBILE_TABS: readonly MobileTab[] = [
  { id: "watch", label: "Watch", href: intentPath("watch") },
  { id: "play", label: "Play", href: PLAY_FINDER_HREF },
  { id: "venues", label: "Venues", href: "/venues" },
  { id: "guides", label: "Guides", href: "/guides" },
];

/** Which tab a path belongs to, for the mobile tab bar's selected state. */
export function activeMobileTab(
  pathname: string,
  search = "",
): MobileTab["id"] | null {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/watch" || path.startsWith("/watch/") || path.startsWith("/fixtures")) {
    return "watch";
  }
  if (path === "/guides" || path.startsWith("/guides/")) return "guides";
  if (path === "/venues" || path.startsWith("/venues/")) {
    return new URLSearchParams(search).get("intent") === "play" ? "play" : "venues";
  }
  if (path.startsWith("/play/")) return "play";
  return null;
}
