import { eventsListCopy } from "../events/scope.ts";
import {
  intentBrowseDescription,
  intentLandingDescription,
} from "../intent/copy.ts";
import { intentPath, type IntentKind } from "../intent/paths.ts";

export type Sitelink = {
  href: string;
  /** Short label Google can reuse as a sitelink title. */
  title: string;
  /** Matches the destination page's meta description. */
  description: string;
};

function sportHub(intent: IntentKind, slug: string, title: string): Sitelink {
  return {
    href: intentPath(intent, slug),
    title,
    description: intentBrowseDescription(intent, title),
  };
}

const PLAY_LINK: Sitelink = {
  href: "/play",
  title: "Play",
  description: intentLandingDescription("play"),
};

const ABOUT_LINK: Sitelink = {
  href: "/about",
  title: "About",
  description:
    "Why LeagueSports exists: from finding venues as a sports fan in Germany to building something for South Africa.",
};

const PLAY_SPORT_LINKS: readonly Sitelink[] = [
  sportHub("play", "padel", "Padel"),
  sportHub("play", "golf", "Golf"),
  sportHub("play", "tennis", "Tennis"),
  sportHub("play", "squash", "Squash"),
];

const WATCH_SPORT_LINKS: readonly Sitelink[] = [
  sportHub("watch", "soccer", "Soccer"),
  sportHub("watch", "rugby", "Rugby"),
  sportHub("watch", "cricket", "Cricket"),
  sportHub("watch", "motorsport", "Motorsport"),
];

/**
 * Short, repeated site anchors Google can reuse as brand sitelinks.
 * Watch sports from this list are linked in the footer.
 */
export const HEADER_SITELINKS: readonly Sitelink[] = [
  ...WATCH_SPORT_LINKS,
  PLAY_LINK,
  ABOUT_LINK,
];

export const SITEMAP_PAGE_LINK: Sitelink = {
  href: "/site-map",
  title: "Site Map",
  description: "Sports, venues, fixtures, and guides on LeagueSports.",
};

export type SitemapSection = {
  heading: string;
  links: readonly Sitelink[];
};

/** HTML site map. Titles stay short so they can become sitelink labels. */
export function sitemapSections(): SitemapSection[] {
  return [
    {
      heading: "Watch",
      links: [
        {
          href: "/watch",
          title: "Watch",
          description: intentLandingDescription("watch"),
        },
        ...WATCH_SPORT_LINKS,
      ],
    },
    {
      heading: "Play",
      links: [PLAY_LINK, ...PLAY_SPORT_LINKS],
    },
    {
      heading: "Explore",
      links: [
        {
          href: "/events",
          title: "Events",
          description: eventsListCopy({}).description,
        },
        {
          href: "/guides",
          title: "Guides",
          description: "Local tips for fans and players across South Africa.",
        },
        {
          href: "/claim",
          title: "For venues",
          description:
            "Claim your free listing to keep screenings, specials and details up to date.",
        },
        ABOUT_LINK,
      ],
    },
  ];
}
