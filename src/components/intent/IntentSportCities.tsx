import Link from "next/link";
import type { IntentLocation } from "@/lib/intent/data";
import { intentPath, type IntentKind } from "@/lib/intent/paths";

type CityGroup = {
  slug: string;
  title: string;
  suburbs: IntentLocation[];
};

/** Suburbs grouped under their city, biggest city first. */
export function groupSuburbsByCity(
  locations: readonly IntentLocation[],
): CityGroup[] {
  const groups = new Map<string, CityGroup>();
  for (const location of locations) {
    const slug = location.parentSlug?.trim() || location.slug;
    const title = location.parentTitle?.trim() || location.title;
    const group = groups.get(slug) ?? { slug, title, suburbs: [] };
    if (location.parentSlug) group.suburbs.push(location);
    groups.set(slug, group);
  }
  return [...groups.values()].sort(
    (a, b) =>
      b.suburbs.length - a.suburbs.length || a.title.localeCompare(b.title),
  );
}

const SUBURB_PREVIEW = 8;

/**
 * Sport page body: pick a city first. Suburbs stay as links under each city
 * (they are still real pages), but they are no longer the step you must pick.
 */
export function IntentSportCities({
  intent,
  activitySlug,
  activityName,
  locations,
}: {
  intent: IntentKind;
  activitySlug: string;
  activityName: string;
  locations: readonly IntentLocation[];
}) {
  const cities = groupSuburbsByCity(locations);
  const verb = intent === "watch" ? "Watch" : "Play";

  return (
    <section
      id="browse"
      className="scroll-mt-28 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-emerald-800 uppercase">
          Cities
        </p>
        <h2 className="font-display text-3xl tracking-wide text-zinc-950 sm:text-4xl">
          Pick a city
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
          {intent === "watch"
            ? `Every bar and fan zone showing ${activityName}, with a suburb filter.`
            : `Every court, club and venue for ${activityName}, with a suburb filter.`}
        </p>

        {cities.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((city) => (
              <li
                key={city.slug}
                className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-950"
              >
                <Link
                  href={intentPath(intent, activitySlug, city.slug)}
                  className="group flex items-baseline justify-between gap-3"
                >
                  <span className="font-display text-2xl text-zinc-950 group-hover:underline">
                    {city.title}
                  </span>
                  <span className="shrink-0 text-sm font-semibold text-emerald-800">
                    {verb} {activityName} →
                  </span>
                </Link>
                {city.suburbs.length > 0 ? (
                  <>
                    <p className="mt-1 text-sm text-zinc-500">
                      {city.suburbs.length}{" "}
                      {city.suburbs.length === 1 ? "area" : "areas"}
                    </p>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {city.suburbs.slice(0, SUBURB_PREVIEW).map((suburb) => (
                        <li key={suburb.id}>
                          <Link
                            href={intentPath(intent, activitySlug, suburb.slug)}
                            className="inline-flex min-h-8 items-center rounded-full bg-zinc-100 px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-950 hover:text-white"
                          >
                            {suburb.title}
                          </Link>
                        </li>
                      ))}
                      {city.suburbs.length > SUBURB_PREVIEW ? (
                        <li>
                          <Link
                            href={intentPath(intent, activitySlug, city.slug)}
                            className="inline-flex min-h-8 items-center px-2 text-xs font-medium text-zinc-500 hover:text-zinc-950"
                          >
                            +{city.suburbs.length - SUBURB_PREVIEW} more
                          </Link>
                        </li>
                      ) : null}
                    </ul>
                  </>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-3xl border border-zinc-200 bg-white px-6 py-12 text-center text-sm text-zinc-600">
            No {intent} venues for {activityName} listed yet.{" "}
            <Link
              href={intentPath(intent)}
              className="font-medium text-emerald-800"
            >
              Back to {verb}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
