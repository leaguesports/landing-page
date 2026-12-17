import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import type { GuideVenueCardEntry } from "@/lib/guides/venueCards";
import type { GuideVenueMedia } from "@/lib/guides/venueMedia";
import { GuideVenueCard } from "./GuideVenueCard";

export function GuideVenueCardList({
  venues,
  media,
  sport,
  matrix,
  pageSlug,
}: {
  venues: GuideVenueCardEntry[];
  sport: string | null;
  matrix: CtaMatrix;
  pageSlug: string;
  media: Map<string, GuideVenueMedia>;
}) {
  return (
    <div
      id="venues"
      className="my-12 scroll-mt-28 space-y-14"
      data-guide-venue-list=""
    >
      {venues.map((venue, index) => (
        <GuideVenueCard
          key={venue.key}
          venue={venue}
          media={venue.slug ? (media.get(venue.slug) ?? null) : null}
          sport={sport}
          matrix={matrix}
          pageSlug={pageSlug}
          rank={index + 1}
        />
      ))}
    </div>
  );
}
