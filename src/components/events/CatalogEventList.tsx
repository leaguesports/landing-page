import { IconPattern } from "@/components/decor/SportPatterns";
import { kitType } from "@/components/follow/FollowKit";
import {
  catalogDateStub,
  catalogEventHref,
  catalogLaneLabel,
  formatCatalogDates,
  type CatalogEvent,
} from "@/lib/attend-events/catalog";
import Link from "next/link";

const SPORT_STRIPE: Record<string, [string, string]> = {
  cricket: ["#1f8a46", "#0b3d1e"],
  motorsport: ["#e10600", "#0b0f0c"],
  golf: ["#2f6b3a", "#c4a35a"],
  cycling: ["#3dff8a", "#0b0f0c"],
  running: ["#ff6b2c", "#0b0f0c"],
  canoeing: ["#1d6fd6", "#0b3a6e"],
};

function sportStripe(sportSlug: string): [string, string] {
  return SPORT_STRIPE[sportSlug] ?? ["#3dff8a", "#0b0f0c"];
}

function actionLabel(event: CatalogEvent): string {
  return event.lane === "enter" ? "How to enter" : "How to attend";
}

export function FeaturedCatalogEvent({ event }: { event: CatalogEvent }) {
  const [home, away] = sportStripe(event.sportSlug);
  const stub = catalogDateStub(event);
  return (
    <Link
      href={catalogEventHref(event.slug)}
      className="group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-3xl bg-[#0f1a14] p-6 text-white sm:p-8"
    >
      <IconPattern
        color="#ffffff"
        opacity={0.08}
        size={22}
        gap={42}
        className="absolute inset-0"
      />
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-2"
        style={{ background: `linear-gradient(90deg, ${home}, ${away})` }}
      />
      <span className="relative flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[var(--color-brand)] px-2.5 py-1 text-[11px] font-black tracking-wide text-[#0b0f0c] uppercase italic">
          Next up
        </span>
        <span className="text-xs font-black tracking-widest text-zinc-300 uppercase">
          {event.sportName} · {catalogLaneLabel(event.lane)}
        </span>
      </span>
      <span
        className={`${kitType} relative mt-4 max-w-3xl text-4xl leading-[0.88] sm:text-6xl`}
      >
        {event.title}
      </span>
      <span className="relative mt-4 text-sm font-semibold text-zinc-300 sm:text-base">
        {event.place}
        <span aria-hidden="true"> · </span>
        {formatCatalogDates(event)}
      </span>
      <span className="relative mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300">
        {event.summary}
      </span>
      <span className="relative mt-6 flex flex-wrap items-end justify-between gap-4">
        <span className="inline-flex min-h-12 items-center rounded-xl bg-[var(--color-brand)] px-6 font-bold text-[#0b0f0c]">
          {actionLabel(event)}
        </span>
        <span className="text-right">
          <span className={`${kitType} block text-4xl tabular-nums sm:text-5xl`}>
            {stub.lead}
          </span>
          <span className="text-xs font-black tracking-widest text-zinc-300 uppercase">
            {stub.sub}
          </span>
        </span>
      </span>
    </Link>
  );
}

export function CatalogEventList({ events }: { events: CatalogEvent[] }) {
  return (
    <ul className="mt-2">
      {events.map((event) => {
        const [home, away] = sportStripe(event.sportSlug);
        const stub = catalogDateStub(event);
        return (
          <li key={event.slug} className="py-1.5">
            <Link
              href={catalogEventHref(event.slug)}
              className="group relative flex overflow-hidden rounded-2xl bg-zinc-100 text-zinc-950 transition-transform hover:-translate-y-0.5"
            >
              <IconPattern
                color="#0b0f0c"
                opacity={0.1}
                size={16}
                gap={38}
                className="[mask-image:linear-gradient(90deg,transparent_25%,black)]"
              />
              <span
                aria-hidden
                className="relative w-2.5 shrink-0"
                style={{
                  background: `linear-gradient(180deg, ${home} 50%, ${away} 50%)`,
                }}
              />
              <span className="relative flex min-w-0 flex-1 flex-col gap-1 px-4 py-3">
                <span className="text-[11px] font-black tracking-widest text-zinc-500 uppercase">
                  {event.sportName} · {event.place}
                </span>
                <span className="font-black leading-snug">{event.title}</span>
                <span className="line-clamp-2 text-sm leading-snug text-zinc-600">
                  {event.summary}
                </span>
                <span className="mt-1 w-fit rounded-full bg-[var(--color-brand)] px-2.5 py-0.5 text-[11px] font-black text-zinc-950 uppercase italic">
                  {actionLabel(event)}
                </span>
              </span>
              <span className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-zinc-300 bg-[repeating-linear-gradient(-55deg,rgba(11,15,12,0.08)_0_6px,transparent_6px_12px)] px-1 text-center">
                <span className={`${kitType} text-2xl tabular-nums`}>
                  {stub.lead}
                </span>
                <span className="text-[11px] font-bold text-zinc-500 uppercase">
                  {stub.sub}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
