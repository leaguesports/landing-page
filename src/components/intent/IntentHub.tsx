import type { IntentKind } from "@/lib/intent/paths";
import { KitBackdrop } from "@/components/decor/KitBackdrop";

type IntentHubProps = {
  intent: IntentKind;
  activityName?: string | null;
  activitySlug?: string | null;
};

/** Sport page header: same shape as the city pages' header. */
export function IntentHub({ intent, activityName }: IntentHubProps) {
  const isWatch = intent === "watch";
  const verb = isWatch ? "Watch" : "Play";
  const name = activityName ?? "sport";

  return (
    <section className="relative overflow-hidden border-b border-zinc-100 bg-white px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <KitBackdrop />
      <div className="relative mx-auto max-w-7xl">
        <p className="kit-pill mb-4">
          {verb} · {isWatch ? "Bars & fan zones" : "Courts & clubs"}
        </p>
        <h1 className="font-display kit max-w-4xl text-5xl text-zinc-950 sm:text-6xl lg:text-7xl">
          {isWatch ? `Where to watch ${name}` : `Where to play ${name}`}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-600">
          {isWatch
            ? `Pick a city to see every bar and fan zone showing ${name}.`
            : `Pick a city to see every court, club and venue for ${name}.`}
        </p>
      </div>
    </section>
  );
}
