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
        <h2 className="font-display kit text-4xl text-zinc-950 sm:text-5xl">
          Pick a city
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 sm:text-base">
          {intent === "watch"
            ? `Every bar and fan zone showing ${activityName}, with a suburb filter.`
            : `Every court, club and venue for ${activityName}, with a suburb filter.`}
        </p>

        {cities.length > 0 ? (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((city, index) => {
              const dark = index % 2 === 0;
              return (
                <li
                  key={city.slug}
                  className={`flex flex-col rounded-3xl p-5 transition-transform hover:-translate-y-1 ${
                    dark
                      ? "bg-[#0b0f0c] text-white"
                      : "bg-zinc-100 text-zinc-950"
                  }`}
                >
                  <Link
                    href={intentPath(intent, activitySlug, city.slug)}
                    className="group flex items-baseline justify-between gap-3"
                  >
                    <span className="font-display kit text-3xl group-hover:underline">
                      {city.title}
                    </span>
                    <span className="shrink-0 rounded-full bg-[var(--color-brand)] px-3 py-1 text-xs font-black text-zinc-950 uppercase italic">
                      {verb} →
                    </span>
                  </Link>
                  {city.suburbs.length > 0 ? (
                    <>
                      <p className="mt-1 text-xs font-black tracking-widest uppercase opacity-60">
                        {city.suburbs.length}{" "}
                        {city.suburbs.length === 1 ? "area" : "areas"}
                      </p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {city.suburbs.slice(0, SUBURB_PREVIEW).map((suburb) => (
                          <li key={suburb.id}>
                            <Link
                              href={intentPath(
                                intent,
                                activitySlug,
                                suburb.slug,
                              )}
                              className={`inline-flex min-h-8 items-center rounded-full px-3 text-xs font-semibold transition-colors ${
                                dark
                                  ? "bg-white/10 text-white hover:bg-[var(--color-brand)] hover:text-zinc-950"
                                  : "bg-white text-zinc-700 hover:bg-zinc-950 hover:text-white"
                              }`}
                            >
                              {suburb.title}
                            </Link>
                          </li>
                        ))}
                        {city.suburbs.length > SUBURB_PREVIEW ? (
                          <li>
                            <Link
                              href={intentPath(intent, activitySlug, city.slug)}
                              className="inline-flex min-h-8 items-center px-2 text-xs font-semibold opacity-60 hover:opacity-100"
                            >
                              +{city.suburbs.length - SUBURB_PREVIEW} more
                            </Link>
                          </li>
                        ) : null}
                      </ul>
                    </>
                  ) : null}
                </li>
              );
            })}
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
