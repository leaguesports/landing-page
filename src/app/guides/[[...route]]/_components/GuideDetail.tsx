import { FaqAnswerText } from "@/components/faq/FaqAnswerText";
import { ConversionKit } from "@/components/conversion/ConversionKit";
import { CtaPair } from "@/components/conversion/CtaPair";
import { selectCtaMatrix } from "@/lib/conversion/cta-matrix";
import { guideConversionIntent } from "@/lib/conversion/deep-links";
import { getGuideFaqs, type GuideFaq } from "@/data/guides/faqs";
import { normalizeGuideContent } from "@/lib/guides/portableText";
import {
  extractGuideTocHeadings,
  guideCtaSlot,
  guideHeadingIdMap,
  guideHeroVisual,
  guideSportFromText,
  headingAccentClass,
  splitGuideContentForInlineCta,
} from "@/lib/guides/presentation";
import { stripMatchingFaqBlocks } from "@/lib/guides/stripFaqBlocks";
import {
  isGuideVenueCardPilot,
  parseWatchGuideVenueCards,
  type WatchGuideVenueCards,
} from "@/lib/guides/venueCards";
import type { GuideVenueMedia } from "@/lib/guides/venueMedia";
import { getGuideVenueMedia } from "@/lib/guides/venueMediaLookup";
import { safeSanityImageUrl, sanityImageAssetId } from "@/lib/sanity-image";
import type { PortableTextComponents } from "@portabletext/react";
import type { CtaMatrix } from "@/lib/conversion/cta-matrix";
import { PortableText } from "next-sanity";
import type { Guide } from "../actions";
import { createGuidePortableTextComponents } from "../textComponents";
import { Confetti, IconPattern } from "@/components/decor/SportPatterns";
import { kitType, wrap } from "@/components/follow/FollowKit";
import { GuideBestForChips } from "./GuideBestForChips";
import { getGuideJsonLd } from "./guideJsonLd";
import { guideDisplayTitle } from "@/lib/seo/document-title";
import { GuideHeroBand } from "./GuideHeroBand";
import { GuideToc } from "./GuideToc";
import { GuideUpcomingFixtures } from "./GuideUpcomingFixtures";
import { GuideVenueCardList } from "./GuideVenueCardList";

function GuideFaqSection({ faqs }: { faqs: GuideFaq[] }) {
  if (faqs.length === 0) return null;

  return (
    <section
      id="faq"
      aria-labelledby="guide-faq-heading"
      className="scroll-mt-24 py-12 sm:py-16"
    >
      <div className={wrap}>
        <h2
          id="guide-faq-heading"
          className={`${kitType} text-4xl leading-[0.9] text-zinc-950 sm:text-5xl`}
        >
          Questions
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {faqs.map((faq) => (
            <article
              key={faq.question}
              className="rounded-3xl border-l-4 border-[var(--color-brand)] bg-[#f3f5f2] p-6 sm:p-7"
            >
              <h3 className="text-lg font-black text-zinc-950 sm:text-xl">
                {faq.question}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-zinc-700">
                <FaqAnswerText text={faq.answer} />
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function GuideWatchVenueBody({
  parsed,
  portableText,
  accentClass,
  sport,
  matrix,
  pageSlug,
  venueMedia,
}: {
  parsed: Extract<WatchGuideVenueCards, { status: "ready" }>;
  portableText: PortableTextComponents;
  accentClass: string;
  sport: string | null;
  matrix: CtaMatrix;
  pageSlug: string;
  venueMedia: Map<string, GuideVenueMedia>;
}) {
  return (
    <>
      <PortableText value={parsed.lead} components={portableText} />
      {parsed.bestFor ? (
        <GuideBestForChips
          id={parsed.bestFor.id}
          title={parsed.bestFor.title}
          items={parsed.bestFor.items}
          accentClass={accentClass}
        />
      ) : null}
      {parsed.upcoming ? (
        <GuideUpcomingFixtures
          id={parsed.upcoming.id}
          title={parsed.upcoming.title}
          intro={parsed.upcoming.intro}
          fixtures={parsed.upcoming.fixtures}
          seeAllHref={parsed.upcoming.seeAllHref}
          accentClass={accentClass}
        />
      ) : null}
      <GuideVenueCardList
        venues={parsed.venues}
        media={venueMedia}
        sport={sport}
        matrix={matrix}
        pageSlug={pageSlug}
      />
      {parsed.tail.length > 0 ? (
        <PortableText value={parsed.tail} components={portableText} />
      ) : null}
    </>
  );
}

export async function GuideDetail({ guide }: { guide: Guide }) {
  const faqs = getGuideFaqs(guide.slug);
  const jsonLd = getGuideJsonLd(guide, faqs);
  const stripped =
    faqs.length > 0
      ? stripMatchingFaqBlocks(guide.content, faqs)
      : (guide.content ?? []);
  const content = normalizeGuideContent(stripped);
  const intent = guideConversionIntent(guide);
  const sport = guideSportFromText([
    guide.slug,
    guide.title,
    guide.description,
    ...(guide.keywords ?? []),
  ]);
  const imageUrl = safeSanityImageUrl(guide.mainImage, {
    width: 1920,
    height: 1080,
  });
  const visual = guideHeroVisual({ imageUrl, sport, intent });
  const headings = extractGuideTocHeadings(content);
  const headingIds = guideHeadingIdMap(headings);
  const { before, after } = splitGuideContentForInlineCta(content);
  const matrix = selectCtaMatrix({
    pageType: "guide",
    guideIntent: intent,
    sport,
    relatedHref: "/guides",
  });
  const tone = intent === "watch" ? "watch" : "play";
  const portableText = createGuidePortableTextComponents({
    intent,
    headingIds,
    skipImageAssetId: sanityImageAssetId(guide.mainImage),
  });
  const endSlot = guideCtaSlot("end");
  const midSlot = guideCtaSlot("mid");
  const venueCards = isGuideVenueCardPilot(guide.slug)
    ? parseWatchGuideVenueCards(content)
    : null;
  if (venueCards?.status === "skip") {
    console.warn("[guides] venue cards skipped", guide.slug, venueCards.reason);
  }
  // Await media here so the card list is in the first HTML, directly under
  // Upcoming. A Suspense hole streams the tail (Watch by sport / FAQ / Find a
  // screening) first and parks the cards in a hidden payload after the footer.
  const venueMedia =
    venueCards?.status === "ready"
      ? await getGuideVenueMedia(
          venueCards.venues.flatMap((venue) =>
            venue.slug ? [venue.slug] : [],
          ),
        )
      : new Map<string, GuideVenueMedia>();
  const accentClass = headingAccentClass(intent);

  return (
    <div className="min-h-screen bg-white pb-24 text-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <GuideHeroBand
        visual={visual}
        title={guideDisplayTitle(guide.title)}
        description={guide.description}
        intent={intent}
        sport={sport}
        slug={guide.slug}
        matrix={matrix}
        mainImage={guide.mainImage}
        venueCount={
          venueCards?.status === "ready" ? venueCards.venues.length : 0
        }
      />

      <section id="content" className="scroll-mt-24 py-12 sm:py-16">
        <div
          className={`${wrap} lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16`}
        >
          <aside className="hidden lg:order-2 lg:block">
            <div className="sticky top-24 space-y-8">
              <GuideToc headings={headings} variant="rail" />
              <div
                className="relative overflow-hidden rounded-3xl bg-[#0b0f0c] p-6 text-white"
                data-cta-slot={midSlot}
              >
                <IconPattern
                  color="#3dff8a"
                  opacity={0.08}
                  size={22}
                  gap={50}
                />
                <p className={`${kitType} relative text-3xl leading-[0.9]`}>
                  {intent === "watch" ? (
                    <>
                      Where&apos;s it
                      <br />
                      showing?
                    </>
                  ) : (
                    <>
                      Find a
                      <br />
                      game.
                    </>
                  )}
                </p>
                <p className="relative mt-2 mb-5 text-sm font-semibold text-white/70">
                  {intent === "watch"
                    ? "Check which venues are screening the next big game."
                    : "Courts, clubs and venues near you."}
                </p>
                <div className="relative">
                  <CtaPair
                    matrix={matrix}
                    slot={midSlot}
                    tone={tone}
                    sport={sport}
                    slug={guide.slug}
                  />
                </div>
              </div>
            </div>
          </aside>
          <div className="min-w-0 lg:order-1 [&_[data-guide-kicker]+p]:text-lg [&_[data-guide-kicker]+p]:leading-relaxed [&_[data-guide-kicker]+p]:font-semibold [&_[data-guide-kicker]+p]:text-zinc-950 sm:[&_[data-guide-kicker]+p]:text-xl">
            <div className="lg:hidden">
              <GuideToc headings={headings} />
            </div>
            {venueCards?.status === "ready" ? (
              <GuideWatchVenueBody
                parsed={venueCards}
                portableText={portableText}
                accentClass={accentClass}
                sport={sport}
                matrix={matrix}
                pageSlug={guide.slug}
                venueMedia={venueMedia}
              />
            ) : (
              <PortableText value={before} components={portableText} />
            )}
            {venueCards?.status !== "ready" && after.length > 0 ? (
              <aside
                className="relative my-12 overflow-hidden rounded-3xl bg-[#0b0f0c] px-6 py-7 text-white sm:px-8"
                data-cta-slot={midSlot}
              >
                <IconPattern
                  color="#3dff8a"
                  opacity={0.08}
                  size={22}
                  gap={50}
                />
                <p className={`${kitType} relative mb-4 text-2xl sm:text-3xl`}>
                  {intent === "watch" ? "Find a screening" : "Play nearby"}
                </p>
                <div className="relative">
                  <CtaPair
                    matrix={matrix}
                    slot={midSlot}
                    tone={tone}
                    sport={sport}
                    slug={guide.slug}
                  />
                </div>
              </aside>
            ) : null}
            {venueCards?.status !== "ready" && after.length > 0 ? (
              <PortableText value={after} components={portableText} />
            ) : null}
          </div>
        </div>
      </section>

      <GuideFaqSection faqs={faqs} />

      <section className={`${wrap} pt-4 pb-12 sm:pb-16`}>
        <div className="relative overflow-hidden rounded-[2rem] bg-[#0b0f0c] px-8 py-12 text-white sm:px-14">
          <span className="absolute inset-y-0 right-0 w-1/2 translate-x-16 -skew-x-12 overflow-hidden bg-[var(--color-brand)] opacity-90">
            <IconPattern color="#0b0f0c" opacity={0.14} size={26} gap={60} />
          </span>
          <Confetti
            colors={["#3dff8a", "#ff4d2e"]}
            count={8}
            seed={11}
            className="opacity-70 [mask-image:linear-gradient(90deg,black,transparent_50%)]"
          />
          <div className="relative max-w-lg">
            <h2 className={`${kitType} text-5xl leading-[0.85] sm:text-6xl`}>
              {intent === "watch" ? (
                <>
                  Pick your
                  <br />
                  spot.
                </>
              ) : (
                <>
                  Get out
                  <br />
                  and play.
                </>
              )}
            </h2>
            <p className="mt-3 mb-6 font-semibold opacity-80">
              {intent === "watch"
                ? "See which venues are showing the next big game near you."
                : "Find courts, clubs and venues near you."}
            </p>
            <ConversionKit
              matrix={matrix}
              tone={tone}
              sport={sport}
              sourcePage={`/guides/${guide.slug}`}
              pageKey={`guide:${guide.slug}`}
              pageType="guide"
              slug={guide.slug}
              slot={endSlot}
              showSticky={false}
              showFallback
            />
          </div>
        </div>
      </section>
    </div>
  );
}
