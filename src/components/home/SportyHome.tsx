import { TrackedCtaLink } from "@/components/conversion/TrackedCtaLink";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import { sportPagePath } from "@/lib/follow/follow-pages";
import {
  buildWatchFixtureFace,
  formatWatchFixtureDateStamp,
  watchFixtureFill,
} from "@/lib/intent/watch-fixture-card";
import { NAV_CITIES } from "@/lib/navigation/primary-nav";
import { fixtureWatchHref } from "@/lib/sports/events-path";
import type { UpcomingFixture } from "@/lib/sports/events-feed";
import type { FeaturedHomeVenue } from "@/lib/venues/featured-home";
import type { HomeStats } from "@/services/venueHub";
import Image from "next/image";

export type SportyHomeGuide = {
  id: string;
  href: string;
  title: string;
  imageUrl: string | null;
};

export type SportyHomeData = {
  fixtures: UpcomingFixture[];
  venues: FeaturedHomeVenue[];
  photos: Record<string, string>;
  stats: HomeStats | null;
  guides: SportyHomeGuide[];
};

/** White "home kit": brand green, black, white, with an orange pop for shapes. */
const k = {
  bg: "#ffffff",
  ink: "#0b0f0c",
  main: "#3dff8a",
  mainInk: "#0b0f0c",
  alt: "#0b0f0c",
  altInk: "#ffffff",
  pop: "#ff4d2e",
  panel: "#f3f5f2",
};

const kitType = "font-display font-black italic uppercase tracking-[-0.03em]";
const stripes = (c: string) => ({
  backgroundImage: `repeating-linear-gradient(-55deg, ${c} 0 14px, transparent 14px 28px)`,
});

function face(fixture: UpcomingFixture) {
  const venueNames: Record<string, string> = {};
  for (const venue of fixture.venues) venueNames[venue.slug] = venue.name;
  return buildWatchFixtureFace({
    title: fixture.title,
    startsAt: fixture.startsAt ?? "",
    teams: fixture.teams,
    venueSlugs: fixture.venues.map((venue) => venue.slug),
    venueNames,
  });
}
function when(fixture: UpcomingFixture) {
  const stamp = fixture.startsAt
    ? formatWatchFixtureDateStamp(fixture.startsAt)
    : null;
  return stamp
    ? stamp.toLowerCase().replace(/\b[a-z]/g, (l) => l.toUpperCase())
    : "Date TBC";
}
function time(fixture: UpcomingFixture) {
  const f = face(fixture);
  return f.centre.kind === "kickoff" ? f.centre.label : "TBC";
}
function colours(fixture: UpcomingFixture): [string, string] {
  const f = face(fixture);
  if (f.home && f.away)
    return [
      watchFixtureFill(f.home.primaryColour, "home"),
      watchFixtureFill(f.away.primaryColour, "away"),
    ];
  return ["#0f3d24", "#070a08"];
}

const SPORTS = [
  {
    n: "01",
    slug: "rugby",
    label: "Rugby",
    href: sportPagePath("rugby"),
    kind: "Watch",
  },
  {
    n: "02",
    slug: "soccer",
    label: "Soccer",
    href: sportPagePath("soccer"),
    kind: "Watch",
  },
  {
    n: "03",
    slug: "cricket",
    label: "Cricket",
    href: sportPagePath("cricket"),
    kind: "Watch",
  },
  { n: "04", slug: "padel", label: "Padel", href: "/play/padel", kind: "Play" },
  { n: "05", slug: "golf", label: "Golf", href: "/play/golf", kind: "Play" },
  {
    n: "06",
    slug: "tennis",
    label: "Tennis",
    href: "/play/tennis",
    kind: "Play",
  },
];

export function SportyHome({
  fixtures,
  venues,
  photos,
  stats,
  guides,
}: SportyHomeData) {
  const lead = fixtures.find((f) => f.featured) ?? fixtures[0];
  const img = (slug: string) =>
    photos[slug] ??
    venues.find((v) => v.sports.some((s) => s.slug === slug))?.imageUrl ??
    null;
  const h2 = `${kitType} text-5xl leading-[0.85] sm:text-7xl`;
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
          colors={[k.main, k.pop, k.ink]}
          count={10}
          seed={3}
          className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-8 lg:pt-14">
          <div className="relative z-10">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-black uppercase italic"
              style={{ background: k.alt, color: k.altInk }}
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: k.main }}
              />{" "}
              Matchday, every day
            </span>
            <h1
              className={`${kitType} mt-5 text-[4.2rem] leading-[0.82] sm:text-[8.5rem]`}
            >
              Game
              <br />
              <span
                className="relative inline-block px-3"
                style={{ color: k.mainInk }}
              >
                <span
                  className="absolute inset-x-0 top-[12%] bottom-[8%] rounded-lg"
                  style={{ background: k.main }}
                />
                <span className="relative">on.</span>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg font-semibold opacity-80">
              Find a bar showing the match or a court to play on, anywhere in
              South Africa.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <TrackedCtaLink
                href="/watch"
                ctaId="find_bar"
                pageType="other"
                slot="hero"
                className="inline-flex min-h-14 items-center rounded-full px-8 transition-transform hover:-translate-y-1"
                style={{ background: k.main, color: k.mainInk }}
              >
                <span className="text-lg font-black uppercase italic">
                  Find a bar →
                </span>
              </TrackedCtaLink>
              <TrackedCtaLink
                href="/play"
                ctaId="find_court"
                pageType="other"
                slot="hero"
                className="inline-flex min-h-14 items-center rounded-full px-8 transition-transform hover:-translate-y-1"
                style={{ background: k.alt, color: k.altInk }}
              >
                <span className="text-lg font-black uppercase italic">
                  Find a court →
                </span>
              </TrackedCtaLink>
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
              <IconPattern
                color={k.mainInk}
                opacity={0.12}
                size={22}
                gap={48}
              />
            </div>
            <div className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem]">
              <Image
                src={lead?.imageUrl ?? "/images/home-hero.jpg"}
                alt=""
                fill
                priority
                sizes="(min-width:1024px) 36rem, 100vw"
                className="object-cover"
              />
            </div>
            {lead ? (
              <TrackedCtaLink
                href={fixtureWatchHref(lead)}
                ctaId="next_up_fixture"
                pageType="other"
                slot="hero"
                sport={lead.sportSlug}
                slug={lead.slug}
                className="absolute -bottom-8 -left-4 flex items-stretch overflow-hidden rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.25)] sm:-left-10"
                style={{ background: k.alt, color: k.altInk }}
              >
                <span className="flex flex-col justify-center px-5 py-4">
                  <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                    {lead.competition} · Next up
                  </span>
                  <span className="mt-1 flex items-center gap-2 font-black">
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ background: colours(lead)[0] }}
                    />
                    {face(lead).home?.name ?? lead.title}
                  </span>
                  <span className="flex items-center gap-2 font-black">
                    <span
                      className="h-4 w-4 rounded-full"
                      style={{ background: colours(lead)[1] }}
                    />
                    {face(lead).away?.name ?? ""}
                  </span>
                </span>
                <span
                  className="flex flex-col items-center justify-center border-l-2 border-dashed px-5"
                  style={{ borderColor: `${k.altInk}40` }}
                >
                  <span className={`${kitType} text-4xl`}>{time(lead)}</span>
                  <span className="text-xs font-bold uppercase opacity-70">
                    {when(lead)}
                  </span>
                </span>
              </TrackedCtaLink>
            ) : null}
          </div>
        </div>
      </section>

      {/* KIT STRIPE MARQUEE */}
      <div
        className="relative mt-6 py-4"
        style={{ background: k.alt, color: k.altInk }}
      >
        <div className="flex w-max animate-[ticker_35s_linear_infinite] gap-10 motion-reduce:animate-none">
          {Array.from({ length: 2 }).flatMap((_, r) =>
            [
              "Rugby",
              "Padel",
              "Soccer",
              "Golf",
              "Cricket",
              "Tennis",
              "F1",
              "Squash",
            ].map((x) => (
              <span
                key={`${r}${x}`}
                aria-hidden={r === 1 || undefined}
                className={`${kitType} flex items-center gap-10 text-3xl`}
              >
                {x}{" "}
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: k.main }}
                />
              </span>
            )),
          )}
        </div>
      </div>

      {/* TICKETS */}
      <section className="relative mx-auto max-w-7xl px-4 pt-20 pb-14 sm:px-6 lg:px-8">
        <Dots color={k.main} className="top-14 right-4 h-24 w-48 opacity-60" />
        <div className="flex items-end justify-between gap-4">
          <h2 className={h2}>
            On this
            <br />
            week
          </h2>
          <TrackedCtaLink
            href="/events"
            ctaId="all_fixtures"
            pageType="other"
            slot="inline"
            className="text-sm font-black uppercase italic underline decoration-4 underline-offset-4"
            style={{ textDecorationColor: k.main }}
          >
            All fixtures
          </TrackedCtaLink>
        </div>
        <ul className="mt-8 flex gap-5 overflow-x-auto pt-1 pr-3 pb-5">
          {fixtures.slice(0, 8).map((f) => {
            const [h, a] = colours(f);
            const fc = face(f);
            return (
              <li key={f.slug}>
                <TrackedCtaLink
                  href={fixtureWatchHref(f)}
                  ctaId="fixture_ticket"
                  pageType="other"
                  slot="inline"
                  sport={f.sportSlug}
                  slug={f.slug}
                  className="group relative flex w-[21rem] overflow-hidden rounded-2xl transition-transform hover:-translate-y-1"
                  style={{ background: k.panel }}
                >
                  <IconPattern
                    color={k.ink}
                    opacity={0.1}
                    size={16}
                    gap={38}
                    className="[mask-image:linear-gradient(90deg,transparent_20%,black)]"
                  />
                  <span
                    className="relative w-3 shrink-0"
                    style={{
                      background: `linear-gradient(180deg, ${h} 50%, ${a} 50%)`,
                    }}
                  />
                  <span className="relative flex flex-1 flex-col gap-3 p-5">
                    <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                      {f.competition ?? "Fixture"}
                    </span>
                    <span className="flex flex-col font-black leading-tight">
                      <span>{fc.home?.name ?? f.title}</span>
                      {fc.away ? (
                        <span className="opacity-60">vs {fc.away.name}</span>
                      ) : null}
                    </span>
                    <span
                      className="mt-auto w-fit rounded-full px-2.5 py-1 text-xs font-black uppercase"
                      style={{ background: k.main, color: k.mainInk }}
                    >
                      <span className="inline-block">
                        {f.venues.length
                          ? `${f.venues.length} bars`
                          : "Find a bar"}
                      </span>
                    </span>
                  </span>
                  <span
                    className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed bg-[repeating-linear-gradient(-55deg,rgba(11,15,12,0.08)_0_6px,transparent_6px_12px)]"
                    style={{ borderColor: `${k.ink}25` }}
                  >
                    <span
                      className="absolute -top-3 -left-3 h-6 w-6 rounded-full"
                      style={{ background: k.bg }}
                    />
                    <span
                      className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full"
                      style={{ background: k.bg }}
                    />
                    <span className={`${kitType} text-3xl`}>{time(f)}</span>
                    <span className="text-[11px] font-bold uppercase opacity-60">
                      {when(f)}
                    </span>
                  </span>
                </TrackedCtaLink>
              </li>
            );
          })}
        </ul>
      </section>

      {/* JERSEY TILES */}
      <section
        className="relative overflow-hidden py-16 sm:py-20"
        style={{ background: k.main, color: k.mainInk }}
      >
        <IconPattern color={k.mainInk} opacity={0.07} size={30} gap={72} />
        <Confetti
          colors={[k.mainInk, "#ffffff"]}
          count={12}
          seed={7}
          className="opacity-30"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className={h2}>
            Pick your
            <br />
            sport
          </h2>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {SPORTS.map((s) => {
              const im = s.kind === "Play" ? img(s.slug) : null;
              return (
                <li key={s.slug}>
                  <TrackedCtaLink
                    href={s.href}
                    ctaId="pick_sport"
                    pageType="other"
                    slot="inline"
                    sport={s.slug}
                    className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1.5"
                    style={{ background: k.alt, color: k.altInk }}
                  >
                    {im ? (
                      <>
                        <Image
                          src={im}
                          alt=""
                          fill
                          sizes="14rem"
                          className="object-cover opacity-50 transition-opacity group-hover:opacity-70"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      </>
                    ) : (
                      <span
                        className="absolute inset-0 opacity-[0.05]"
                        style={stripes(k.altInk)}
                      />
                    )}
                    <span
                      className="relative text-[11px] font-black tracking-widest uppercase"
                      style={{ color: im ? "#fff" : undefined, opacity: 0.7 }}
                    >
                      {s.kind}
                    </span>
                    <span
                      className={`${kitType} relative text-center text-7xl leading-none`}
                      style={{ color: im ? "#fff" : undefined }}
                    >
                      {s.n}
                    </span>
                    <span
                      className={`${kitType} relative text-center text-2xl`}
                      style={{ color: im ? "#fff" : undefined }}
                    >
                      {s.label}
                    </span>
                  </TrackedCtaLink>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* SCOREBOARD STATS */}
      {stats ? (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div
            className="relative grid grid-cols-3 overflow-hidden rounded-3xl"
            style={{ background: k.alt, color: k.altInk }}
          >
            <IconPattern color={k.altInk} opacity={0.05} size={22} gap={52} />
            {[
              [stats.venues, "Venues"],
              [stats.suburbs, "Suburbs"],
              [stats.sports, "Sports"],
            ].map(([v, l], i) => (
              <div
                key={String(l)}
                className="relative flex flex-col items-center gap-1 border-r py-8 last:border-r-0 sm:py-12"
                style={{ borderColor: `${k.altInk}20` }}
              >
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                  {String(l)}
                </span>
                <span
                  className={`${kitType} text-5xl tabular-nums sm:text-8xl`}
                  style={{ color: i === 0 ? k.main : undefined }}
                >
                  {String(v)}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* CITIES */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className={h2}>
          Home
          <br />
          ground
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NAV_CITIES.map((c, i) => (
            <li
              key={c.slug}
              className="relative overflow-hidden rounded-2xl p-5"
              style={{
                background: i % 2 ? k.panel : k.alt,
                color: i % 2 ? k.ink : k.altInk,
              }}
            >
              <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                {stats?.cities[c.slug] ?? 0} venues
              </span>
              <span className={`${kitType} block text-3xl`}>{c.name}</span>
              <span className="mt-4 flex gap-2">
                <TrackedCtaLink
                  href={c.watchHref}
                  ctaId="city_watch"
                  pageType="other"
                  slot="inline"
                  city={c.slug}
                  className="-skew-x-12 rounded px-3 py-1 text-sm font-black uppercase"
                  style={{ background: k.main, color: k.mainInk }}
                >
                  <span className="inline-block">Watch</span>
                </TrackedCtaLink>
                <TrackedCtaLink
                  href={c.playHref}
                  ctaId="city_play"
                  pageType="other"
                  slot="inline"
                  city={c.slug}
                  className="-skew-x-12 rounded border-2 px-3 py-0.5 text-sm font-black uppercase"
                  style={{ borderColor: "currentColor" }}
                >
                  <span className="inline-block">Play</span>
                </TrackedCtaLink>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* GUIDES */}
      {guides.length ? (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 className={h2}>
            Game
            <br />
            plan
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-3">
            {guides.slice(0, 3).map((g) => (
              <li key={g.id}>
                <TrackedCtaLink
                  href={g.href}
                  ctaId="guide_card"
                  pageType="other"
                  slot="inline"
                  className="group block overflow-hidden rounded-2xl"
                  style={{ background: k.panel }}
                >
                  <span
                    className="relative block aspect-[16/10]"
                    style={{ background: k.alt }}
                  >
                    {g.imageUrl ? (
                      <Image
                        src={g.imageUrl}
                        alt=""
                        fill
                        sizes="24rem"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span
                        className="absolute inset-0 opacity-20"
                        style={stripes(k.main)}
                      />
                    )}
                    <span
                      className="absolute top-3 left-3 rounded-full px-2 py-0.5 text-[11px] font-black uppercase"
                      style={{ background: k.main, color: k.mainInk }}
                    >
                      <span className="inline-block">Guide</span>
                    </span>
                  </span>
                  <span className="block p-4 text-lg leading-snug font-black">
                    {g.title.replace(/ \| LeagueSports$/, "")}
                  </span>
                </TrackedCtaLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-[2rem] px-8 py-12 sm:px-14"
          style={{ background: k.alt, color: k.altInk }}
        >
          <span
            className="absolute inset-y-0 right-0 w-1/2 -skew-x-12 translate-x-16 overflow-hidden opacity-90"
            style={{ background: k.main }}
          >
            <IconPattern color={k.mainInk} opacity={0.14} size={26} gap={60} />
          </span>
          <Confetti
            colors={[k.main, k.pop]}
            count={8}
            seed={11}
            className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
          />
          <div className="relative max-w-lg">
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
              Run a bar
              <br />
              or a club?
            </h2>
            <p className="mt-3 font-semibold opacity-80">
              Claim your free listing and pack the place on matchday.
            </p>
            <TrackedCtaLink
              href="/claim"
              ctaId="claim_venue"
              pageType="other"
              slot="inline"
              className="mt-6 inline-flex min-h-12 items-center rounded-full px-7"
              style={{ background: k.main, color: k.mainInk }}
            >
              <span className="font-black uppercase italic">
                Claim your venue →
              </span>
            </TrackedCtaLink>
          </div>
        </div>
      </section>
    </div>
  );
}
