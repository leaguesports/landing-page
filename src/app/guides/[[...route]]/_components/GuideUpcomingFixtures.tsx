import type { GuideUpcomingFixtureLink } from "@/lib/guides/venueCards";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export function GuideUpcomingFixtures({
  id,
  title,
  intro,
  fixtures,
  seeAllHref,
}: {
  id: string;
  title: string;
  intro: string | null;
  fixtures: GuideUpcomingFixtureLink[];
  seeAllHref: string;
  /** Kept for callers; headings now use the kit style. */
  accentClass?: string;
}) {
  return (
    <section aria-labelledby={id} className="mt-10" data-guide-upcoming="">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <h2
          id={id}
          className="scroll-mt-28 font-display text-3xl leading-[0.9] font-black tracking-[-0.03em] text-zinc-950 uppercase italic sm:text-4xl"
        >
          {title}
        </h2>
        <Link
          href={seeAllHref}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-black text-zinc-950 uppercase italic hover:underline"
        >
          See all events
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
      {intro ? (
        <p className="mb-3 max-w-3xl text-sm leading-relaxed text-zinc-700 sm:text-base">
          {intro}
        </p>
      ) : null}
      {fixtures.length > 0 ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {fixtures.map((fixture) => (
            <li key={fixture.href}>
              <Link
                href={fixture.href}
                className="group relative flex min-h-14 items-center justify-between gap-3 overflow-hidden rounded-2xl bg-[#f3f5f2] py-2 pr-4 pl-5 transition-transform hover:-translate-y-0.5"
              >
                <span className="font-display text-base leading-tight font-black text-zinc-950 uppercase italic sm:text-lg">
                  {fixture.title}
                </span>
                <ArrowUpRight
                  className="h-8 w-8 shrink-0 rounded-full bg-[#0b0f0c] p-2 text-[var(--color-brand)]"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
