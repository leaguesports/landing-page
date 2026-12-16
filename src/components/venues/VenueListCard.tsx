import { ConversionCtaLink } from "@/components/conversion/CtaPair";
import type { PageType } from "@/lib/analytics/track";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import { ChevronDown, MapPin } from "lucide-react";
import Image from "next/image";

/**
 * Text-first venue row shared by the Joburg guide and `/watch/{sport}/{city}`.
 *
 * `guide` keeps the hook, More accordion, and h2 from GuideVenueCard.
 * `watch-hub` is the dense Fanzo row: thumb, name, suburb · distance,
 * showing chip, watch cues, one-line hook, filled Open venue.
 * No phone, address, or booking on the row.
 *
 * Thumb stays 56px. A legal hero_image fills that slot; otherwise the quiet
 * initial mark. It does not become a hero panel or a map tile.
 */
export function VenueListCard({
  variant,
  name,
  suburb,
  slug,
  initial,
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
          className={`relative aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-100 md:aspect-[4/3] md:w-full md:rounded-2xl ${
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
          ) : photo ? (
            // Same-origin SVG placeholder; next/image does not optimise SVG.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photo}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center font-display text-5xl text-zinc-300"
            >
              {initial}
            </span>
          )}
          {showing ? (
            <span className="absolute bottom-3 left-3 hidden max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-zinc-950 shadow-sm md:block">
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
          <h3 className="text-base leading-snug font-semibold text-zinc-950 group-hover:underline sm:text-lg">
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

  const hasMore = blurb.length > 0 || Boolean(bestFor);

  return (
    <article
      id={anchorId ?? undefined}
      className="scroll-mt-28 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5"
      data-venue-list-card="guide"
      data-guide-venue-card={slug ?? ""}
    >
      <div className="flex items-start gap-3">
        <VenueListMark initial={initial} src={photoSrc} />
        <div className="min-w-0 flex-1">
          {suburb ? (
            <p className="mb-1.5 max-w-full">
              <span className="inline-block max-w-full truncate rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                {suburb}
              </span>
            </p>
          ) : null}
          <h2 className="font-display text-xl leading-none tracking-wide text-zinc-950 sm:text-2xl">
            {name}
          </h2>
        </div>
      </div>
      {hook ? (
        <p className="mt-3 text-sm leading-relaxed text-zinc-700 sm:text-base">
          {hook}
        </p>
      ) : null}
      {slug ? (
        <div className="mt-4" data-cta-slot="inline" data-page-type={pageType}>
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
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white transition-colors hover:bg-sky-400 hover:text-zinc-950"
          />
        </div>
      ) : null}
      {hasMore ? (
        <details className="group mt-3 border-t border-zinc-200 pt-2">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-zinc-700 marker:content-none [&::-webkit-details-marker]:hidden">
            More
            <ChevronDown
              className="h-4 w-4 transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-600">
            {blurb.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {bestFor ? (
              <p>
                <span className="font-semibold text-zinc-950">Best for: </span>
                {bestFor}
              </p>
            ) : null}
          </div>
        </details>
      ) : null}
    </article>
  );
}

function VenueListMark({
  initial,
  src,
}: {
  initial: string;
  src?: string | null;
}) {
  const photo = src?.trim() ?? "";
  if (photo) {
    return (
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-zinc-200">
        <Image src={photo} alt="" fill sizes="56px" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      className="guide-venue-mark flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-zinc-200"
      aria-hidden
    >
      <span className="font-display text-lg leading-none tracking-wide text-zinc-700">
        {initial}
      </span>
    </div>
  );
}
