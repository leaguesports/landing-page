import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import { isRemoteVenuePhoto } from "@/lib/venues/photo";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Clean photo card: picture first, then name, place and a one-line sport list. */
export function FeaturedVenueCard({
  venue,
  footer,
}: {
  venue: FeaturedHomeVenue;
  /** Special and Reserve sit under the card. Omitted when there is nothing to book. */
  footer?: ReactNode;
}) {
  const photo = venue.imageUrl.trim();
  const sports = venue.sports.map((sport) => sport.name).slice(0, 3);

  return (
    <article
      className="flex h-full w-full min-w-0 flex-col"
      data-featured-venue-card={venue.slug}
    >
      <Link
        href={`/venues/${venue.slug}`}
        className="group flex min-w-0 flex-1 flex-col"
      >
        <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-100">
          {photo && isRemoteVenuePhoto(photo) ? (
            <Image
              src={photo}
              alt={venue.imageAlt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 46vw, 20rem"
            />
          ) : photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt={venue.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : null}
        </span>
        <span className="mt-3 block min-w-0 text-base leading-snug font-semibold break-words text-zinc-950 group-hover:underline sm:text-lg">
          {venue.name}
        </span>
        {venue.place ? (
          <span className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{venue.place}</span>
          </span>
        ) : null}
        {sports.length > 0 ? (
          <span className="mt-1 block truncate text-sm text-zinc-700">
            {sports.join(" · ")}
          </span>
        ) : null}
      </Link>
      {footer ? <div className="mt-3">{footer}</div> : null}
    </article>
  );
}
