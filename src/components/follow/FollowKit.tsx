/**
 * Shared pieces for the /sports/:sport and /series/:series pages.
 * Same white "home kit" as SportyHome: brand green, black, white, italic kit type.
 */
import { IconPattern } from "@/components/decor/SportPatterns";
import { FollowSignup } from "@/components/follow/FollowSignup";
import type { FollowKind } from "@/lib/follow/follow-intent";
import {
  hasScore,
  type ResultRowModel,
  type StandingRow,
  type Ticket,
} from "@/lib/follow/follow-pages";
import type { FollowGuide, WatchCity } from "@/services/followPages";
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

export function Crumbs({ items }: { items: [string, string | null][] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs font-black tracking-widest uppercase opacity-60"
    >
      {items.map(([label, href], i) => (
        <span key={label} className="flex items-center gap-2">
          {i > 0 ? <span aria-hidden>/</span> : null}
          {href ? <Link href={href}>{label}</Link> : <span>{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function Pill({
  children,
  dot = true,
}: {
  children: ReactNode;
  dot?: boolean;
}) {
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

/** Hero follow button: jumps to the follow band's email form. */
export function FollowButton({ label }: { label: string }) {
  return (
    <a
      href="#follow"
      className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 transition-transform hover:-translate-y-0.5"
      style={{ background: k.main, color: k.ink }}
    >
      <span className="text-lg leading-none font-black">+</span>
      <span className="font-black uppercase italic">{label}</span>
    </a>
  );
}

export function GhostButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center rounded-full px-6 transition-transform hover:-translate-y-0.5"
      style={{ background: k.alt, color: k.altInk }}
    >
      <span className="font-black uppercase italic">{children}</span>
    </Link>
  );
}

/** Underlined jump links to sections on the page; scrolls sideways on mobile. */
export function Tabs({ items }: { items: [string, string][] }) {
  return (
    <div className="border-b" style={{ borderColor: k.line }}>
      <nav
        aria-label="On this page"
        className={`${wrap} flex gap-6 overflow-x-auto`}
      >
        {items.map(([label, id], i) => (
          <a
            key={id}
            href={`#${id}`}
            className="shrink-0 border-b-4 py-3 text-sm font-black uppercase italic hover:opacity-100"
            style={{
              borderColor: i === 0 ? k.main : "transparent",
              opacity: i === 0 ? 1 : 0.55,
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function SectionHead({
  title,
  link,
  note,
}: {
  title: ReactNode;
  link?: [string, string] | null;
  note?: string | null;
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

/** Full-width match-ticket row: date stub · teams · kickoff stub. */
export function TicketRow({
  t,
  showComp = true,
}: {
  t: Ticket;
  showComp?: boolean;
}) {
  const away = t.away?.colour ?? t.home.colour;
  return (
    <Link
      href={t.href}
      className="group relative flex overflow-hidden rounded-2xl transition-transform hover:-translate-y-0.5"
      style={{ background: k.panel }}
    >
      <span
        className="w-2.5 shrink-0"
        style={{
          background: `linear-gradient(180deg, ${t.home.colour} 50%, ${away} 50%)`,
        }}
      />
      <span
        className="hidden w-24 shrink-0 flex-col items-center justify-center border-r-2 border-dashed sm:flex"
        style={{ borderColor: `${k.ink}1f` }}
      >
        <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
          {t.day}
        </span>
        <span className={`${kitType} text-2xl`}>{t.date}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-4 sm:px-5">
        <span className="flex flex-wrap items-center gap-x-2 text-[11px] font-black tracking-widest uppercase opacity-60">
          <span className="sm:hidden">
            {t.day} {t.date}
          </span>
          {showComp && t.competition ? (
            <span>
              <span className="sm:hidden">· </span>
              {t.competition}
            </span>
          ) : null}
        </span>
        <span className="flex items-center gap-2 leading-tight font-black">
          <Dot c={t.home.colour} />
          <span className="truncate">{t.home.name}</span>
        </span>
        {t.away ? (
          <span className="flex items-center gap-2 leading-tight font-black">
            <Dot c={t.away.colour} />
            <span className="truncate">{t.away.name}</span>
          </span>
        ) : null}
        {t.where ? (
          <span className="truncate text-xs font-semibold opacity-60">
            {t.where}
          </span>
        ) : null}
      </span>
      <span
        className="relative flex w-28 shrink-0 flex-col items-center justify-center gap-2 border-l-2 border-dashed px-2 sm:w-36"
        style={{ borderColor: `${k.ink}1f` }}
      >
        <span
          className="absolute -top-3 -left-3 h-6 w-6 rounded-full"
          style={{ background: k.bg }}
        />
        <span
          className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full"
          style={{ background: k.bg }}
        />
        <span className={`${kitType} text-3xl`}>{t.time}</span>
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-black uppercase"
          style={
            t.bars
              ? { background: k.main, color: k.ink }
              : { background: k.alt, color: k.altInk }
          }
        >
          {t.bars ? `${t.bars} ${t.bars === 1 ? "bar" : "bars"}` : "Notify me"}
        </span>
      </span>
    </Link>
  );
}

/** Scoreboard row for a past game. Shows FT when no score is stored. */
export function ResultRow({ r }: { r: ResultRowModel }) {
  const scored = hasScore(r);
  const homeWon = scored && (r.homeScore as number) > (r.awayScore as number);
  const awayWon = scored && (r.awayScore as number) > (r.homeScore as number);
  const name = (side: { name: string; short: string }) => (
    <>
      <span className="sm:hidden">{side.short}</span>
      <span className="hidden sm:inline">{side.name}</span>
    </>
  );
  if (!r.away) {
    // One-sided events (a Grand Prix): the title is the whole row.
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
        <span className="min-w-0 flex-1 truncate font-black">{r.title}</span>
        <span className="shrink-0 text-xs font-black uppercase italic opacity-60">
          Done
        </span>
      </Link>
    );
  }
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
        <span className={`truncate ${awayWon ? "opacity-60" : ""}`}>
          {name(r.home)}
        </span>
        <Dot c={r.home.colour} />
      </span>
      <span
        className={`${kitType} shrink-0 rounded-lg px-3 py-1 text-2xl tabular-nums`}
        style={{ background: "#ffffff14" }}
      >
        {scored ? (
          <>
            <span style={{ color: homeWon ? k.main : undefined }}>
              {r.homeScore}
            </span>
            <span className="px-1 opacity-40">–</span>
            <span style={{ color: awayWon ? k.main : undefined }}>
              {r.awayScore}
            </span>
          </>
        ) : (
          <span className="text-base opacity-70">FT</span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2 font-black">
        {r.away ? (
          <>
            <Dot c={r.away.colour} />
            <span className={`truncate ${homeWon ? "opacity-60" : ""}`}>
              {name(r.away)}
            </span>
          </>
        ) : null}
      </span>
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
          <span
            className={`${kitType} text-4xl tabular-nums sm:text-6xl`}
            style={{ color: i === 0 ? k.main : undefined }}
          >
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

const SUBURB_PREVIEW = 5;

export function WatchCities({
  cities,
  label,
}: {
  cities: WatchCity[];
  label: string;
}) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cities.map((c, i) => (
        <li key={c.slug}>
          <Link
            href={c.href}
            className="relative flex h-full flex-col gap-2 overflow-hidden rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
            style={{
              background: i === 0 ? k.alt : k.panel,
              color: i === 0 ? k.altInk : k.ink,
            }}
          >
            <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
              {c.suburbs.length
                ? `${c.suburbs.length} ${c.suburbs.length === 1 ? "area" : "areas"}`
                : "City"}
            </span>
            <span className={`${kitType} -mt-2 block text-3xl`}>{c.title}</span>
            {c.suburbs.length ? (
              <span className="line-clamp-2 text-xs font-semibold opacity-60">
                {c.suburbs.slice(0, SUBURB_PREVIEW).join(" · ")}
                {c.suburbs.length > SUBURB_PREVIEW
                  ? ` + ${c.suburbs.length - SUBURB_PREVIEW} more`
                  : ""}
              </span>
            ) : null}
            <span
              className="mt-auto w-fit rounded-full px-3 py-1 text-xs font-black uppercase italic"
              style={{ background: k.main, color: k.ink }}
            >
              Watch {label} →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function FollowBand({
  title,
  body,
  chips,
  kind,
  slug,
  name,
}: {
  title: ReactNode;
  body: string;
  chips: string[];
  kind: FollowKind;
  slug: string;
  name: string;
}) {
  return (
    <div
      id="follow"
      className="relative scroll-mt-24 overflow-hidden rounded-[2rem] px-6 py-10 sm:px-12 sm:py-12"
      style={{ background: k.alt, color: k.altInk }}
    >
      <IconPattern color={k.altInk} opacity={0.05} size={24} gap={58} />
      <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="max-w-xl">
          <h2 className={`${kitType} text-4xl leading-[0.85] sm:text-6xl`}>
            {title}
          </h2>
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
        <FollowSignup kind={kind} slug={slug} name={name} />
      </div>
    </div>
  );
}

export function GuideCards({ guides }: { guides: FollowGuide[] }) {
  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-3">
      {guides.map((g) => (
        <li key={g.id}>
          <Link
            href={g.href}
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
                  sizes="(min-width:640px) 24rem, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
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
            <span className="block p-4 text-lg leading-snug font-black">
              {g.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** League table from the CMS. Some teams can be highlighted. */
export function StandingsTable({
  rows,
  highlight,
}: {
  rows: StandingRow[];
  highlight: readonly string[];
}) {
  const cols = "grid-cols-[2rem_1fr_2.5rem_2.5rem_3rem]";
  return (
    <div
      className="mt-6 overflow-hidden rounded-2xl"
      style={{ background: k.panel }}
    >
      <div
        className={`grid ${cols} gap-2 px-4 py-3 text-[11px] font-black tracking-widest uppercase opacity-50`}
      >
        <span>#</span>
        <span>Club</span>
        <span className="text-right">P</span>
        <span className="text-right">W</span>
        <span className="text-right">Pts</span>
      </div>
      {rows.map((row, i) => (
        <div
          key={row.team}
          className={`grid ${cols} items-center gap-2 border-t px-4 py-2.5 text-sm`}
          style={{
            borderColor: k.line,
            background: highlight.includes(row.team) ? "#3dff8a26" : undefined,
          }}
        >
          <span className={`${kitType} text-lg`}>{i + 1}</span>
          <span className="flex min-w-0 items-center gap-2 font-black">
            {row.colour ? <Dot c={row.colour} /> : null}
            <span className="truncate">{row.team}</span>
          </span>
          <span className="text-right font-semibold tabular-nums opacity-70">
            {row.played ?? "–"}
          </span>
          <span className="text-right font-semibold tabular-nums opacity-70">
            {row.won ?? "–"}
          </span>
          <span className={`${kitType} text-right text-lg tabular-nums`}>
            {row.points ?? "–"}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Shown where fixtures would be when the CMS has none coming up. */
export function EmptyFixtures({ name }: { name: string }) {
  return (
    <div
      className="mt-6 rounded-2xl border-2 border-dashed px-6 py-8"
      style={{ borderColor: k.line }}
    >
      <p className={`${kitType} text-2xl`}>No fixtures listed yet</p>
      <p className="mt-2 max-w-md text-sm font-semibold opacity-70">
        Follow {name} and we&apos;ll email you when the next games and the bars
        showing them are up.
      </p>
      <a
        href="#follow"
        className="mt-4 inline-flex rounded-full px-4 py-2 text-sm font-black uppercase italic"
        style={{ background: k.main, color: k.ink }}
      >
        + Follow {name}
      </a>
    </div>
  );
}
