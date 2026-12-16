import Link from "next/link";
import { ComingUpRow } from "@/components/home/HomeLanding";
import { eventsListHref } from "@/lib/events/scope";
import { isFollowSport, sportPagePath } from "@/lib/follow/follow-pages";
import { getUpcomingFixtures } from "@/services/events";

const COMING_UP_LIMIT = 5;

/** Watch sport page: what's on next for this sport, above the city picker. */
export async function SportComingUp({
  sportSlug,
  activityName,
}: {
  sportSlug: string | null;
  activityName: string;
}) {
  if (!sportSlug) return null;
  const fixtures = (await getUpcomingFixtures({ limit: 60 }))
    .filter((fixture) => fixture.sportSlug === sportSlug)
    .slice(0, COMING_UP_LIMIT);
  if (fixtures.length === 0) return null;

  return (
    <section className="border-b border-zinc-100 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-3xl tracking-wide text-zinc-950 sm:text-4xl">
            {activityName} coming up
          </h2>
          <span className="flex shrink-0 gap-4">
            {isFollowSport(sportSlug) ? (
              <Link
                href={sportPagePath(sportSlug)}
                className="text-sm font-semibold text-emerald-800 hover:text-zinc-950"
              >
                Follow {activityName} →
              </Link>
            ) : null}
            <Link
              href={eventsListHref({ sport: sportSlug })}
              className="text-sm font-semibold text-emerald-800 hover:text-zinc-950"
            >
              All {activityName} →
            </Link>
          </span>
        </div>
        <ul className="mt-4 max-w-3xl border-t border-zinc-200">
          {fixtures.map((fixture) => (
            <ComingUpRow key={fixture.slug} fixture={fixture} />
          ))}
        </ul>
      </div>
    </section>
  );
}
