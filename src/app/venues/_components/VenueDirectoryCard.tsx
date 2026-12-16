import { venueCardFeatures } from "@/lib/venues/card-features";
import { formatFixtureWhen } from "@/lib/sports/events-feed";
import type { VenueScreeningDisplay } from "@/lib/sports/events-path";
import { isRemoteVenuePhoto, venuePhotoUrl } from "@/lib/venues/photo";
import type { Venue } from "@/services/venues";
import { CalendarDays, MapPin, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

function venuePlaceLine(venue: Venue): string {
  return [venue.address.suburb, venue.address.city].filter(Boolean).join(", ");
}

function venueSportLabels(venue: Venue, intent: string | null): string[] {
  const play = venue.sports.map((item) => item.name).filter(Boolean);
  const watch = venue.broadcasts.map((item) => item.name).filter(Boolean);
  const names =
    intent === "play" ? play : intent === "watch" ? watch : [...watch, ...play];
  return [...new Set(names)].slice(0, 4);
}

export function VenueDirectoryCard({
  venue,
  intent,
  nextScreening = null,
  embedded = false,
}: {
  venue: Venue;
  intent: string | null;
  nextScreening?: VenueScreeningDisplay | null;
  /** Drop outer chrome when a parent already frames the card (e.g. hub CTA). */
  embedded?: boolean;
}) {
  const imageSrc = venuePhotoUrl(venue, { width: 800, height: 480 });
  const place = venuePlaceLine(venue);
  const sports = venueSportLabels(venue, intent);
  const when = nextScreening ? formatFixtureWhen(nextScreening.startsAt) : null;

  const features = venueCardFeatures(venue, {
    supportsWatch: intent !== "play",
  });

  return (
    <Link
      href={`/venues/${venue.slug}`}
      className={
        embedded
          ? "group flex flex-col"
          : "group flex flex-row items-start gap-3 md:flex-col md:gap-0"
      }
    >
      <div
        className={`relative overflow-hidden bg-zinc-100 ${
          embedded
            ? "aspect-[4/3]"
            : "aspect-square w-28 shrink-0 rounded-xl md:aspect-[4/3] md:w-full md:rounded-2xl"
        }`}
      >
        {isRemoteVenuePhoto(imageSrc) ? (
          <Image
            src={imageSrc}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 112px"
          />
        ) : (
          // Same-origin SVG placeholder — next/image does not optimize SVG.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="absolute inset-0 h-full w-full object-cover"
            src={imageSrc}
            alt=""
          />
        )}
        {typeof venue.rating === "number" ? (
          <span className="absolute top-1.5 right-1.5 inline-flex md:top-3 md:right-3 items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-zinc-950 shadow-sm">
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              aria-hidden
            />
            {venue.rating.toFixed(1)}
          </span>
        ) : null}
      </div>
      <div
        className={`flex min-w-0 flex-1 flex-col ${embedded ? "px-5 pt-4" : "pt-0.5 md:pt-3"}`}
      >
        <h2 className="text-base leading-snug font-semibold text-zinc-950 group-hover:underline sm:text-lg">
          {venue.name}
        </h2>
        {place ? (
          <p className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="truncate">{place}</span>
          </p>
        ) : null}
        {sports.length > 0 ? (
          <p className="mt-1 truncate text-sm text-zinc-700">
            {sports.join(" · ")}
          </p>
        ) : null}
        {intent === "watch" && nextScreening ? (
          <p className="mt-2 inline-flex items-start gap-1.5 text-sm font-medium text-emerald-800">
            <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              {nextScreening.title}
              {when ? ` · ${when}` : ""}
            </span>
          </p>
        ) : null}
        {features.length > 0 ? (
          <p className="mt-1 truncate text-xs text-zinc-500">
            {features.join(" · ")}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
