/** MOCKUP — /series/united-rugby-championship. Fixture names come from Sanity; scores, table and later rounds are sample. */
import { IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  FollowBand,
  FollowButton,
  GhostButton,
  Pill,
  ResultRow,
  SectionHead,
  T,
  Tabs,
  TicketRow,
  WatchCities,
  k,
  kitType,
  wrap,
  type Match,
  type Result,
  type Side,
} from "@/components/follow/FollowKit";
import Link from "next/link";

export const metadata = { title: "United Rugby Championship 2026/27: fixtures, table and where to watch | LeagueSports" };

const NEXT: Match[] = [
  { home: T.stormers, away: T.sharks, competition: "Round 9", day: "Sat", date: "26 Dec", time: "17:00", where: "DHL Stadium, Cape Town", bars: 14, href: "#", sample: true },
  { home: T.bulls, away: T.lions, competition: "Round 9", day: "Sat", date: "26 Dec", time: "19:30", where: "Loftus Versfeld, Pretoria", bars: 21, href: "#", sample: true },
  { home: T.leinster, away: T.munster, competition: "Round 9", day: "Sat", date: "26 Dec", time: "21:45", where: "Aviva Stadium, Dublin", bars: 6, href: "#", sample: true },
  { home: T.ulster, away: T.connacht, competition: "Round 9", day: "Sun", date: "27 Dec", time: "19:00", where: "Kingspan Stadium, Belfast", href: "#", sample: true },
];

const RESULTS: Result[] = [
  { home: T.bulls, away: T.ulster, homeScore: 34, awayScore: 20, competition: "Round 6", day: "Sat", date: "24 Oct", time: "", where: "Loftus Versfeld", href: "/events/bulls-vs-ulster-2026-10-24", sample: true },
  { home: T.sharks, away: T.lions, homeScore: 24, awayScore: 27, competition: "Round 2", day: "Sun", date: "27 Sep", time: "", where: "Kings Park", href: "/events/sharks-vs-lions-urc-2026", sample: true },
  { home: T.stormers, away: T.bulls, homeScore: 31, awayScore: 28, competition: "Round 1", day: "Sun", date: "20 Sep", time: "", where: "DHL Stadium", href: "/events/stormers-vs-bulls-urc-2026", sample: true },
];

const TABLE: [Side, number, number, number][] = [
  [T.leinster, 8, 7, 34],
  [T.bulls, 8, 6, 29],
  [T.glasgow, 8, 6, 28],
  [T.stormers, 8, 5, 26],
  [T.munster, 8, 5, 24],
  [T.lions, 8, 5, 23],
  [T.edinburgh, 8, 4, 21],
  [T.sharks, 8, 4, 19],
];
const SA = new Set(["Bulls", "Stormers", "Lions", "Sharks"]);

export default function SeriesPage() {
  return (
    <div style={{ background: k.bg, color: k.ink }} className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <IconPattern color={k.ink} opacity={0.045} className="[mask-image:linear-gradient(90deg,black,transparent_60%)]" />
        <div className={`${wrap} relative grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center lg:pt-12 lg:pb-14`}>
          <div>
            <Crumbs items={[["Sports", "/sports"], ["Rugby", "/sports/rugby"], ["URC", null]]} />
            <div className="mt-5 flex flex-wrap gap-2">
              <Pill>Competition</Pill>
              <Pill dot={false}>2026/27</Pill>
            </div>
            <h1 className={`${kitType} mt-4 text-[3rem] leading-[0.85] sm:text-[5.5rem]`}>
              United Rugby
              <br />
              Championship
            </h1>
            <p className="mt-4 max-w-lg text-lg font-semibold opacity-80">
              16 clubs from Ireland, Scotland, Wales, Italy and South Africa. Bulls, Lions, Sharks and Stormers carry the SA flag.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <FollowButton label="Follow the URC" />
              <GhostButton href="/watch/rugby">Find a bar →</GhostButton>
            </div>
            <p className="mt-4 text-xs font-bold opacity-50">640 fans follow the URC</p>
          </div>

          {/* Season scoreboard */}
          <div className="relative overflow-hidden rounded-[1.75rem]" style={{ background: k.alt, color: k.altInk }}>
            <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
            <div className="relative grid grid-cols-3 border-b border-white/15">
              {[["9", "of 18 rounds"], ["16", "Clubs"], ["4", "SA teams"]].map(([v, l], i) => (
                <div key={l} className="flex flex-col items-center border-r border-white/15 py-5 last:border-r-0">
                  <span className={`${kitType} text-5xl`} style={{ color: i === 0 ? k.main : undefined }}>{v}</span>
                  <span className="text-[10px] font-black tracking-widest uppercase opacity-60">{l}</span>
                </div>
              ))}
            </div>
            <div className="relative p-5">
              <span className="text-[11px] font-black tracking-widest uppercase opacity-60">This round · SA derbies</span>
              <ul className="mt-3 space-y-2">
                {NEXT.slice(0, 2).map((m) => (
                  <li key={m.home.name} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
                    <span className="flex items-center gap-2 font-black">
                      <span className="h-3 w-3 rounded-full" style={{ background: m.home.colour }} />
                      {m.home.name}
                      <span className="opacity-40">v</span>
                      <span className="h-3 w-3 rounded-full" style={{ background: m.away.colour }} />
                      {m.away.name}
                    </span>
                    <span className={`${kitType} text-xl`}>{m.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Tabs items={["Fixtures", "Results", "Table", "Teams", "Where to watch"]} />

      <div className={`${wrap} grid gap-12 pt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]`}>
        <div>
          {/* FIXTURES */}
          <section id="fixtures">
            <SectionHead title={<>Round 9</>} link={["Full fixture list", "#"]} note="Sat 26 – Sun 27 Dec · kickoffs in SAST" />
            <ul className="mt-6 space-y-3">
              {NEXT.map((m) => <li key={m.home.name}><TicketRow m={m} showComp={false} /></li>)}
            </ul>
          </section>

          {/* RESULTS */}
          <section id="results" className="pt-14">
            <SectionHead title={<>Results</>} link={["All results", "#"]} />
            <ul className="mt-6 space-y-2.5">
              {RESULTS.map((r) => <li key={r.home.name + r.date}><ResultRow r={r} /></li>)}
            </ul>
          </section>
        </div>

        {/* TABLE */}
        <aside id="table" className="lg:pt-1">
          <SectionHead title={<>Table</>} link={["Full table", "#"]} />
          <div className="mt-6 overflow-hidden rounded-2xl" style={{ background: k.panel }}>
            <div className="grid grid-cols-[2rem_1fr_2.5rem_2.5rem_3rem] gap-2 px-4 py-3 text-[11px] font-black tracking-widest uppercase opacity-50">
              <span>#</span><span>Club</span><span className="text-right">P</span><span className="text-right">W</span><span className="text-right">Pts</span>
            </div>
            {TABLE.map(([s, p, w, pts], i) => {
              const sa = SA.has(s.name);
              return (
                <div key={s.name}
                  className="grid grid-cols-[2rem_1fr_2.5rem_2.5rem_3rem] items-center gap-2 border-t px-4 py-2.5 text-sm"
                  style={{ borderColor: k.line, background: sa ? "#3dff8a26" : undefined }}>
                  <span className={`${kitType} text-lg`}>{i + 1}</span>
                  <span className="flex items-center gap-2 font-black">
                    <span className="h-3 w-3 rounded-full" style={{ background: s.colour }} />
                    {s.name}
                  </span>
                  <span className="text-right font-semibold tabular-nums opacity-70">{p}</span>
                  <span className="text-right font-semibold tabular-nums opacity-70">{w}</span>
                  <span className={`${kitType} text-right text-lg tabular-nums`}>{pts}</span>
                </div>
              );
            })}
            <p className="border-t px-4 py-3 text-[11px] font-bold opacity-50" style={{ borderColor: k.line }}>
              Top 8 make the play-offs · SA teams highlighted · <span className="rounded border border-dashed border-black/30 px-1">Sample</span>
            </p>
          </div>

          {/* TEAMS */}
          <div id="teams" className="pt-10">
            <h3 className={`${kitType} text-2xl`}>Follow an SA team</h3>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {[T.bulls, T.lions, T.sharks, T.stormers].map((s) => (
                <li key={s.name}>
                  <Link href="#" className="flex items-center justify-between gap-2 rounded-2xl p-3" style={{ background: k.panel }}>
                    <span className="flex items-center gap-2">
                      <span className={`${kitType} flex h-10 w-10 items-center justify-center rounded-full text-xs text-white`} style={{ background: s.colour }}>{s.short}</span>
                      <span className="font-black">{s.name}</span>
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full font-black" style={{ background: k.main }}>+</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* WHERE TO WATCH */}
      <section id="where-to-watch" className={`${wrap} pt-16`}>
        <SectionHead title={<>Watch the<br />URC</>} link={["All rugby bars", "/watch/rugby"]} note="Bars and fan zones showing URC games, by city." />
        <WatchCities sport="URC" cities={[
          { name: "Johannesburg", href: "/watch/rugby/johannesburg", areas: 27, suburbs: ["Bryanston", "Craighall Park", "Ferndale", "Edenvale", "Blairgowrie"], live: true },
          { name: "Cape Town", href: "/watch/rugby/cape-town", areas: 5, suburbs: ["Newlands", "Century City", "Woodstock", "Durbanville"], live: true },
          { name: "Pretoria", href: "#", areas: 0, suburbs: [], live: false },
          { name: "Durban", href: "#", areas: 0, suburbs: [], live: false },
        ]} />
      </section>

      {/* FOLLOW */}
      <section className={`${wrap} pt-16 pb-20`}>
        <FollowBand
          title={<>Follow the<br />URC</>}
          body="Get each round’s fixtures in SAST, results on Monday and the bars showing the SA derbies."
          chips={["Round-by-round fixtures", "Monday results", "Derby screenings"]}
        />
      </section>
    </div>
  );
}
