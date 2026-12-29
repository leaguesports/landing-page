import { IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  EmptyFixtures,
  FollowBand,
  FollowButton,
  GhostButton,
  GuideCards,
  Pill,
  ResultGrid,
  Scoreboard,
  SectionHead,
  Tabs,
  TicketRail,
  WatchCities,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import { CatalogEventList } from "@/components/events/CatalogEventList";
import { listCatalogEvents } from "@/lib/attend-events/catalog";
import { eventsListHref } from "@/lib/events/scope";
import {
  breadcrumbJsonLd,
  FOLLOW_SPORTS,
  jerseyNumber,
  seriesPagePath,
  sportPagePath,
} from "@/lib/follow/follow-pages";
import { getSiteBaseUrl } from "@/lib/site-url";
import { getSportPage } from "@/services/followPages";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 300;

export function generateStaticParams() {
  return FOLLOW_SPORTS.map((sport) => ({ sport }));
}

type Params = { params: Promise<{ sport: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { sport } = await params;
  const data = await getSportPage(sport);
  if (!data) return {};
  const title = `${data.name} fixtures, competitions and where to watch in SA`;
  const description = `Follow ${data.name.toLowerCase()} in South Africa: upcoming fixtures with kickoff times in SAST, every competition, and the bars showing each game.`;
  return {
    title,
    description,
    alternates: { canonical: sportPagePath(data.slug) },
    openGraph: {
      title,
      description,
      url: sportPagePath(data.slug),
      type: "website",
    },
  };
}

export default async function SportPage({ params }: Params) {
  const { sport } = await params;
  const data = await getSportPage(sport);
  if (!data) notFound();

  const { name } = data;
  const lower = name.toLowerCase();
  const next = data.fixtures[0] ?? null;
  const areas = data.cities.reduce(
    (sum, city) => sum + Math.max(city.suburbs.length, 1),
    0,
  );
  const nextSeries = next ? data.fixtureSeries[next.key] : null;

  const attendEvents = listCatalogEvents({ lane: "attend", sport: data.slug });
  const enterEvents = listCatalogEvents({ lane: "enter", sport: data.slug });
  const tabs: [string, string][] = [["Fixtures", "fixtures"]];
  if (attendEvents.length) tabs.push(["Attend", "attend"]);
  if (enterEvents.length) tabs.push(["Enter", "enter"]);
  if (data.series.length) tabs.push(["Competitions", "competitions"]);
  if (data.results.length) tabs.push(["Results", "results"]);
  if (data.cities.length) tabs.push(["Where to watch", "where-to-watch"]);
  if (data.guides.length) tabs.push(["Guides", "guides"]);

  const jsonLd = breadcrumbJsonLd(getSiteBaseUrl(), [
    [name, sportPagePath(data.slug)],
  ]);

  return (
    <div style={{ background: k.bg, color: k.ink }} className="overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO */}
      <section className="relative">
        <IconPattern
          color={k.ink}
          opacity={0.045}
          className="[mask-image:linear-gradient(90deg,black,transparent_60%)]"
        />
        <div
          className={`${wrap} relative grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:pt-12 lg:pb-14`}
        >
          <div>
            <Crumbs
              items={[
                ["Sports", null],
                [name, null],
              ]}
            />
            <div className="mt-5">
              <Pill>Sport</Pill>
            </div>
            <h1
              className={`${kitType} mt-4 leading-[0.82] ${
                name.length > 7
                  ? "text-[3rem] sm:text-[5.5rem]"
                  : "text-[4.5rem] sm:text-[8rem]"
              }`}
            >
              {name}
            </h1>
            <p className="mt-4 max-w-md text-lg font-semibold opacity-80">
              Every {lower} fixture South Africans care about, the competitions
              behind them, and the bars showing them.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <FollowButton label={`Follow ${lower}`} />
              <GhostButton href={data.watchHref}>Find a bar →</GhostButton>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6"
            style={{ background: k.alt, color: k.altInk }}
          >
            <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
            {next ? (
              <div className="relative">
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate text-[11px] font-black tracking-widest uppercase opacity-60">
                    Next up{next.competition ? ` · ${next.competition}` : ""}
                  </span>
                  {nextSeries ? (
                    <Link
                      href={seriesPagePath(nextSeries)}
                      className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black uppercase"
                      style={{ background: k.main, color: k.ink }}
                    >
                      Follow the series
                    </Link>
                  ) : null}
                </div>
                <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                  <Side side={next.home} />
                  <div className="flex flex-col items-center">
                    <span className={`${kitType} text-5xl`}>{next.time}</span>
                    <span className="text-xs font-bold uppercase opacity-60">
                      {next.day} {next.date}
                    </span>
                  </div>
                  {next.away ? <Side side={next.away} /> : <span />}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-white/20 pt-4 text-sm">
                  <span className="font-semibold opacity-70">
                    {next.bars
                      ? `${next.bars} ${next.bars === 1 ? "bar" : "bars"} showing it`
                      : "No bars listed yet"}
                  </span>
                  <Link
                    href={next.href}
                    className="font-black uppercase italic"
                    style={{ color: k.main }}
                  >
                    {next.bars ? "Where to watch →" : "Match page →"}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="relative py-6">
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                  Next up
                </span>
                <p className={`${kitType} mt-2 text-4xl`}>To be announced</p>
                <p className="mt-2 text-sm font-semibold opacity-70">
                  Follow {lower} and we&apos;ll tell you when the next games are
                  listed.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Tabs items={tabs} />

      <section className={`${wrap} pt-10`}>
        <Scoreboard
          stats={[
            [String(data.fixtures.length), "Coming up"],
            [
              String(data.series.length),
              data.series.length === 1 ? "Competition" : "Competitions",
            ],
            [String(areas), "Areas with bars"],
          ]}
        />
      </section>

      {/* FIXTURES */}
      <section id="fixtures" className={`${wrap} scroll-mt-24 pt-14`}>
        <SectionHead
          title={
            <>
              Coming
              <br />
              up
            </>
          }
          link={[`All ${lower} fixtures`, eventsListHref({ sport: data.slug })]}
        />
        {data.fixtures.length ? (
          <TicketRail tickets={data.fixtures} />
        ) : (
          <EmptyFixtures name={lower} />
        )}
      </section>

      {attendEvents.length ? (
        <section id="attend" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead
            title="Attend"
            note={`Spectator ${lower} events, with dates, venues, and how to get there.`}
            link={[`All ${lower} events to attend`, eventsListHref({ kind: "attend", sport: data.slug })]}
          />
          <div className="mt-6">
            <CatalogEventList events={attendEvents} />
          </div>
        </section>
      ) : null}

      {enterEvents.length ? (
        <section id="enter" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead
            title="Enter"
            note={`Races and tours in ${lower} that you can enter.`}
            link={[`All ${lower} events to enter`, eventsListHref({ kind: "enter", sport: data.slug })]}
          />
          <div className="mt-6">
            <CatalogEventList events={enterEvents} />
          </div>
        </section>
      ) : null}

      {/* COMPETITIONS */}
      {data.series.length ? (
        <section id="competitions" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead
            title="Competitions"
            note="Follow a whole competition, not just one game."
          />
          <ul className="-mx-4 mt-8 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {data.series.map((s, i) => {
              const lead = i === 0 && s.upcoming > 0;
              return (
                <li key={s.slug} className="w-40 shrink-0 sm:w-auto">
                  <Link
                    href={seriesPagePath(s.slug)}
                    className="relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1"
                    style={{
                      background: lead ? k.alt : k.panel,
                      color: lead ? k.altInk : k.ink,
                    }}
                  >
                    {lead ? (
                      <IconPattern
                        color={k.main}
                        opacity={0.09}
                        size={20}
                        gap={46}
                      />
                    ) : null}
                    <span className="relative text-[11px] font-black tracking-widest uppercase opacity-60">
                      {s.shortName ??
                        (s.upcoming
                          ? `${s.upcoming} coming up`
                          : "Competition")}
                    </span>
                    <span
                      className={`${kitType} relative text-center text-7xl leading-none`}
                      style={{ color: lead ? k.main : undefined }}
                    >
                      {jerseyNumber(i)}
                    </span>
                    <span
                      className={`${kitType} relative block text-lg leading-[0.95]`}
                    >
                      {s.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {/* RESULTS */}
      {data.results.length ? (
        <section id="results" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead title="Results" />
          <ResultGrid results={data.results} />
        </section>
      ) : null}

      {/* WHERE TO WATCH */}
      {data.cities.length ? (
        <section id="where-to-watch" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead
            title={
              <>
                Where to
                <br />
                watch
              </>
            }
            link={[`Watch ${lower}`, data.watchHref]}
            note={`Bars and fan zones that show ${lower}, by city.`}
          />
          <WatchCities cities={data.cities} label={lower} />
        </section>
      ) : null}

      {/* GUIDES */}
      {data.guides.length ? (
        <section id="guides" className={`${wrap} scroll-mt-24 pt-16`}>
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
          <GuideCards guides={data.guides} />
        </section>
      ) : null}

      {/* FOLLOW */}
      <section className={`${wrap} pt-16 pb-20`}>
        <FollowBand
          kind="sport"
          slug={data.slug}
          name={lower}
          title={
            <>
              Never miss
              <br />
              {data.slug === "motorsport" ? "lights out" : "a kickoff"}
            </>
          }
          body={`Follow ${lower} and we'll email you the fixtures coming up, kickoff times in SAST and the bars showing them.`}
          chips={[
            "Upcoming fixtures",
            "Kickoff changes",
            `New bars showing ${lower}`,
          ]}
        />
      </section>
    </div>
  );
}

function Side({
  side,
}: {
  side: { name: string; short: string; colour: string };
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2">
      <span
        className={`${kitType} flex h-16 w-16 items-center justify-center rounded-full text-xl text-white ring-2 ring-white/20`}
        style={{ background: side.colour }}
      >
        {side.short}
      </span>
      <span className="max-w-full truncate font-black">{side.name}</span>
    </div>
  );
}
