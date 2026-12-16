import { IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  EmptyFixtures,
  FollowBand,
  FollowButton,
  GhostButton,
  GuideCards,
  Pill,
  ResultRow,
  SectionHead,
  StandingsTable,
  Tabs,
  TicketRow,
  WatchCities,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import {
  breadcrumbJsonLd,
  SA_SIDES,
  seriesPagePath,
  sportPagePath,
  isFollowSport,
  seriesShortName,
} from "@/lib/follow/follow-pages";
import { getSiteBaseUrl } from "@/lib/site-url";
import { getSeriesPage } from "@/services/followPages";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const revalidate = 300;

type Params = { params: Promise<{ series: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { series } = await params;
  const data = await getSeriesPage(series);
  if (!data) return {};
  const season = data.season ? ` ${data.season}` : "";
  const title = `${data.name}${season}: fixtures, results and where to watch in SA`;
  const description =
    data.description ??
    `Follow the ${data.name} from South Africa: fixtures with kickoff times in SAST, results, and the bars showing every game.`;
  const thin = data.fixtures.length === 0 && data.results.length === 0;
  return {
    title,
    description,
    alternates: { canonical: seriesPagePath(data.slug) },
    openGraph: {
      title,
      description,
      url: seriesPagePath(data.slug),
      type: "website",
    },
    ...(thin ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function SeriesPage({ params }: Params) {
  const { series } = await params;
  const data = await getSeriesPage(series);
  if (!data) notFound();

  const short = seriesShortName(data.name, data.shortName);
  const sportHref =
    data.sport && isFollowSport(data.sport.slug)
      ? sportPagePath(data.sport.slug)
      : null;
  const saTeams = data.teams.filter((team) =>
    (SA_SIDES as readonly string[]).includes(team),
  );
  const words = data.name.split(" ");
  const half = Math.ceil(words.length / 2);
  const headline =
    words.length > 2 ? (
      <>
        {words.slice(0, half).join(" ")}
        <br />
        {words.slice(half).join(" ")}
      </>
    ) : (
      data.name
    );

  const tabs: [string, string][] = [["Fixtures", "fixtures"]];
  if (data.results.length) tabs.push(["Results", "results"]);
  if (data.standings.length) tabs.push(["Table", "table"]);
  if (data.cities.length) tabs.push(["Where to watch", "where-to-watch"]);

  const crumbs: [string, string][] = [];
  if (data.sport && sportHref) crumbs.push([data.sport.name, sportHref]);
  crumbs.push([data.name, seriesPagePath(data.slug)]);
  const jsonLd = breadcrumbJsonLd(getSiteBaseUrl(), crumbs);

  const stats: [string, string][] = [
    [String(data.fixtures.length), "Coming up"],
    [String(data.teams.length), "Teams"],
    [String(saTeams.length), "SA teams"],
  ];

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
          className={`${wrap} relative grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:pt-12 lg:pb-14`}
        >
          <div>
            <Crumbs
              items={[
                ["Sports", null],
                ...(data.sport
                  ? [[data.sport.name, sportHref] as [string, string | null]]
                  : []),
                [short, null],
              ]}
            />
            <div className="mt-5 flex flex-wrap gap-2">
              <Pill>Competition</Pill>
              {data.season ? <Pill dot={false}>{data.season}</Pill> : null}
            </div>
            <h1
              className={`${kitType} mt-4 text-[3rem] leading-[0.85] break-words sm:text-[5.5rem]`}
            >
              {headline}
            </h1>
            {data.description ? (
              <p className="mt-4 max-w-lg text-lg font-semibold opacity-80">
                {data.description}
              </p>
            ) : (
              <p className="mt-4 max-w-lg text-lg font-semibold opacity-80">
                Fixtures in SAST, results and the bars showing every {short}{" "}
                game.
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <FollowButton label={`Follow the ${short}`} />
              <GhostButton href={data.watchHref}>Find a bar →</GhostButton>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-[1.75rem]"
            style={{ background: k.alt, color: k.altInk }}
          >
            <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
            <div className="relative grid grid-cols-3 border-b border-white/15">
              {stats.map(([v, l], i) => (
                <div
                  key={l}
                  className="flex flex-col items-center border-r border-white/15 py-5 last:border-r-0"
                >
                  <span
                    className={`${kitType} text-5xl`}
                    style={{ color: i === 0 ? k.main : undefined }}
                  >
                    {v}
                  </span>
                  <span className="text-[10px] font-black tracking-widest uppercase opacity-60">
                    {l}
                  </span>
                </div>
              ))}
            </div>
            <div className="relative p-5">
              <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                Next up
              </span>
              {data.fixtures.length ? (
                <ul className="mt-3 space-y-2">
                  {data.fixtures.slice(0, 2).map((t) => (
                    <li
                      key={t.key}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2.5"
                    >
                      <span className="flex min-w-0 items-center gap-2 font-black">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ background: t.home.colour }}
                        />
                        <span className="truncate">{t.home.name}</span>
                        {t.away ? (
                          <>
                            <span className="opacity-40">v</span>
                            <span
                              className="h-3 w-3 shrink-0 rounded-full"
                              style={{ background: t.away.colour }}
                            />
                            <span className="truncate">{t.away.name}</span>
                          </>
                        ) : null}
                      </span>
                      <span className="shrink-0 text-right">
                        <span className={`${kitType} block text-xl`}>
                          {t.time}
                        </span>
                        <span className="block text-[10px] font-bold uppercase opacity-60">
                          {t.day} {t.date}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={`${kitType} mt-2 text-3xl`}>To be announced</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <Tabs items={tabs} />

      <div
        className={`${wrap} grid gap-12 pt-12 ${data.standings.length ? "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" : ""}`}
      >
        <div>
          <section id="fixtures" className="scroll-mt-24">
            <SectionHead title="Fixtures" note="Kickoffs in SAST" />
            {data.fixtures.length ? (
              <ul
                className={`mt-6 grid gap-3 ${data.standings.length ? "" : "lg:grid-cols-2"}`}
              >
                {data.fixtures.map((t) => (
                  <li key={t.key}>
                    <TicketRow t={t} showComp={false} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyFixtures name={`the ${short}`} />
            )}
          </section>

          {data.results.length ? (
            <section id="results" className="scroll-mt-24 pt-14">
              <SectionHead title="Results" />
              <ul
                className={`mt-6 grid gap-2.5 ${data.standings.length ? "" : "lg:grid-cols-2"}`}
              >
                {data.results.map((r) => (
                  <li key={r.key}>
                    <ResultRow r={r} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {data.standings.length ? (
          <aside id="table" className="scroll-mt-24">
            <SectionHead
              title="Table"
              note={saTeams.length ? "SA teams highlighted" : null}
            />
            <StandingsTable rows={data.standings} highlight={SA_SIDES} />
          </aside>
        ) : null}
      </div>

      {data.cities.length ? (
        <section id="where-to-watch" className={`${wrap} scroll-mt-24 pt-16`}>
          <SectionHead
            title={
              <>
                Watch the
                <br />
                {short}
              </>
            }
            link={["All bars", data.watchHref]}
            note={`Bars and fan zones showing ${data.sport?.name.toLowerCase() ?? "the games"}, by city.`}
          />
          <WatchCities
            cities={data.cities}
            label={data.sport?.name.toLowerCase() ?? short}
          />
        </section>
      ) : null}

      {data.guides.length ? (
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
          <GuideCards guides={data.guides} />
        </section>
      ) : null}

      <section className={`${wrap} pt-16 pb-20`}>
        <FollowBand
          kind="series"
          slug={data.slug}
          name={`the ${short}`}
          title={
            <>
              Follow the
              <br />
              {short}
            </>
          }
          body={`We'll email you the ${short} fixtures in SAST, results, and the bars showing the games.`}
          chips={[
            "Fixtures as they're announced",
            "Results",
            "Bars showing each game",
          ]}
        />
      </section>
    </div>
  );
}
