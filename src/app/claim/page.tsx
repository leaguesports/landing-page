import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, MapPin, Tag, Tv } from "lucide-react";
import { venuePhotoUrl } from "@/lib/venues/photo";
import { getVenueBySlug } from "@/services/venues";
import { ClaimForm } from "./_components/ClaimForm";

export const metadata: Metadata = {
  title: "Claim your venue",
  description:
    "Claim your LeagueSports venue listing for free to update match schedules and take direct bookings.",
  robots: { index: false, follow: false },
};

type Props = {
  searchParams: Promise<{ venue?: string }>;
};

function resolveThumbnail(
  venue: NonNullable<Awaited<ReturnType<typeof getVenueBySlug>>>,
) {
  return venuePhotoUrl(venue, { width: 640, height: 360 });
}

export default async function ClaimVenuePage({ searchParams }: Props) {
  const { venue: venueSlug } = await searchParams;
  const slug = venueSlug?.trim() || "";
  const venue = slug ? await getVenueBySlug(slug) : null;
  const thumbnail = venue ? resolveThumbnail(venue) : null;

  const place = venue
    ? [venue.address.suburb, venue.address.city].filter(Boolean).join(", ")
    : "";

  return (
    <div className="bg-white text-zinc-950">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_28rem] lg:gap-16 lg:px-8">
        <section>
          <p className="text-xs font-semibold tracking-[0.12em] text-emerald-800 uppercase">
            For venues
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] text-zinc-950 sm:text-6xl">
            Get found by fans on match day
          </h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-zinc-600">
            Claim your free listing to keep your screenings, specials and
            details up to date.
          </p>
          <ul className="mt-10 space-y-6">
            {CLAIM_PERKS.map((perk) => (
              <li key={perk.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand)] text-zinc-950">
                  <perk.icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold text-zinc-950">
                    {perk.title}
                  </span>
                  <span className="mt-1 block text-zinc-600">{perk.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:pt-2">
          {venue ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4 rounded-2xl border border-zinc-200 p-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                  {thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbnail}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-zinc-500">Claiming</p>
                  <h2 className="truncate font-semibold text-zinc-950">
                    {venue.name}
                  </h2>
                  {place ? (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-sm text-zinc-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {place}
                    </p>
                  ) : null}
                </div>
              </div>
              <ClaimForm
                venue={{
                  slug: venue.slug,
                  name: venue.name,
                  suburb: venue.address.suburb,
                  city: venue.address.city,
                  thumbnail,
                }}
              />
              <Link
                href={`/venues/${encodeURIComponent(venue.slug)}`}
                className="inline-flex text-sm font-medium text-zinc-600 underline underline-offset-2 hover:text-zinc-950"
              >
                Back to {venue.name}
              </Link>
            </div>
          ) : (
            <div className="rounded-3xl border border-zinc-200 p-6 sm:p-8">
              <h2 className="font-display text-2xl text-zinc-950">
                Find your venue
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {slug ? (
                  <>
                    We couldn&apos;t find{" "}
                    <span className="font-medium text-zinc-950">{slug}</span>.
                    Search for your venue by name, then tap Claim on its page.
                  </>
                ) : (
                  <>
                    Search for your venue by name, then tap Claim on its page.
                  </>
                )}
              </p>
              <form action="/venues" method="get" className="mt-5 flex gap-2">
                <label htmlFor="claim-venue-search" className="sr-only">
                  Venue name
                </label>
                <input
                  id="claim-venue-search"
                  name="q"
                  type="search"
                  placeholder="Venue name"
                  className="min-h-12 min-w-0 flex-1 rounded-full border border-zinc-300 px-4 text-[15px] text-zinc-950 outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:ring-2 focus:ring-zinc-950/10"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-12 items-center rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-zinc-800"
                >
                  Search
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const CLAIM_PERKS = [
  {
    icon: Tv,
    title: "Show fans what you're screening",
    body: "Your fixtures appear on every match page fans search for.",
  },
  {
    icon: Tag,
    title: "Promote your specials",
    body: "Add match-day deals and a Reserve button that goes straight to WhatsApp.",
  },
  {
    icon: BadgeCheck,
    title: "Free, and verified",
    body: "Claimed venues get a Verified badge. No fees, no contracts.",
  },
];
