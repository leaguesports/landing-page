/** MOCKUP — /sports/rugby. Live Sanity values are copied in; rows marked sample are made up. */
import { IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  FollowBand,
  FollowButton,
  GhostButton,
  GuideCards,
  Pill,
  Scoreboard,
  SectionHead,
  T,
  Tabs,
  TicketRow,
  WatchCities,
  k,
  kitType,
  wrap,
  type Match,
} from "@/components/follow/FollowKit";
import Link from "next/link";

export const metadata = { title: "Rugby: fixtures, competitions and where to watch | LeagueSports" };

const FIXTURES: Match[] = [
  { home: T.stormers, away: T.sharks, competition: "URC · Round 9", day: "Sat", date: "26 Dec", time: "17:00", where: "DHL Stadium, Cape Town", bars: 14, href: "#", sample: true },
  { home: T.bulls, away: T.lions, competition: "URC · Round 9", day: "Sat", date: "26 Dec", time: "19:30", where: "Loftus Versfeld, Pretoria", bars: 21, href: "#", sample: true },
  { home: T.lions, away: T.stormers, competition: "URC · Round 10", day: "Sat", date: "2 Jan", time: "17:00", where: "Emirates Airline Park, Johannesburg", href: "#", sample: true },
  { home: T.ireland, away: T.england, competition: "Six Nations", day: "Sun", date: "7 Feb", time: "17:00", where: "Aviva Stadium, Dublin", href: "/events/ireland-vs-england-six-nations-2027" },
];

const COMPS = [
  { n: "01", name: "United Rugby Championship", short: "URC", href: "/series/united-rugby-championship", meta: "Round 9 of 18 · 4 SA teams" },
  { n: "02", name: "Springbok Tests", short: "Boks", href: "#", meta: "Next: July 2027" },
  { n: "03", name: "Six Nations", short: "6N", href: "#", meta: "Starts 6 Feb" },
  { n: "04", name: "Champions Cup", short: "EPCR", href: "#", meta: "Pool round 3 · Jan" },
  { n: "05", name: "Currie Cup", short: "CC", href: "#", meta: "Off-season" },
];

export default function SportPage() {
  return (
    <div style={{ background: k.bg, color: k.ink }} className="overflow-hidden">
      {/* HERO */}
      <section className="relative">
        <IconPattern color={k.ink} opacity={0.045} className="[mask-image:linear-gradient(90deg,black,transparent_60%)]" />
        <div className={`${wrap} relative grid gap-8 pt-8 pb-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:pt-12 lg:pb-14`}>
          <div>
            <Crumbs items={[["Sports", "/sports"], ["Rugby", null]]} />
            <div className="mt-5"><Pill>Sport</Pill></div>
            <h1 className={`${kitType} mt-4 text-[4.5rem] leading-[0.82] sm:text-[8rem]`}>Rugby</h1>
            <p className="mt-4 max-w-md text-lg font-semibold opacity-80">
              Every fixture South Africans care about, the competitions behind them, and the bars showing them.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <FollowButton label="Follow rugby" />
              <GhostButton href="/watch/rugby">Find a bar →</GhostButton>
            </div>
            <p className="mt-4 text-xs font-bold opacity-50">1,240 fans follow rugby</p>
          </div>

          {/* Next up */}
          <div className="relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6" style={{ background: k.alt, color: k.altInk }}>
            <IconPattern color={k.main} opacity={0.1} size={22} gap={50} />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">Next up · URC</span>
                <span className="rounded-full px-2.5 py-1 text-[11px] font-black uppercase" style={{ background: k.main, color: k.ink }}>
                  Derby weekend
                </span>
              </div>
              <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                {[FIXTURES[0].home, null, FIXTURES[0].away].map((s, i) =>
                  s ? (
                    <div key={s.name} className="flex flex-col items-center gap-2">
                      <span className={`${kitType} flex h-16 w-16 items-center justify-center rounded-full text-xl ring-2 ring-white/20`} style={{ background: s.colour }}>
                        {s.short}
                      </span>
                      <span className="font-black">{s.name}</span>
                    </div>
                  ) : (
                    <div key={i} className="flex flex-col items-center">
                      <span className={`${kitType} text-5xl`}>17:00</span>
                      <span className="text-xs font-bold uppercase opacity-60">Sat 26 Dec</span>
                    </div>
                  ),
                )}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-dashed border-white/20 pt-4 text-sm">
                <span className="font-semibold opacity-70">14 bars showing it</span>
                <Link href="#" className="font-black uppercase italic" style={{ color: k.main }}>Where to watch →</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Tabs items={["Overview", "Fixtures", "Competitions", "Where to watch", "Guides"]} />

      {/* SCOREBOARD */}
      <section className={`${wrap} pt-10`}>
        <Scoreboard stats={[["12", "Fixtures in 30 days"], ["5", "Competitions"], ["32", "Areas with bars"]]} />
      </section>

      {/* FIXTURES */}
      <section id="fixtures" className={`${wrap} pt-14`}>
        <SectionHead title={<>Coming<br />up</>} link={["All rugby fixtures", "/events?sport=rugby"]} />
        <div className="mt-6 flex flex-wrap gap-2">
          {["All", "URC", "Springboks", "Six Nations", "Champions Cup"].map((c, i) => (
            <span key={c} className="rounded-full px-3.5 py-1.5 text-xs font-black uppercase"
              style={i === 0 ? { background: k.main, color: k.ink } : { background: k.panel }}>
              {c}
            </span>
          ))}
        </div>
        <ul className="mt-5 grid gap-3 lg:grid-cols-2">
          {FIXTURES.map((m) => (
            <li key={m.home.name + m.date}><TicketRow m={m} /></li>
          ))}
        </ul>
      </section>

      {/* COMPETITIONS */}
      <section id="competitions" className={`${wrap} pt-16`}>
        <SectionHead title={<>Competitions</>} note="Follow a whole competition, not just one game." />
        <ul className="-mx-4 mt-8 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
          {COMPS.map((c, i) => (
            <li key={c.n} className="w-40 shrink-0 sm:w-auto">
              <Link href={c.href}
                className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl p-4 transition-transform hover:-translate-y-1"
                style={{ background: i === 0 ? k.alt : k.panel, color: i === 0 ? k.altInk : k.ink }}>
                {i === 0 ? <IconPattern color={k.main} opacity={0.09} size={20} gap={46} /> : null}
                <span className="relative text-[11px] font-black tracking-widest uppercase opacity-60">{c.short}</span>
                <span className={`${kitType} relative text-center text-7xl leading-none`} style={{ color: i === 0 ? k.main : undefined }}>{c.n}</span>
                <span className="relative">
                  <span className={`${kitType} block text-lg leading-[0.95]`}>{c.name}</span>
                  <span className="mt-1 block text-[11px] font-bold opacity-60">{c.meta}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* WHERE TO WATCH */}
      <section id="where-to-watch" className={`${wrap} pt-16`}>
        <SectionHead title={<>Where to<br />watch</>} link={["Watch rugby", "/watch/rugby"]} note="Bars and fan zones that show rugby, by city." />
        <WatchCities sport="rugby" cities={[
          { name: "Johannesburg", href: "/watch/rugby/johannesburg", areas: 27, suburbs: ["Bryanston", "Craighall Park", "Ferndale", "Edenvale", "Blairgowrie"], live: true },
          { name: "Cape Town", href: "/watch/rugby/cape-town", areas: 5, suburbs: ["Newlands", "Century City", "Woodstock", "Durbanville"], live: true },
          { name: "Pretoria", href: "#", areas: 0, suburbs: [], live: false },
          { name: "Durban", href: "#", areas: 0, suburbs: [], live: false },
        ]} />
      </section>

      {/* GUIDES */}
      <section id="guides" className={`${wrap} pt-16`}>
        <SectionHead title={<>Game<br />plan</>} link={["All guides", "/guides"]} />
        <GuideCards guides={[
          { title: "Where to Watch Springboks & Rugby in Johannesburg", href: "/guides/where-to-watch-rugby-johannesburg", img: "https://cdn.sanity.io/images/4m59yeu0/production/fce84282058473edd9c95255b62cb4d9f6c492fe-1408x768.jpg" },
          { title: "Best Sports Bars in Cape Town (2026) for Rugby, Soccer & Cricket", href: "/guides/best-sports-bars-cape-town", img: "https://cdn.sanity.io/images/4m59yeu0/production/17802c3e952ecdf08e418899869104e9c019023a-1408x768.jpg" },
          { title: "URC derby weekend: where Joburg is watching", href: "#", img: null },
        ]} />
      </section>

      {/* FOLLOW */}
      <section className={`${wrap} pt-16 pb-20`}>
        <FollowBand
          title={<>Never miss<br />a kickoff</>}
          body="Follow rugby and get the weekend’s fixtures, kickoff times in SAST and the bars showing them, every Thursday."
          chips={["Weekly fixtures email", "Kickoff changes", "New bars showing rugby"]}
        />
      </section>
    </div>
  );
}
