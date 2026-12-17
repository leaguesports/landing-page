import { ConversionCtaLink } from "@/components/conversion/CtaPair";
import type { PageType } from "@/lib/analytics/track";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import { ChevronDown, MapPin } from "lucide-react";
import Image from "next/image";
import { VenuePhotoFallback } from "@/components/decor/VenuePhotoFallback";

/**
 * Text-first venue row shared by the Joburg guide and `/watch/{sport}/{city}`.
 *
 * `guide` keeps the hook, More accordion, and h2 from GuideVenueCard.
 * `watch-hub` is the dense Fanzo row: thumb, name, suburb · distance,
 * showing chip, watch cues, one-line hook, filled Open venue.
 * No phone, address, or booking on the row.
 *
 * `guide` is a photo-led kit card: rank badge, venue photo (or the patterned
 * fallback), kit name, hook, Best for line, and a black Open venue button.
 */
export function VenueListCard({
  variant,
  name,
  suburb,
  slug,
  photoSrc,
  hook,
  blurb = [],
  bestFor,
  anchorId,
  meta,
  placeLine,
  showing,
  cues = [],
  matrix,
  sport,
  city,
  pageSlug,
  pageType,
  quietSelected = false,
  rank,
}: {
  variant: "guide" | "watch-hub";
  name: string;
  suburb: string;
  slug: string | null;
  initial: string;
  photoSrc?: string | null;
  hook?: string | null;
  blurb?: string[];
  bestFor?: string | null;
  anchorId?: string | null;
  meta?: string | null;
  /** Suburb · distance. Watch hub only. */
  placeLine?: string | null;
  /** Showing-now chip. Watch hub only. Omitted when null. */
  showing?: string | null;
  /** Watch cues, already capped. Watch hub only. */
  cues?: readonly string[];
  matrix: CtaMatrix;
  sport: string | null;
  city: string | null;
  pageSlug: string;
  pageType: Extract<PageType, "guide" | "watch_city_sport">;
  /** Quiet edge when this row is inside a selected fixture filter. */
  quietSelected?: boolean;
  /** 1-based position in a guide list. Guide only. */
  rank?: number;
}) {
  if (variant === "watch-hub") {
    const line = placeLine?.trim() || suburb.trim();
    const cueLine = cues.filter(Boolean).slice(0, 4).join(" · ");
    const photo = photoSrc?.trim() ?? "";
    return (
      <article
        className="group relative flex flex-row items-start gap-3 md:flex-col md:gap-0"
        data-venue-list-card="watch-hub"
        data-watch-venue-card={slug ?? ""}
        data-watch-venue-selected={quietSelected ? "" : undefined}
        data-suburb={suburb}
      >
        <div
          className={`relative aspect-square w-28 shrink-0 overflow-hidden rounded-2xl bg-zinc-100 md:aspect-[4/3] md:w-full md:rounded-3xl ${
            quietSelected ? "ring-2 ring-emerald-500 ring-offset-2" : ""
          }`}
        >
          {photo.startsWith("https://") ? (
            <Image
              src={photo}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 112px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <VenuePhotoFallback name={name} />
          )}
          {showing ? (
            <span className="absolute bottom-3 left-3 hidden max-w-[calc(100%-1.5rem)] truncate rounded-full bg-[var(--color-brand)] px-2.5 py-1 text-xs font-black text-zinc-950 uppercase italic shadow-sm md:block">
              {showing}
            </span>
          ) : null}
        </div>
        <div className="min-w-0 flex-1 pt-0.5 md:pt-3">
          {showing ? (
            <p className="mb-1 truncate text-xs font-semibold text-emerald-800 md:hidden">
              {showing}
            </p>
          ) : null}
          <h3 className="text-base leading-snug font-black text-zinc-950 group-hover:underline sm:text-lg">
            {name}
          </h3>
          {line ? (
            <p className="mt-1 flex items-center gap-1 text-sm text-zinc-500">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{line}</span>
            </p>
          ) : null}
          {hook ? (
            <p className="mt-1 line-clamp-2 text-sm text-zinc-700">{hook}</p>
          ) : null}
          {cueLine ? (
            <p className="mt-1 truncate text-xs text-zinc-500">{cueLine}</p>
          ) : null}
          {!cueLine && !hook && meta ? (
            <p className="mt-1 truncate text-xs text-zinc-500">{meta}</p>
          ) : null}
        </div>
        {slug ? (
          <div
            data-cta-slot="inline"
            data-cta-id="open_venue"
            data-page-type={pageType}
          >
            <ConversionCtaLink
              cta={{
                id: "open_venue",
                label: `Open ${name}`,
                href: `/venues/${slug}`,
              }}
              matrix={matrix}
              slot="inline"
              tone="watch"
              variant="primary"
              sport={sport}
              city={city}
              slug={pageSlug}
              className="absolute inset-0 z-10 overflow-hidden rounded-2xl text-[0px] text-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2"
            />
          </div>
        ) : null}
      </article>
    );
  }

  const hasMore = blurb.length > 0;
  const photo = photoSrc?.trim() ?? "";

  return (
    <article
      id={anchorId ?? undefined}
      className="group relative flex scroll-mt-28 flex-col overflow-hidden rounded-3xl bg-[#f3f5f2]"
      data-venue-list-card="guide"
      data-guide-venue-card={slug ?? ""}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0b0f0c]">
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <VenuePhotoFallback name={name} />
        )}
        {typeof rank === "number" ? (
          <span className="absolute top-0 left-0 flex h-14 min-w-14 items-center justify-center rounded-br-2xl bg-[var(--color-brand)] px-3 font-display text-3xl font-black text-[#0b0f0c] italic tabular-nums">
            {String(rank).padStart(2, "0")}
          </span>
        ) : null}
        {suburb ? (
          <span className="absolute bottom-3 left-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1 truncate rounded-full bg-[#0b0f0c] px-3 py-1 text-xs font-black text-white uppercase italic">
            <MapPin
              className="h-3 w-3 shrink-0 text-[var(--color-brand)]"
              aria-hidden
            />
            {suburb}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="font-display text-2xl leading-[0.95] font-black tracking-[-0.03em] text-zinc-950 uppercase italic sm:text-3xl">
          {name}
        </h2>
        {hook ? (
          <p className="mt-3 text-base font-semibold text-zinc-700">{hook}</p>
        ) : null}
        {bestFor ? (
          <p className="mt-3 text-sm text-zinc-600">
            <span className="mr-1.5 rounded-full bg-[#0b0f0c] px-2 py-0.5 text-[11px] font-black text-[var(--color-brand)] uppercase italic">
              Best for
            </span>
            {bestFor}
          </p>
        ) : null}
        {hasMore ? (
          <details className="group/more mt-3">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-black text-zinc-950 uppercase italic marker:content-none [&::-webkit-details-marker]:hidden">
              More
              <ChevronDown
                className="h-4 w-4 transition-transform group-open/more:rotate-180"
                aria-hidden
              />
            </summary>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-600">
              {blurb.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </details>
        ) : null}
        {slug ? (
          <div
            className="mt-auto pt-5"
            data-cta-slot="inline"
            data-page-type={pageType}
          >
            <ConversionCtaLink
              cta={{
                id: "open_venue",
                label: "Open venue →",
                href: `/venues/${slug}`,
              }}
              matrix={matrix}
              slot="inline"
              tone="watch"
              variant="primary"
              sport={sport}
              city={city}
              slug={pageSlug}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#0b0f0c] px-5 text-sm font-black text-white uppercase italic transition-colors hover:bg-[var(--color-brand)] hover:text-[#0b0f0c]"
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
