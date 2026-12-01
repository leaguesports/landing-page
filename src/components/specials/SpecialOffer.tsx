import { ReserveLink } from "@/components/specials/ReserveLink";
import { RESERVE_BUTTON_DARK, RESERVE_BUTTON_LIGHT } from "@/components/specials/reserve-styles";
import type { PageType } from "@/lib/analytics/track";
import { isRemoteVenuePhoto } from "@/lib/venues/photo";
import Image from "next/image";

/**
 * Special copy plus a compact Reserve footer.
 * `embedded` drops the outer card so it can sit inside a venue card.
 */
export function SpecialOffer({
  title,
  offer,
  imageUrl,
  imageAlt,
  href,
  pageType,
  slug,
  sport,
  surface,
  venueName,
  embedded = false,
}: {
  title: string;
  offer: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  href?: string | null;
  pageType: PageType;
  slug?: string | null;
  sport?: string | null;
  surface: "light" | "dark";
  venueName: string;
  embedded?: boolean;
}) {
  const heading = title.trim();
  const detail = offer.trim();
  const photo = imageUrl?.trim() ?? "";
  if (!heading && !detail && !href) return null;
  const light = surface === "light";
  const alt = imageAlt?.trim() || heading || "Venue special";

  return (
    <div
      className={
        embedded
          ? "flex flex-col"
          : light
            ? "flex flex-col rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
            : "flex flex-col rounded-2xl border border-white/10 bg-[#141814] p-4"
      }
    >
      {photo ? (
        <div className="relative mb-3 aspect-[16/9] overflow-hidden rounded-xl bg-zinc-900">
          {isRemoteVenuePhoto(photo) ? (
            <Image
              src={photo}
              alt={alt}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 46vw, 20rem"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
      ) : null}
      {heading ? (
        <p className={light && !embedded ? "font-semibold text-zinc-950" : "font-semibold text-white"}>
          {heading}
        </p>
      ) : null}
      {detail ? (
        <p
          className={
            light && !embedded
              ? "mt-1 text-sm leading-relaxed text-zinc-700"
              : "mt-1 text-sm leading-relaxed text-zinc-300"
          }
        >
          {detail}
        </p>
      ) : null}
      {href ? (
        <div className="mt-auto pt-3">
          <ReserveLink
            href={href}
            pageType={pageType}
            slug={slug}
            sport={sport}
            venueName={venueName}
            className={light ? RESERVE_BUTTON_LIGHT : RESERVE_BUTTON_DARK}
          />
        </div>
      ) : null}
    </div>
  );
}
