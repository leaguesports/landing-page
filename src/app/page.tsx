import {
  HomeLanding,
  PLAY_TILE_SPORTS,
  type HomeGuideCard,
} from "@/components/home/HomeLanding";
import { buildHomeJsonLd } from "@/lib/home/homeJsonLd";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import { getUpcomingFixtures } from "@/services/events";
import {
  getFeaturedHomeVenues,
  getHomeStats,
  getSportPhotos,
} from "@/services/venueHub";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { guideHref, isGuideSlug } from "@/lib/guides/slugs";
import { getTopGuides, Guide } from "./guides/[[...route]]/actions";

/** Same production fallback as root metadataBase — never VERCEL_URL. */
const CANONICAL_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://leaguesports.co.za";

export const metadata: Metadata = {
  title: {
    absolute: "LeagueSports | Where to watch and play sport in South Africa",
  },
  description:
    "Find where to watch the game and places to play — sports bars, fan zones, courts and clubs across South Africa.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "LeagueSports | Where to watch and play sport in South Africa",
    description:
      "Sports bars to watch the game and courts and clubs to play, across South Africa.",
    url: "/",
    siteName: "LeagueSports",
    locale: "en_ZA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LeagueSports | Where to watch and play sport in South Africa",
    description:
      "Sports bars to watch the game and courts and clubs to play, across South Africa.",
  },
  keywords: [
    "sports venues South Africa",
    "where to watch soccer",
    "padel courts Cape Town",
    "sports bars Johannesburg",
    "darts bar Cape Town",
    "pool table near me",
    "bowling Johannesburg",
    "indoor golf Cape Town",
    "sim racing South Africa",
    "LeagueSports",
  ],
};

function guideIntentLabel(guide: Guide): string | null {
  const haystack = [guide.slug, guide.title]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const playHit =
    /\b(play|court|courts|course|courses|padel|golf|tennis|book)\b/.test(
      haystack,
    );
  const watchHit = /\b(watch|screening|fixture|broadcast|bars?)\b/.test(
    haystack,
  );
  if (watchHit) return "Watch";
  if (playHit) return "Play";
  return null;
}

function toHomeGuideCard(guide: Guide): HomeGuideCard | null {
  if (!isGuideSlug(guide.slug)) return null;
  return {
    id: guide._id,
    href: guideHref(guide.slug),
    title: guide.title,
    label: guideIntentLabel(guide),
    imageUrl: safeSanityImageUrl(guide.mainImage) ?? null,
  };
}

async function MarketingHome() {
  const [topGuides, upcomingFixtures, featuredVenues, sportPhotos, stats] =
    await Promise.all([
      getTopGuides(),
      getUpcomingFixtures({ limit: 24 }),
      getFeaturedHomeVenues(),
      getSportPhotos(PLAY_TILE_SPORTS.map((sport) => sport.slug)),
      getHomeStats(),
    ]);

  const jsonLd = buildHomeJsonLd(CANONICAL_SITE_URL);
  const guides = topGuides
    .map(toHomeGuideCard)
    .filter((guide): guide is HomeGuideCard => guide !== null);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeLanding
        fixtures={upcomingFixtures}
        venues={featuredVenues}
        guides={guides}
        sportPhotos={sportPhotos}
        stats={stats}
      />
    </>
  );
}

// Sitemap (Dec 2026): everyone gets the same home. A personalised signed-in
// home comes later; HomeDashboard is no longer routed.
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const tabParam = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  if (tabParam?.trim().toLowerCase() === "play") {
    redirect("/play");
  }

  return <MarketingHome />;
}
