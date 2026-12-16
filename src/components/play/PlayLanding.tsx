import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { TrackedCtaLink } from "@/components/conversion/TrackedCtaLink";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import {
  GuideCards,
  Pill,
  Scoreboard,
  SectionHead,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import { VenueDirectoryCard } from "@/app/venues/_components/VenueDirectoryCard";
import { VenueHubFavouritesSlot } from "@/app/venues/_components/VenueHubFavouritesSlot";
import { VenueHubDirectories } from "@/app/venues/_components/VenueHubSections";
import { getTopGuides } from "@/app/guides/[[...route]]/actions";
import { jerseyNumber } from "@/lib/follow/follow-pages";
import { guideHref, isGuideSlug } from "@/lib/guides/slugs";
import { NAV_CITIES } from "@/lib/navigation/primary-nav";
import { safeSanityImageUrl } from "@/lib/sanity-image";
import { venuePhotoUrl } from "@/lib/venues/photo";
import { venueFinderSports, venueHubDirectoryLinks } from "@/lib/venues/hub";
import {
  getHomeStats,
  getPlaySportCounts,
  getRecommendedVenues,
  getSportPhotos,
} from "@/services/venueHub";
import { VENUE_PLACEHOLDER_IMAGE, type VenueDetail } from "@/services/venues";

const pop = "#ff4d2e";
const PLAY_GUIDE =
  /padel|golf|tennis|squash|court|four-ball|karting|bowling|darts|squad|five-a-side/i;
const PHOTO_TILES = 4;

async function safe<T>(label: string, run: () => Promise<T>, fallback: T) {
  try {
    return await run();
  } catch (error) {
    console.error(`[play-landing] ${label} failed`, error);
    return fallback;
  }
}

/** /play: the sporty "home kit" landing for finding somewhere to play. */
export async function PlayLanding() {
  const allSports = venueFinderSports("play");
  const slugs = allSports.map((s) => s.slug);
  const [counts, photos, pool, stats, guides] = await Promise.all([
    safe("counts", () => getPlaySportCounts(slugs), {}),
    safe("photos", () => getSportPhotos(slugs), {}),
    safe(
      "venues",
      () => getRecommendedVenues({ locationSlug: null, limit: 60 }),
      [] as VenueDetail[],
    ),
    safe("stats", () => getHomeStats(), null),
    safe("guides", () => getTopGuides(12), []),
  ]);

  // Sport photo from the CMS, else a photo of a venue that offers it.
  const usedPhotos = new Set(Object.values(photos));
  const venuePhoto = (slug: string) => {
    for (const venue of pool) {
      if (!venue.sports.some((sp) => sp.slug === slug)) continue;
      const url = venuePhotoUrl(venue, { width: 800, height: 1000 });
      if (url === VENUE_PLACEHOLDER_IMAGE || usedPhotos.has(url)) continue;
      usedPhotos.add(url);
      return url;
    }
    return null;
  };
  const sports = allSports
    .map((s, i) => ({
      ...s,
      venues: counts[s.slug] ?? 0,
      photo: photos[s.slug] ?? venuePhoto(s.slug),
      i,
    }))
    .filter((s) => s.venues > 0 || Object.keys(counts).length === 0)
    .sort((a, b) => b.venues - a.venues || a.i - b.i);
  const photoTiles = sports.slice(0, PHOTO_TILES);
  const moreTiles = sports.slice(PHOTO_TILES);
  const lead = photoTiles.find((s) => s.photo) ?? photoTiles[0] ?? null;

  const venues = pool.filter((v) => v.sports.length > 0).slice(0, 6);
  const playGuides = guides
    .filter((g) => isGuideSlug(g.slug))
    .map((g, i) => ({
      g,
      i,
      hit: PLAY_GUIDE.test(
        `${g.title.replace(/ \| LeagueSports$/, "")} ${g.slug}`,
      ),
    }))
    .sort((a, b) => Number(b.hit) - Number(a.hit) || a.i - b.i)
    .slice(0, 3)
    .map(({ g }) => ({
      id: g._id,
      title: g.title.replace(/ \| LeagueSports$/, ""),
      href: guideHref(g.slug),
      imageUrl: safeSanityImageUrl(g.mainImage) ?? null,
    }));

  return (
    <div style={{ background: k.bg, color: k.ink }} className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <IconPattern
          color={k.ink}
          opacity={0.05}
          className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
        />
        <Confetti
          colors={[k.main, pop, k.ink]}
          count={10}
          seed={8}
          className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
        />
        <div
          className={`${wrap} relative grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-14 lg:pb-20`}
        >
          <div className="relative z-10">
            <Pill>Play</Pill>
            <h1
              className={`${kitType} mt-5 text-[4.2rem] leading-[0.82] sm:text-[8rem]`}
            >
              Your
              <br />
              <span className="relative inline-block px-3">
                <span
                  className="absolute inset-x-0 top-[12%] bottom-[8%] rounded-lg"
                  style={{ background: k.main }}
                />
                <span className="relative">move.</span>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg font-semibold opacity-80">
              Padel courts, golf clubs, tennis, squash and more. Find somewhere
              to play near you, anywhere in South Africa.
            </p>
            <div className="mt-7">
              <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                Pick your city
              </span>
              <ul className="mt-3 flex flex-wrap gap-2">
                {NAV_CITIES.map((c, i) => (
                  <li key={c.slug}>
                    <TrackedCtaLink
                      href={c.playHref}
                      ctaId="pick_city"
                      pageType="other"
                      slot="hero"
                      city={c.slug}
                      className="inline-flex min-h-11 -skew-x-12 items-center rounded-md px-4 transition-transform hover:-translate-y-0.5"
                      style={{
                        background: i === 0 ? k.main : k.alt,
                        color: i === 0 ? k.ink : k.altInk,
                      }}
                    >
                      <span className="inline-block skew-x-12 font-black uppercase italic">
                        {c.name}
                      </span>
                    </TrackedCtaLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative">
            <Dots
              color={k.ink}
              className="-top-8 -left-8 h-32 w-40 opacity-25"
            />
            <div
              className="absolute top-5 -right-5 bottom-[-1.25rem] left-5 overflow-hidden rounded-[1.75rem]"
              style={{ background: k.main }}
            >
              <IconPattern color={k.ink} opacity={0.12} size={22} gap={48} />
            </div>
            <div
              className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem]"
              style={{ background: k.alt }}
            >
              {lead?.photo ? (
                <Image
                  src={lead.photo}
                  alt=""
                  fill
                  priority
                  sizes="(min-width:1024px) 36rem, 100vw"
                  className="object-cover"
                />
              ) : (
                <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
              )}
            </div>
            {lead ? (
              <TrackedCtaLink
                href={lead.href}
                ctaId="most_played_sport"
                pageType="other"
                slot="hero"
                sport={lead.slug}
                className="absolute -bottom-8 -left-4 flex items-stretch overflow-hidden rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.25)] sm:-left-10"
                style={{ background: k.alt, color: k.altInk }}
              >
                <span className="flex flex-col justify-center px-5 py-4">
                  <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                    Most played
                  </span>
                  <span className={`${kitType} mt-1 text-3xl`}>
                    {lead.label}
                  </span>
                </span>
                <span
                  className="flex flex-col items-center justify-center border-l-2 border-dashed px-5"
                  style={{ borderColor: `${k.altInk}40` }}
                >
                  <span
                    className={`${kitType} text-4xl`}
                    style={{ color: k.main }}
                  >
                    {lead.venues}
                  </span>
                  <span className="text-xs font-bold uppercase opacity-70">
                    venues
                  </span>
                </span>
              </TrackedCtaLink>
            ) : null}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className={`${wrap} pt-6`}>
        <Scoreboard
          stats={[
            [String(stats?.venues ?? venues.length), "Venues"],
            [String(sports.length), "Sports to play"],
            [String(stats?.suburbs ?? NAV_CITIES.length), "Areas"],
          ]}
        />
      </section>

      {/* PICK YOUR GAME */}
      {sports.length ? (
        <section
          className="relative mt-16 overflow-hidden py-16 sm:py-20"
          style={{ background: k.main, color: k.ink }}
        >
          <IconPattern color={k.ink} opacity={0.07} size={30} gap={72} />
          <Confetti
            colors={[k.ink, "#ffffff"]}
            count={12}
            seed={4}
            className="opacity-30"
          />
          <div className={`${wrap} relative`}>
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-7xl`}>
              Pick your
              <br />
              game
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {photoTiles.map((s, i) => (
                <li key={s.slug}>
                  <Link
                    href={s.href}
                    className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-4 text-white transition-transform hover:-translate-y-1.5"
                    style={{ background: k.alt }}
                  >
                    {s.photo ? (
                      <Image
                        src={s.photo}
                        alt=""
                        fill
                        sizes="(min-width:1024px) 18rem, 50vw"
                        className="object-cover opacity-60 transition-opacity group-hover:opacity-80"
                      />
                    ) : (
                      <IconPattern
                        color={k.main}
                        opacity={0.14}
                        size={22}
                        gap={48}
                      />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                    <span className="relative flex items-center justify-between">
                      <span
                        className={`${kitType} text-3xl`}
                        style={{ color: k.main }}
                      >
                        {jerseyNumber(i)}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-1 text-[11px] font-black uppercase"
                        style={{ background: k.main, color: k.ink }}
                      >
                        {s.venues} venues
                      </span>
                    </span>
                    <span className="relative">
                      <span className={`${kitType} block text-4xl sm:text-5xl`}>
                        {s.label}
                      </span>
                      <span className="mt-1 block text-sm font-black uppercase italic opacity-80">
                        Find a {s.label === "Golf" ? "course" : "venue"} →
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {moreTiles.length ? (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {moreTiles.map((s, i) => (
                  <li key={s.slug}>
                    <Link
                      href={s.href}
                      className="relative flex h-full items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 transition-transform hover:-translate-y-1"
                      style={{ background: k.alt, color: k.altInk }}
                    >
                      <span
                        className={`${kitType} text-2xl`}
                        style={{ color: k.main }}
                      >
                        {jerseyNumber(i + PHOTO_TILES)}
                      </span>
                      <span className="min-w-0">
                        <span className={`${kitType} block truncate text-lg`}>
                          {s.label}
                        </span>
                        <span className="block text-[11px] font-bold uppercase opacity-60">
                          {s.venues} venues
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* CITIES */}
      <section className={`${wrap} pt-16`}>
        <SectionHead
          title={
            <>
              Home
              <br />
              ground
            </>
          }
          note="Courts, clubs and venues, city by city."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NAV_CITIES.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={c.playHref}
                className="relative flex h-full flex-col gap-1 overflow-hidden rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                style={{
                  background: i % 2 ? k.panel : k.alt,
                  color: i % 2 ? k.ink : k.altInk,
                }}
              >
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                  {stats?.cities[c.slug] ?? 0} venues
                </span>
                <span className={`${kitType} block text-3xl`}>{c.name}</span>
                <span
                  className="mt-4 w-fit -skew-x-12 rounded px-3 py-1 text-sm font-black uppercase"
                  style={{ background: k.main, color: k.ink }}
                >
                  <span className="inline-block skew-x-12">Find a venue →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* POPULAR VENUES */}
      {venues.length ? (
        <section className={`${wrap} pt-16`}>
          <SectionHead
            title={
              <>
                Crowd
                <br />
                favourites
              </>
            }
            note="Well-rated places to play across South Africa."
          />
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {venues.map((venue) => (
              <VenueDirectoryCard key={venue._id} venue={venue} intent="play" />
            ))}
          </div>
        </section>
      ) : null}

      <Suspense fallback={null}>
        <VenueHubFavouritesSlot />
      </Suspense>

      {/* GUIDES */}
      {playGuides.length ? (
        <section className={`${wrap} pt-16`}>
          <SectionHead
            title={
              <>
                Game
                <br />
                plan
              </>
            }
            link={["All guides", "/guides"]}
          />
          <GuideCards guides={playGuides} />
        </section>
      ) : null}

      {/* CTA */}
      <section className={`${wrap} pt-16 pb-16`}>
        <div
          className="relative overflow-hidden rounded-[2rem] px-8 py-12 sm:px-14"
          style={{ background: k.alt, color: k.altInk }}
        >
          <span
            className="absolute inset-y-0 right-0 w-1/2 translate-x-16 -skew-x-12 overflow-hidden opacity-90"
            style={{ background: k.main }}
          >
            <IconPattern color={k.ink} opacity={0.14} size={26} gap={60} />
          </span>
          <Confetti
            colors={[k.main, pop]}
            count={8}
            seed={15}
            className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
          />
          <div className="relative max-w-lg">
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
              Run a club
              <br />
              or courts?
            </h2>
            <p className="mt-3 font-semibold opacity-80">
              List your venue free and get players through the door.
            </p>
            <Link
              href="/claim"
              className="mt-6 inline-flex min-h-12 items-center rounded-full px-7"
              style={{ background: k.main, color: k.ink }}
            >
              <span className="font-black uppercase italic">
                Claim your venue →
              </span>
            </Link>
          </div>
        </div>
      </section>

      <VenueHubDirectories links={venueHubDirectoryLinks()} />
    </div>
  );
}
