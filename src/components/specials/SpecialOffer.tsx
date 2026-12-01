import { ReserveLink } from "@/components/specials/ReserveLink";
import type { PageType } from "@/lib/analytics/track";
import { isRemoteVenuePhoto } from "@/lib/venues/photo";
import Image from "next/image";

const LIGHT_BUTTON =
  "inline-flex min-h-11 w-full items-center justify-center rounded-full bg-zinc-950 px-4 text-center text-sm font-semibold text-white transition-colors hover:bg-zinc-800";
const DARK_BUTTON =
  "inline-flex min-h-11 w-full items-center justify-center rounded-full bg-emerald-400 px-4 text-center text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-300";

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
        light
          ? "rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
          : "rounded-2xl border border-white/10 bg-[#141814] p-4"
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
              sizes="(max-width: 640px) 80vw, 20rem"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
      ) : null}
      {heading ? (
        <p className={light ? "font-semibold text-zinc-950" : "font-semibold text-white"}>
          {heading}
        </p>
      ) : null}
      {detail ? (
        <p className={light ? "mt-1 text-sm leading-relaxed text-zinc-700" : "mt-1 text-sm leading-relaxed text-zinc-300"}>
          {detail}
        </p>
      ) : null}
      {href ? (
        <div className={heading || detail ? "mt-3" : ""}>
          <ReserveLink
            href={href}
            pageType={pageType}
            slug={slug}
            sport={sport}
            className={light ? LIGHT_BUTTON : DARK_BUTTON}
          />
        </div>
      ) : null}
    </div>
  );
}
