/**
 * MOCKUP — shared pieces for the /sports/:sport and /series/:series pages.
 * Same white "home kit" as SportyHome: brand green, black, white, italic kit type.
 */
import { IconPattern } from "@/components/decor/SportPatterns";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export const k = {
  bg: "#ffffff",
  ink: "#0b0f0c",
  main: "#3dff8a",
  alt: "#0b0f0c",
  altInk: "#ffffff",
  panel: "#f3f5f2",
  line: "#e3e7e2",
};

export const kitType =
  "font-display font-black italic uppercase tracking-[-0.03em]";
export const h2 = `${kitType} text-4xl leading-[0.85] sm:text-6xl`;
export const wrap = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export type Side = { name: string; short?: string; colour: string };
export type Match = {
  home: Side;
  away: Side;
  competition: string;
  day: string;
  date: string;
  time: string;
  where: string;
  bars?: number;
  href: string;
  sample?: boolean;
};
export type Result = Match & { homeScore: number; awayScore: number };

export const T = {
  bulls: { name: "Bulls", short: "BUL", colour: "#0a3d91" },
  stormers: { name: "Stormers", short: "STO", colour: "#3b7bd0" },
  sharks: { name: "Sharks", short: "SHA", colour: "#1a1a1a" },
  lions: { name: "Lions", short: "LIO", colour: "#c8102e" },
  leinster: { name: "Leinster", short: "LEI", colour: "#1d4fa0" },
  munster: { name: "Munster", short: "MUN", colour: "#b5121b" },
  ulster: { name: "Ulster", short: "ULS", colour: "#c9a227" },
  connacht: { name: "Connacht", short: "CON", colour: "#00843d" },
  glasgow: { name: "Glasgow Warriors", short: "GLA", colour: "#1b2a4a" },
  edinburgh: { name: "Edinburgh", short: "EDI", colour: "#8b1f2f" },
  ospreys: { name: "Ospreys", short: "OSP", colour: "#222222" },
  cardiff: { name: "Cardiff", short: "CAR", colour: "#5bc2e7" },
  scarlets: { name: "Scarlets", short: "SCA", colour: "#b31b1b" },
  dragons: { name: "Dragons", short: "DRA", colour: "#e30613" },
  benetton: { name: "Benetton", short: "BEN", colour: "#0b7a3e" },
  zebre: { name: "Zebre Parma", short: "ZEB", colour: "#444444" },
  ireland: { name: "Ireland", short: "IRE", colour: "#169b62" },
  england: { name: "England", short: "ENG", colour: "#d9d9d9" },
  boks: { name: "Springboks", short: "RSA", colour: "#006b3f" },
} satisfies Record<string, Side>;

export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav className="flex flex-wrap items-center gap-2 text-xs font-black tracking-widest uppercase opacity-60">
      {items.map(([label, href], i) => (
        <span key={label} className="flex items-center gap-2">
          {i > 0 ? <span>/</span> : null}
          {href ? <Link href={href}>{label}</Link> : <span>{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function Pill({ children, dot = true }: { children: ReactNode; dot?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-black uppercase italic"
      style={{ background: k.alt, color: k.altInk }}
    >
      {dot ? (
        <span className="h-2 w-2 rounded-full" style={{ background: k.main }} />
      ) : null}
      {children}
    </span>
  );
}

export function FollowButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex min-h-12 items-center gap-2 rounded-full px-6"
      style={{ background: k.main, color: k.ink }}
    >
      <span className="text-lg leading-none font-black">+</span>
      <span className="font-black uppercase italic">{label}</span>
    </button>
  );
}

export function GhostButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center rounded-full px-6"
      style={{ background: k.alt, color: k.altInk }}
    >
      <span className="font-black uppercase italic">{children}</span>
    </Link>
  );
}

/** Underlined section tabs, scroll on mobile. */
export function Tabs({ items }: { items: string[] }) {
  return (
    <div className="border-b" style={{ borderColor: k.line }}>
      <div className={`${wrap} flex gap-6 overflow-x-auto`}>
        {items.map((t, i) => (
          <a
            key={t}
            href={`#${t.toLowerCase().replace(/\s+/g, "-")}`}
            className="shrink-0 border-b-4 py-3 text-sm font-black uppercase italic"
            style={{
              borderColor: i === 0 ? k.main : "transparent",
              opacity: i === 0 ? 1 : 0.55,
            }}
          >
            {t}
          </a>
        ))}
      </div>
    </div>
  );
}

export function SectionHead({
  title,
  link,
  note,
}: {
  title: ReactNode;
  link?: [string, string];
  note?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className={h2}>{title}</h2>
        {note ? (
          <p className="mt-2 text-sm font-semibold opacity-60">{note}</p>
        ) : null}
      </div>
      {link ? (
        <Link
          href={link[1]}
          className="shrink-0 text-sm font-black uppercase italic underline decoration-4 underline-offset-4"
          style={{ textDecorationColor: k.main }}
        >
          {link[0]}
        </Link>
      ) : null}
    </div>
  );
}

function Dot({ c }: { c: string }) {
  return (
    <span
      className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/10"
      style={{ background: c }}
    />
  );
}

function SampleTag() {
  return (
    <span className="rounded border border-dashed border-black/30 px-1.5 text-[10px] font-bold tracking-wider uppercase opacity-60">
      Sample
    </span>
  );
}

/** Full-width match-ticket row: date stub · teams · kickoff stub. */
export function TicketRow({ m, showComp = true }: { m: Match; showComp?: boolean }) {
  return (
    <Link
      href={m.href}
      className="group relative flex overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5"
      style={{ background: k.panel }}
    >
      <span
        className="w-2.5 shrink-0"
        style={{
          background: `linear-gradient(180deg, ${m.home.colour} 50%, ${m.away.colour} 50%)`,
        }}
      />
      <span className="hidden w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed sm:flex"
        style={{ borderColor: `${k.ink}1f` }}
      >
        <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
          {m.day}
        </span>
        <span className={`${kitType} text-2xl`}>{m.date}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-4 sm:px-5">
        <span className="flex flex-wrap items-center gap-2 text-[11px] font-black tracking-widest uppercase">
          <span className="sm:hidden opacity-60">{m.day} {m.date} ·</span>
          {showComp ? <span className="opacity-60">{m.competition}</span> : null}
          {m.sample ? <SampleTag /> : null}
        </span>
        <span className="flex items-center gap-2 font-black leading-tight">
          <Dot c={m.home.colour} />
          <span className="truncate">{m.home.name}</span>
        </span>
        <span className="flex items-center gap-2 font-black leading-tight">
          <Dot c={m.away.colour} />
          <span className="truncate">{m.away.name}</span>
        </span>
        <span className="truncate text-xs font-semibold opacity-60">{m.where}</span>
      </span>
      <span
        className="relative flex w-28 shrink-0 flex-col items-center justify-center gap-2 border-l-2 border-dashed px-2 sm:w-40"
        style={{ borderColor: `${k.ink}1f` }}
      >
        <span className="absolute -top-3 -left-3 h-6 w-6 rounded-full" style={{ background: k.bg }} />
        <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full" style={{ background: k.bg }} />
        <span className={`${kitType} text-3xl`}>{m.time}</span>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-black uppercase"
          style={
            m.bars
              ? { background: k.main, color: k.ink }
              : { background: k.alt, color: k.altInk }
          }
        >
          {m.bars ? `${m.bars} bars` : "Notify me"}
        </span>
      </span>
    </Link>
  );
}

/** Scoreboard result row. */
export function ResultRow({ r }: { r: Result }) {
  const homeWon = r.homeScore > r.awayScore;
  return (
    <Link
      href={r.href}
      className="flex items-center gap-3 rounded-2xl px-4 py-3"
      style={{ background: k.alt, color: k.altInk }}
    >
      <span className="w-14 shrink-0 text-[11px] font-black tracking-widest uppercase opacity-60">
        {r.day}
        <br />
        {r.date}
      </span>
      <span className="flex min-w-0 flex-1 items-center justify-end gap-2 text-right font-black">
        <span className={`truncate ${homeWon ? "" : "opacity-60"}`}><span className="sm:hidden">{r.home.short}</span><span className="hidden sm:inline">{r.home.name}</span></span>
        <Dot c={r.home.colour} />
      </span>
      <span
        className={`${kitType} shrink-0 rounded-lg px-3 py-1 text-2xl tabular-nums`}
        style={{ background: "#ffffff14" }}
      >
        <span style={{ color: homeWon ? k.main : undefined }}>{r.homeScore}</span>
        <span className="px-1 opacity-40">–</span>
        <span style={{ color: homeWon ? undefined : k.main }}>{r.awayScore}</span>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 font-black">
        <Dot c={r.away.colour} />
        <span className={`truncate ${homeWon ? "opacity-60" : ""}`}><span className="sm:hidden">{r.away.short}</span><span className="hidden sm:inline">{r.away.name}</span></span>
      </span>
      {r.sample ? <span className="hidden sm:block"><SampleTag /></span> : null}
    </Link>
  );
}

/** Black scoreboard strip of stats. */
export function Scoreboard({ stats }: { stats: [string, string][] }) {
  return (
    <div
      className="relative grid overflow-hidden rounded-3xl"
      style={{
        background: k.alt,
        color: k.altInk,
        gridTemplateColumns: `repeat(${stats.length}, minmax(0,1fr))`,
      }}
    >
      <IconPattern color={k.altInk} opacity={0.05} size={22} gap={52} />
      {stats.map(([v, l], i) => (
        <div
          key={l}
          className="relative flex flex-col items-center gap-1 border-r px-2 py-5 text-center last:border-r-0 sm:py-7"
          style={{ borderColor: `${k.altInk}20` }}
        >
          <span className={`${kitType} text-4xl tabular-nums sm:text-6xl`} style={{ color: i === 0 ? k.main : undefined }}>
            {v}
          </span>
          <span className="text-[10px] font-black tracking-widest uppercase opacity-60 sm:text-[11px]">
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}

export type CityCard = {
  name: string;
  href: string;
  areas: number;
  suburbs: string[];
  live: boolean;
};

export function WatchCities({ cities, sport }: { cities: CityCard[]; sport: string }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cities.map((c, i) => (
        <li key={c.name}>
          <Link
            href={c.href}
            className="relative flex h-full flex-col overflow-hidden rounded-2xl p-5"
            style={{
              background: i === 0 ? k.alt : k.panel,
              color: i === 0 ? k.altInk : k.ink,
            }}
          >
            <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
              {c.live ? `${c.areas} areas` : "Coming soon"}
            </span>
            <span className={`${kitType} block text-3xl`}>{c.name}</span>
            <span className="mt-2 line-clamp-2 text-xs font-semibold opacity-60">
              {c.suburbs.join(" · ") || "Tell us your local and we’ll add it"}
            </span>
            <span
              className="mt-4 w-fit rounded-full px-3 py-1 text-xs font-black uppercase italic"
              style={{ background: k.main, color: k.ink }}
            >
              {c.live ? `Watch ${sport} →` : "Notify me"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FollowBand({ title, body, chips }: { title: ReactNode; body: string; chips: string[] }) {
  return (
    <div
      className="relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-12 sm:py-12"
      style={{ background: k.alt, color: k.altInk }}
    >
      <IconPattern color={k.altInk} opacity={0.05} size={24} gap={58} />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-xl">
          <h2 className={`${kitType} text-4xl leading-[0.85] sm:text-6xl`}>{title}</h2>
          <p className="mt-3 font-semibold opacity-80">{body}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li
                key={c}
                className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs font-bold"
              >
                <span style={{ color: k.main }}>✓</span> {c}
              </li>
            ))}
          </ul>
        </div>
        <form className="flex w-full flex-col gap-2 sm:flex-row lg:w-[26rem]">
          <input
            type="email"
            placeholder="you@email.com"
            className="min-h-12 flex-1 rounded-full bg-white px-5 font-semibold text-black placeholder:text-black/40"
          />
          <button
            type="button"
            className="min-h-12 rounded-full px-6 font-black uppercase italic"
            style={{ background: k.main, color: k.ink }}
          >
            Follow
          </button>
        </form>
      </div>
    </div>
  );
}

export function GuideCards({ guides }: { guides: { title: string; href: string; img: string | null }[] }) {
  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-3">
      {guides.map((g) => (
        <li key={g.href}>
          <Link href={g.href} className="group block overflow-hidden rounded-2xl" style={{ background: k.panel }}>
            <span className="relative block aspect-[16/10]" style={{ background: k.alt }}>
              {g.img ? (
                <Image src={g.img} alt="" fill sizes="24rem" className="object-cover" />
              ) : (
                <IconPattern color={k.main} opacity={0.2} size={22} gap={52} />
              )}
              <span
                className="absolute top-3 left-3 rounded-full px-2 py-0.5 text-[11px] font-black uppercase"
                style={{ background: k.main, color: k.ink }}
              >
                Guide
              </span>
            </span>
            <span className="block p-4 text-lg leading-snug font-black">{g.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
