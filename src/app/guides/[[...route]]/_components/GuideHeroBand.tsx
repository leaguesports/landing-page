import { ConversionKit } from "@/components/conversion/ConversionKit";
import type { CtaPairTone } from "@/components/conversion/CtaPair";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import {
  Crumbs,
  KitName,
  Pill,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import {
  guideCtaSlot,
  type GuideHeroVisual,
  type GuideIntent,
} from "@/lib/guides/presentation";
import { sanityHotspotObjectPosition } from "@/lib/sanity-image";
import Image from "next/image";

export function GuideHeroBand({
  visual,
  title,
  description,
  intent,
  sport,
  slug,
  matrix,
  mainImage,
  venueCount = 0,
}: {
  visual: GuideHeroVisual;
  title: string;
  description?: string | null;
  intent: GuideIntent;
  sport: string | null;
  slug: string;
  matrix: CtaMatrix;
  mainImage?: unknown;
  /** Venues listed in the guide, shown on the hero ticket. */
  venueCount?: number;
}) {
  const tone: CtaPairTone = intent === "watch" ? "watch" : "play";
  const sportLabel = sport
    ? sport.charAt(0).toUpperCase() + sport.slice(1)
    : null;
  const eyebrow = [
    sportLabel,
    intent === "watch" ? "Watch guide" : "Play guide",
  ]
    .filter(Boolean)
    .join(" · ");
  const objectPosition =
    visual.kind === "image"
      ? sanityHotspotObjectPosition(mainImage)
      : undefined;
  const longestWord = Math.max(
    ...title.split(/\s+/).map((word) => word.length),
  );

  return (
    <section className="relative" data-guide-hero={visual.kind}>
      <IconPattern
        color="#0b0f0c"
        opacity={0.05}
        className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
      />
      <Confetti
        colors={["#3dff8a", "#ff4d2e", "#0b0f0c"]}
        count={10}
        seed={21}
        className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
      />
      <div
        className={`${wrap} relative grid items-center gap-14 pt-8 pb-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-12 lg:pb-20`}
      >
        <div className="relative z-10 min-w-0">
          <Crumbs
            items={[
              ["Home", "/"],
              ["Guides", "/guides"],
            ]}
          />
          <div className="mt-5">
            <Pill>{eyebrow}</Pill>
          </div>
          <h1
            className={`${kitType} mt-5 leading-[0.88] text-zinc-950 ${
              longestWord > 11
                ? "text-[2.1rem] sm:text-[4rem]"
                : "text-[2.8rem] sm:text-[4.5rem]"
            }`}
          >
            <KitName name={title} />
          </h1>
          {description ? (
            <p className="mt-5 max-w-xl text-lg font-semibold text-zinc-700">
              {description}
            </p>
          ) : null}
          <div className="mt-8">
            <ConversionKit
              surface="light"
              matrix={matrix}
              tone={tone}
              sport={sport}
              sourcePage={`/guides/${slug}`}
              pageKey={`guide:${slug}`}
              pageType="guide"
              slug={slug}
              slot={guideCtaSlot("hero")}
              showSticky
              showFallback={false}
            />
          </div>
        </div>

        <div className="relative">
          <Dots
            color="#0b0f0c"
            className="-top-8 -left-8 h-32 w-40 opacity-25"
          />
          <div className="absolute top-5 -right-5 bottom-[-1.25rem] left-5 overflow-hidden rounded-[1.75rem] bg-[var(--color-brand)]">
            <IconPattern color="#0b0f0c" opacity={0.12} size={22} gap={48} />
          </div>
          <div className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem] bg-[#0b0f0c]">
            {visual.kind === "image" ? (
              <Image
                src={visual.src}
                alt=""
                fill
                priority
                className="object-cover"
                sizes="(min-width: 1024px) 36rem, 100vw"
                style={objectPosition ? { objectPosition } : undefined}
              />
            ) : (
              <IconPattern color="#3dff8a" opacity={0.1} size={22} gap={50} />
            )}
          </div>
          {venueCount > 0 ? (
            <a
              href="#venues"
              className="absolute -bottom-8 -left-4 flex items-stretch overflow-hidden rounded-2xl bg-[#0b0f0c] text-white shadow-[0_20px_40px_rgba(0,0,0,0.25)] sm:-left-10"
            >
              <span className="flex flex-col justify-center px-5 py-4">
                <span className="text-[11px] font-black tracking-widest uppercase opacity-60">
                  In this guide
                </span>
                <span className={`${kitType} text-2xl`}>
                  {venueCount} {intent === "watch" ? "bars" : "venues"}
                </span>
              </span>
              <span className="flex items-center bg-[var(--color-brand)] px-4 text-xl font-black text-[#0b0f0c]">
                ↓
              </span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
