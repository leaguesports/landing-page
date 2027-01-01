import { ConversionKit } from "@/components/conversion/ConversionKit";
import { DeepLinkLand } from "@/components/conversion/DeepLinkLand";
import { Confetti, Dots, IconPattern } from "@/components/decor/SportPatterns";
import { VenuePhotoFallback } from "@/components/decor/VenuePhotoFallback";
import {
  Crumbs,
  KitName,
  Pill,
  Scoreboard,
  Tabs,
  k,
  kitType,
  wrap,
} from "@/components/follow/FollowKit";
import { SpecialOffer } from "@/components/specials/SpecialOffer";
import { TrackedCtaLink } from "@/components/conversion/TrackedCtaLink";
import { selectCtaMatrix } from "@/lib/conversion/cta-matrix";
import {
  hasVenueWhatsAppContact,
  isVenueClaimable,
  resolveVenueWhatsAppCta,
} from "@/lib/venues/contact-cta";
import { venueChipLocationSlug } from "@/lib/venues/chips";
import { scoreboardHeroImage } from "@/lib/venues/gallery";
import {
  venueContactLinks,
  venueHoursLine,
  venuePlayPlace,
  type VenueContactLink,
} from "@/lib/venues/page-template";
import { isRemoteVenuePhoto, sanityImageUrl } from "@/lib/venues/photo";
import {
  isPlayResultsSportLabel,
  venueShowsFindFixtures,
  venueSupportsPlayResults,
} from "@/lib/venues/play-chrome";
import { venueSupportsWatch } from "@/lib/venues/watch-chrome";
import {
  venueDirectoryLinks,
  venueFacilityChips,
  venueProfileAbout,
  venueProfileCrumbs,
  venueProfileEyebrow,
  venueProfileFaqs,
  venueProfileHeadings,
  venueProfileKind,
  venueProfileLede,
} from "@/lib/venues/profile-seo";
import {
  reserveHrefForSpecial,
  reserveHrefForVenue,
  reserveMessageForSpecial,
} from "@/lib/specials/match";
import type { VenueSpecial } from "@/sanity/schemaTypes/special";
import type { WatchVenueWeek } from "@/lib/venues/watch-week";
import { hasVenueCoordinates, type VenueDetail } from "@/services/venues";
import {
  ChevronRight,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { VenueClaimBar } from "./VenueClaimBar";
import { VenueFixtureRows } from "./VenueFixtureRows";
import { VenueFollowButton } from "./VenueFollowButton";
import { VenueMap } from "./VenueMap";

const ICON =
  "inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f5f2] text-zinc-900 transition-colors hover:bg-[var(--color-brand)]";

function ContactIcon({ kind }: { kind: VenueContactLink["kind"] }) {
  const className = "h-4 w-4";
  if (kind === "phone") return <Phone className={className} aria-hidden />;
  if (kind === "email") return <Mail className={className} aria-hidden />;
  if (kind === "website") return <Globe className={className} aria-hidden />;
  return <MessageCircle className={className} aria-hidden />;
}

function Block({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="mt-12 scroll-mt-24 sm:mt-14"
      aria-labelledby={`${id}-title`}
    >
      <h2
        id={`${id}-title`}
        className={`${kitType} max-w-full text-3xl leading-[0.9] text-zinc-950 sm:text-4xl`}
      >
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function addressLines(venue: VenueDetail): string[] {
  const { street, suburb, city, province, postcode } = venue.address;
  const lines: string[] = [];
  const streetLine = street?.trim() ?? "";
  const suburbLine = suburb?.trim() ?? "";
  const cityLine = [city?.trim(), postcode?.trim()].filter(Boolean).join(" ");
  const provinceLine = province?.trim() ?? "";
  if (streetLine) lines.push(streetLine);
  if (suburbLine && suburbLine.toLowerCase() !== streetLine.toLowerCase()) {
    lines.push(suburbLine);
  }
  if (cityLine && cityLine.toLowerCase() !== suburbLine.toLowerCase()) {
    lines.push(cityLine);
  }
  if (
    provinceLine &&
    provinceLine.toLowerCase() !== city?.trim().toLowerCase() &&
    provinceLine.toLowerCase() !== suburbLine.toLowerCase()
  ) {
    lines.push(provinceLine);
  }
  return lines;
}

function VenuePhoto({
  src,
  alt,
  priority = false,
  sizes,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  if (isRemoteVenuePhoto(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        className="object-cover"
        sizes={sizes}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

function VenueHeroPhoto({
  venue,
  place,
}: {
  venue: VenueDetail;
  place: string;
}) {
  const hero = scoreboardHeroImage(venue);
  const heroUrl = hero
    ? sanityImageUrl(hero, { width: 1400, height: 1100 })
    : undefined;
  const thumbs = (venue.gallery ?? [])
    .map((item) => ({
      alt: item.alt?.trim() || venue.name,
      url: sanityImageUrl(item.image, { width: 600, height: 450 }),
    }))
    .filter((item): item is { alt: string; url: string } => Boolean(item.url));
  const main = heroUrl ?? thumbs[0]?.url;
  const alt = `${venue.name}${place ? ` in ${place}` : ""}`;
  const usingGalleryHero = hero === venue.gallery?.[0]?.image;
  const rest = (usingGalleryHero || !heroUrl ? thumbs.slice(1) : thumbs).slice(
    0,
    3,
  );
  return (
    <div className="relative">
      <Dots color="#0b0f0c" className="-top-8 -left-8 h-32 w-40 opacity-25" />
      <div
        className="absolute top-5 -right-5 bottom-[-1.25rem] left-5 overflow-hidden rounded-[1.75rem]"
        style={{ background: k.main }}
      >
        <IconPattern color="#0b0f0c" opacity={0.12} size={22} gap={48} />
      </div>
      <div className="relative aspect-[4/3.2] overflow-hidden rounded-[1.75rem] bg-[#0b0f0c]">
        {main ? (
          <VenuePhoto
            src={main}
            alt={alt}
            priority
            sizes="(min-width: 1024px) 36rem, 100vw"
          />
        ) : (
          <VenuePhotoFallback name={venue.name} />
        )}
      </div>
      {rest.length > 0 ? (
        <ul
          className="absolute right-4 -bottom-8 left-4 grid gap-2 rounded-2xl bg-white p-2 sm:right-auto sm:-left-10"
          style={{
            gridTemplateColumns: `repeat(${rest.length}, minmax(0, 1fr))`,
          }}
        >
          {rest.map((thumb) => (
            <li
              key={thumb.url}
              className="relative aspect-[4/3] overflow-hidden rounded-xl sm:w-32"
            >
              <VenuePhoto src={thumb.url} alt={thumb.alt} sizes="8rem" />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export async function VenueProfile({
  venue,
  mapsUrl,
  jsonLd,
  week,
  specials,
}: {
  venue: VenueDetail;
  mapsUrl: string;
  jsonLd: unknown;
  week: WatchVenueWeek | null;
  specials: VenueSpecial[];
}) {
  const kind = venueProfileKind(venue);
  const headings = venueProfileHeadings(venue);
  const place = venuePlayPlace(venue.address);
  const lines = addressLines(venue);
  const about = venueProfileAbout(venue.description);
  const chips = venueFacilityChips(venue);
  const sports = venueDirectoryLinks(venue);
  const faqs = venueProfileFaqs(venue);
  const hours = venueHoursLine(venue);
  const crumbs = venueProfileCrumbs(venue);
  const contacts = venueContactLinks(venue);
  const showWatch = kind === "watch" || kind === "hybrid";
  const showBook = contacts.length > 0;
  const claimable = isVenueClaimable(venue);
  const citySlug = venueChipLocationSlug(venue.address) || null;
  const primarySport =
    venue.sports.find((sport) =>
      isPlayResultsSportLabel(sport.slug ?? sport.name),
    )?.slug ??
    venue.sports[0]?.slug ??
    venue.broadcasts[0]?.slug ??
    null;
  const whatsApp = resolveVenueWhatsAppCta(venue);
  const matrix = selectCtaMatrix({
    pageType: "venue",
    sport: primarySport,
    city: citySlug,
    venueSlug: venue.slug,
    hasScorecard: venueSupportsPlayResults(venue),
    supportsFixtures: venueShowsFindFixtures(venue, venueSupportsWatch(venue)),
    hasDirections: true,
    directionsHref: mapsUrl,
    hasWhatsApp: hasVenueWhatsAppContact(venue) && whatsApp.kind === "whatsapp",
    whatsAppHref: whatsApp.kind === "whatsapp" ? whatsApp.href : null,
  });
  const sectionTabs = [
    about.length > 0 ? { id: "about", label: "About" } : null,
    showBook ? { id: "book", label: "Book" } : null,
    showWatch && week ? { id: "fixtures", label: "Fixtures" } : null,
    faqs.length > 0 ? { id: "questions", label: "Questions" } : null,
    sports.length > 0 ? { id: "sports", label: "Sports" } : null,
  ].filter((tab): tab is { id: string; label: string } => tab !== null);
  const longestWord = Math.max(
    ...headings.shortName.split(" ").map((word) => word.length),
  );
  const stats: [string, string][] = [
    typeof venue.rating === "number"
      ? ([`${venue.rating.toFixed(1)}★`, "Rating"] as [string, string])
      : null,
    showWatch && week && week.cards.length > 0
      ? ([String(week.cards.length), "Games this week"] as [string, string])
      : null,
    sports.length > 0
      ? ([String(sports.length), sports.length === 1 ? "Sport" : "Sports"] as [
          string,
          string,
        ])
      : null,
    chips.length > 0
      ? ([String(chips.length), "Features"] as [string, string])
      : null,
    venue.is_verified ? (["✓", "Verified"] as [string, string]) : null,
  ]
    .filter((stat): stat is [string, string] => stat !== null)
    .slice(0, 4);

  return (
    <div data-venue-kind={kind}>
      <DeepLinkLand pageType="venue" slug={venue.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-white pb-24 text-zinc-950">
        <article>
          <header className="relative">
            <IconPattern
              color="#0b0f0c"
              opacity={0.05}
              className="[mask-image:linear-gradient(90deg,black,transparent_55%)]"
            />
            <Confetti
              colors={["#3dff8a", "#ff4d2e", "#0b0f0c"]}
              count={10}
              seed={12}
              className="opacity-60 [mask-image:linear-gradient(90deg,black_0%,transparent_45%)]"
            />
            <div
              className={`${wrap} relative grid items-center gap-14 pt-8 pb-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-12 lg:pb-20`}
            >
              <div className="relative z-10 min-w-0">
                <Crumbs
                  items={crumbs.map((crumb, index) => [
                    index === crumbs.length - 1
                      ? headings.shortName
                      : crumb.name,
                    index === crumbs.length - 1 ? null : crumb.path,
                  ])}
                />

                <div className="mt-5">
                  <Pill>{venueProfileEyebrow(venue)}</Pill>
                </div>
                <h1
                  className={`${kitType} mt-5 leading-[0.85] text-zinc-950 ${
                    longestWord > 9
                      ? "text-[2.6rem] sm:text-[4.5rem]"
                      : headings.shortName.length > 18
                        ? "text-[2.8rem] sm:text-[4.5rem]"
                        : "text-[3.4rem] sm:text-[6rem]"
                  }`}
                >
                  <KitName name={headings.shortName} />
                </h1>
                {place ? (
                  <p className="mt-4 inline-flex items-center gap-1.5 text-lg font-semibold text-zinc-700">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-zinc-400"
                      aria-hidden
                    />
                    {place}
                  </p>
                ) : null}
                {chips.length > 0 ? (
                  <ul
                    className="mt-4 flex flex-wrap gap-2"
                    aria-label="At a glance"
                  >
                    {chips.slice(0, 6).map((chip) => (
                      <li
                        key={chip}
                        className="rounded-full bg-[#f3f5f2] px-3.5 py-1.5 text-sm font-bold text-zinc-800 first:bg-[var(--color-brand)] first:text-[#0b0f0c]"
                      >
                        {chip}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {specials.length > 0 ? (
                  <div className="mt-6 space-y-3">
                    {specials.map((special) => {
                      const message = reserveMessageForSpecial(special);
                      const href =
                        reserveHrefForSpecial(special, message) ??
                        reserveHrefForVenue(venue, message);
                      return (
                        <SpecialOffer
                          key={special.id}
                          title={special.title}
                          offer={special.offer}
                          imageUrl={special.imageUrl}
                          imageAlt={special.imageAlt}
                          href={href}
                          pageType="venue"
                          slug={venue.slug}
                          surface="light"
                          venueName={venue.name}
                        />
                      );
                    })}
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-600">
                  {typeof venue.rating === "number" ? (
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-[#0b0f0c] px-3 py-1 font-black text-white italic">
                      <Star
                        className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                        aria-hidden
                      />
                      <span>{venue.rating.toFixed(1)}</span>
                    </p>
                  ) : null}
                  {venue.is_verified ? (
                    <p className="rounded-full bg-[#0b0f0c] px-3 py-1 font-black text-[var(--color-brand)] uppercase italic">
                      Verified
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <ConversionKit
                    surface="light"
                    matrix={matrix}
                    tone={showWatch && !primarySport ? "watch" : "play"}
                    sport={primarySport}
                    city={citySlug}
                    slug={venue.slug}
                    sourcePage={`/venues/${venue.slug}`}
                    pageKey={`venue:${venue.slug}`}
                    pageType="venue"
                    showSticky
                    showFallback={false}
                    stickyOffsetClassName={claimable ? "bottom-28" : ""}
                  />
                  {contacts.map((link) => (
                    <TrackedCtaLink
                      key={link.kind}
                      href={link.href}
                      ctaId={`contact_${link.kind}`}
                      pageType="venue"
                      slot="hero"
                      slug={venue.slug}
                      sport={primarySport}
                      city={citySlug}
                      className={ICON}
                      aria-label={link.label}
                      {...(link.kind === "phone" || link.kind === "email"
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      <ContactIcon kind={link.kind} />
                    </TrackedCtaLink>
                  ))}
                  <VenueFollowButton
                    venueCmsId={venue._id}
                    venueName={venue.name}
                    venueSlug={venue.slug}
                    variant="secondary"
                  />
                </div>
              </div>
              <VenueHeroPhoto venue={venue} place={place} />
            </div>
          </header>

          {stats.length > 1 ? (
            <div className={`${wrap} mt-6 sm:mt-10`}>
              <Scoreboard stats={stats} />
            </div>
          ) : null}

          <div className="mt-8">
            <Tabs items={sectionTabs.map((tab) => [tab.label, tab.id])} />
          </div>

          <div className={`${wrap} pb-8 sm:pb-12`}>
            <div className="mt-10 grid w-full min-w-0 grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-12">
              <div className="min-w-0 overflow-x-clip">
                <p className="text-xl leading-relaxed font-semibold text-zinc-800">
                  {venueProfileLede(venue)}
                </p>

                {about.length > 0 ? (
                  <Block id="about" title={headings.about}>
                    <div className="space-y-4 text-base leading-relaxed text-zinc-700">
                      {about.map((block, index) => {
                        const key = `${index}-${block.text}`;
                        if (block.kind === "heading") {
                          return (
                            <h3
                              key={key}
                              className="pt-2 text-lg font-bold text-zinc-950"
                            >
                              {block.text}
                            </h3>
                          );
                        }
                        if (block.kind === "item") {
                          return (
                            <p key={key} className="flex gap-3">
                              <span aria-hidden>•</span>
                              <span>{block.text}</span>
                            </p>
                          );
                        }
                        return <p key={key}>{block.text}</p>;
                      })}
                    </div>
                  </Block>
                ) : null}

                {showBook ? (
                  <Block id="book" title={headings.book}>
                    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
                      {contacts.map((link) => {
                        const title =
                          link.kind === "phone"
                            ? "Call"
                            : link.kind === "email"
                              ? "Email"
                              : link.kind === "whatsapp"
                                ? "WhatsApp"
                                : "Website";
                        const description =
                          link.kind === "phone"
                            ? `Call ${headings.shortName} to reserve.`
                            : link.kind === "email"
                              ? `Email ${headings.shortName} to reserve.`
                              : link.kind === "whatsapp"
                                ? `Message ${headings.shortName} on WhatsApp to reserve.`
                                : `Visit the ${headings.shortName} website.`;
                        return (
                          <li key={link.kind}>
                            <a
                              href={link.href}
                              className="flex items-center justify-between gap-4 py-4 transition-colors hover:text-emerald-800"
                              {...(link.kind === "phone" ||
                              link.kind === "email"
                                ? {}
                                : {
                                    target: "_blank",
                                    rel: "noopener noreferrer",
                                  })}
                            >
                              <span className="min-w-0">
                                <span className="block text-base font-black text-zinc-950">
                                  {title}
                                </span>
                                <span className="mt-0.5 block text-sm leading-relaxed text-zinc-600">
                                  {description}
                                </span>
                              </span>
                              <ChevronRight
                                className="h-4 w-4 shrink-0 text-zinc-400"
                                aria-hidden
                              />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </Block>
                ) : null}

                {showWatch && week ? (
                  <Block id="fixtures" title={headings.fixtures}>
                    <VenueFixtureRows days={week.days} cards={week.cards} />
                  </Block>
                ) : null}

                {faqs.length > 0 ? (
                  <Block id="questions" title={headings.faq}>
                    <dl className="space-y-3">
                      {faqs.map((faq) => (
                        <div
                          key={faq.question}
                          className="relative rounded-2xl bg-[#f3f5f2] py-4 pr-4 pl-6 before:absolute before:top-4 before:bottom-4 before:left-0 before:w-1.5 before:rounded-r-full before:bg-[var(--color-brand)]"
                        >
                          <dt className="text-base font-black text-zinc-950">
                            {faq.question}
                          </dt>
                          <dd className="mt-1 text-sm leading-relaxed text-zinc-600">
                            {faq.answer}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </Block>
                ) : null}

                {sports.length > 0 ? (
                  <Block id="sports" title={headings.sports}>
                    <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
                      {sports.map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            className="flex items-center justify-between gap-4 py-4 transition-colors hover:text-emerald-800"
                          >
                            <span className="min-w-0">
                              <span className="block text-base font-black text-zinc-950">
                                {link.label}
                              </span>
                              <span className="mt-0.5 block text-sm leading-relaxed text-zinc-600">
                                {link.description}
                              </span>
                            </span>
                            <ChevronRight
                              className="h-4 w-4 shrink-0 text-zinc-400"
                              aria-hidden
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Block>
                ) : null}
              </div>

              <aside className="lg:sticky lg:top-24">
                <div className="relative overflow-hidden rounded-3xl bg-[#0b0f0c] p-6 text-white">
                  <IconPattern
                    color="#3dff8a"
                    opacity={0.07}
                    size={20}
                    gap={46}
                  />
                  <p className={`${kitType} relative mb-4 text-3xl`}>Find us</p>
                  {lines.length > 0 ? (
                    <address className="relative text-sm leading-relaxed font-semibold not-italic text-zinc-200">
                      {lines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  ) : null}
                  {chips.length > 0 ? (
                    <ul
                      className={`${lines.length > 0 ? "mt-4" : ""} relative flex flex-wrap gap-2`}
                    >
                      {chips.map((chip) => (
                        <li
                          key={chip}
                          className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold text-white"
                        >
                          {chip}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {hours ? (
                    <p className="relative mt-4 text-sm leading-relaxed whitespace-pre-line text-zinc-300">
                      <span className="font-black text-[var(--color-brand)] uppercase italic">
                        Hours.{" "}
                      </span>
                      {hours}
                    </p>
                  ) : null}
                  {hasVenueCoordinates(venue) ? (
                    <div className="relative mt-4 overflow-hidden rounded-2xl">
                      <VenueMap
                        lat={venue.latitude}
                        lng={venue.longitude}
                        name={venue.name}
                      />
                    </div>
                  ) : null}
                  <TrackedCtaLink
                    href={mapsUrl}
                    ctaId="directions"
                    pageType="venue"
                    slot="inline"
                    slug={venue.slug}
                    sport={primarySport}
                    city={citySlug}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative mt-5 flex min-h-12 items-center justify-center rounded-full bg-[var(--color-brand)] px-5 text-sm font-black text-[#0b0f0c] uppercase italic"
                  >
                    Get directions →
                  </TrackedCtaLink>
                </div>
              </aside>
            </div>
          </div>

          {claimable ? (
            <VenueClaimBar venueName={venue.name} venueSlug={venue.slug} />
          ) : null}
        </article>
      </div>
    </div>
  );
}
