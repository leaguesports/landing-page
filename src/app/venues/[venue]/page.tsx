import { missingObjectOgTitle } from "@/lib/conversion/deep-links";
import { sanityImageUrl } from "@/lib/venues/photo";
import {
  venueDocumentTitle,
  venueProfileDescription,
  venueProfileKeywords,
  venueProfileKind,
} from "@/lib/venues/profile-seo";
import { metadataTitle } from "@/lib/seo/document-title";
import { loadEventKickoffs } from "@/lib/venues/event-kickoffs";
import {
  buildWatchVenueWeek,
  screeningListingDays,
} from "@/lib/venues/watch-week";
import { ensureVenueFromCms } from "@/lib/venues/appVenueApi";
import { currentSpecialsForVenue } from "@/lib/specials/match";
import { getUpcomingFixtures } from "@/services/events";
import { loadSpecials } from "@/services/specials";
import {
  getVenueBySlug,
  resolveVenueImage,
  type VenueDetail,
} from "@/services/venues";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { after } from "next/server";
import { DeepLinkRecovery } from "@/components/conversion/DeepLinkRecovery";
import { buildVenueJsonLd } from "./_components/venueJsonLd";
import { VenueProfile } from "./_components/VenueProfile";

type Props = {
  params: Promise<{ venue: string }>;
};

function getBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://leaguesports.co.za";
}

function venueOgImageUrl(
  venue: Pick<VenueDetail, "hero_image" | "sports">,
): string | undefined {
  return sanityImageUrl(resolveVenueImage(venue), { width: 1200, height: 630 });
}

function buildMapsUrl(venue: VenueDetail): string {
  const query = [
    venue.name,
    venue.address.street,
    venue.address.suburb,
    venue.address.city,
  ]
    .filter(Boolean)
    .join(", ");

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query || venue.name)}`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ venue: string }>;
}): Promise<Metadata> {
  const { venue: slug } = await params;
  const venue = await getVenueBySlug(slug);
  if (!venue) {
    return {
      title: missingObjectOgTitle("venue", slug),
      robots: { index: false, follow: false },
    };
  }

  const title = venueDocumentTitle(venue);
  const description = venueProfileDescription(venue);
  const canonicalUrl = `${getBaseUrl()}/venues/${venue.slug}`;
  const ogImage = venueOgImageUrl(venue);

  return {
    title: metadataTitle(title),
    description,
    keywords: venueProfileKeywords(venue),
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "LeagueSports",
      type: "website",
      locale: "en_ZA",
      ...(ogImage
        ? {
            images: [
              { url: ogImage, width: 1200, height: 630, alt: venue.name },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    alternates: { canonical: canonicalUrl },
    robots: { index: true, follow: true },
  };
}

export default async function VenuePage({ params }: Props) {
  const { venue: venueSlug } = await params;
  const venue = await getVenueBySlug(venueSlug);
  if (!venue) {
    return (
      <div className="min-h-screen bg-white text-zinc-950">
        <DeepLinkRecovery kind="venue" objectName={venueSlug} />
      </div>
    );
  }

  const cookie = (await cookies()).toString();
  after(() =>
    ensureVenueFromCms(
      { cmsId: venue._id, name: venue.name, slug: venue.slug },
      { cookie },
    ),
  );

  const kind = venueProfileKind(venue);
  const mapsSearchUrl = buildMapsUrl(venue);
  const pageUrl = `${getBaseUrl()}/venues/${venue.slug}`;
  const showWatch = kind === "watch" || kind === "hybrid";

  const specialsPromise = loadSpecials();
  const week = showWatch
    ? await (async () => {
        const days = screeningListingDays(venue.upcoming_screenings);
        const [fixtures, events] = await Promise.all([
          getUpcomingFixtures({ limit: 48 }),
          loadEventKickoffs(days),
        ]);
        return buildWatchVenueWeek({ venue, fixtures, events });
      })()
    : null;
  const specials = currentSpecialsForVenue(
    await specialsPromise,
    venue.slug,
    new Date(),
  );

  return (
    <VenueProfile
      venue={venue}
      mapsUrl={mapsSearchUrl}
      jsonLd={buildVenueJsonLd(venue, pageUrl)}
      week={week}
      specials={specials}
    />
  );
}
