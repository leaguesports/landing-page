import { ConversionKit } from "@/components/conversion/ConversionKit";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import type { IntentAmenityStat } from "@/lib/intent/enrichment";
import type { IntentActivity } from "@/lib/intent/activity";
import type { IntentKind } from "@/lib/intent/paths";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

type IntentHeroProps = {
  intent: IntentKind;
  activity: IntentActivity;
  locationTitle: string;
  locationSlug: string;
  heading: string;
  introParagraphs: string[];
  venueCount: number;
  amenityStats?: IntentAmenityStat[];
  matrix: CtaMatrix;
  sourcePage: string;
};

export function IntentHero({
  intent,
  activity,
  locationTitle,
  heading,
  introParagraphs,
  venueCount,
  amenityStats = [],
  matrix,
  locationSlug,
  sourcePage,
}: IntentHeroProps) {
  const verb = intent === "watch" ? "Watch" : "Play";

  return (
    <section className="relative overflow-hidden border-b border-zinc-100">
      <KitBackdrop />

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <p className="kit-pill mb-4">
          {verb} · {locationTitle}
        </p>
        <h1 className="font-display kit max-w-4xl text-5xl text-zinc-950 sm:text-6xl lg:text-7xl">
          {heading}
        </h1>

        <div className="mt-5 max-w-2xl space-y-3 text-base leading-relaxed text-zinc-600">
          {introParagraphs.map((paragraph, index) => (
            <p
              key={paragraph.slice(0, 48)}
              className={index > 0 ? "hidden sm:block" : undefined}
            >
              {paragraph}
            </p>
          ))}
        </div>

        {(venueCount > 0 || amenityStats.length > 0) && (
          <ul
            className="mt-6 flex flex-wrap gap-2"
            aria-label="Listing highlights"
          >
            <li className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800">
              {venueCount} {venueCount === 1 ? "venue" : "venues"}
            </li>
            {(intent === "watch"
              ? amenityStats.filter(
                  (stat) => stat.key === "screens" || stat.key === "parking",
                )
              : amenityStats.slice(0, 4)
            ).map((stat) => (
              <li
                key={stat.key}
                className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${"border-zinc-200 bg-white text-zinc-800"}`}
              >
                {intent === "watch"
                  ? stat.key === "screens"
                    ? `${stat.count} with screens`
                    : `${stat.count} with parking`
                  : stat.label}
              </li>
            ))}
            <li className="inline-flex rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-600">
              {activity.name}
            </li>
          </ul>
        )}

        <div className="mt-8">
          <ConversionKit
            surface="light"
            matrix={matrix}
            tone={intent === "watch" ? "watch" : "play"}
            sport={activity.sportSlug || activity.slug}
            sportName={activity.name}
            city={locationSlug}
            cityName={locationTitle}
            sourcePage={sourcePage}
            pageKey={`${intent}:${activity.slug}:${locationSlug}`}
            pageType={
              intent === "watch" ? "watch_city_sport" : "play_city_sport"
            }
            showSticky
            showFallback={false}
          />
        </div>
      </div>
    </section>
  );
}
