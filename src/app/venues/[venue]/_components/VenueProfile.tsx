import { DeepLinkLand } from "@/components/conversion/DeepLinkLand";
import { Confetti, IconPattern } from "@/components/decor/SportPatterns";
import { Crumbs, Tabs, kitType, wrap } from "@/components/follow/FollowKit";
import { SpecialOffer } from "@/components/specials/SpecialOffer";
import { isVenueClaimable } from "@/lib/venues/contact-cta";
import { scoreboardHeroImage } from "@/lib/venues/gallery";
import {
  venueContactLinks,
  venueHoursLine,
  venuePlayPlace,
  type VenueContactLink,
} from "@/lib/venues/page-template";
import { isRemoteVenuePhoto, sanityImageUrl } from "@/lib/venues/photo";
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
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { VenueClaimBar } from "./VenueClaimBar";
import { VenueFixtureRows } from "./VenueFixtureRows";
import { VenueFollowButton } from "./VenueFollowButton";
import { VenueMap } from "./VenueMap";

const FILLED =
  "inline-flex min-h-12 -skew-x-12 items-center justify-center bg-[var(--color-brand)] px-6 text-sm font-black text-[#0b0f0c] uppercase italic transition-transform hover:-translate-y-0.5";
const ICON =
  "inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[var(--color-brand)] hover:text-[#0b0f0c]";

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

function KitName({ name }: { name: string }) {
  const words = name.split(" ");
  if (words.length < 2) return <>{name}</>;
  const last = words.pop();
  return (
    <>
      {words.join(" ")}{" "}
      <span className="relative ml-[0.12em] inline-block whitespace-nowrap">
        <span
          className="absolute inset-x-[-0.08em] top-[0.12em] bottom-[0.02em] -skew-x-12 bg-[var(--color-brand)]"
          aria-hidden
        />
        <span className="relative text-[#0b0f0c]">{last}</span>
      </span>
    </>
  );
}

function VenueHeroBackdrop({
  venue,
  place,
}: {
  venue: VenueDetail;
  place: string;
}) {
  const hero = scoreboardHeroImage(venue);
  const heroUrl = hero
    ? sanityImageUrl(hero, { width: 2000, height: 1200 })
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
    <>
      <div className="absolute inset-y-0 right-0 w-full lg:w-[62%]">
        {main ? (
          <VenuePhoto src={main} alt={alt} priority sizes="100vw" />
        ) : (
          <span
            className={`${kitType} absolute inset-y-0 right-[-0.05em] flex items-center text-[16rem] leading-none text-transparent opacity-60 [-webkit-text-stroke:3px_#3dff8a] sm:text-[24rem]`}
            aria-hidden
          >
            {venue.name
              .split(/\s+/)
              .filter((word) => /^[a-z0-9]/i.test(word))
              .slice(0, 2)
              .map((word) => word[0])
              .join("")
              .toUpperCase()}
          </span>
        )}
        <div
          className="absolute inset-0 bg-[linear-gradient(90deg,#0b0f0c_0%,rgba(11,15,12,0.85)_35%,rgba(11,15,12,0.25)_100%)] max-lg:bg-[rgba(11,15,12,0.72)]"
          aria-hidden
        />
      </div>
      {rest.length > 0 ? (
        <ul className="absolute right-6 bottom-28 z-10 hidden gap-3 lg:flex">
          {rest.map((thumb, index) => (
            <li
              key={thumb.url}
              className={`relative h-24 w-32 overflow-hidden rounded-xl ring-4 ring-[#0b0f0c] ${
                index % 2 ? "rotate-2" : "-rotate-2"
              }`}
            >
              <VenuePhoto src={thumb.url} alt={thumb.alt} sizes="8rem" />
            </li>
          ))}
        </ul>
      ) : null}
    </>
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
          <header className="relative overflow-hidden bg-[#0b0f0c] text-white">
            <VenueHeroBackdrop venue={venue} place={place} />
            <IconPattern
              color="#3dff8a"
              opacity={0.09}
              size={22}
              gap={50}
              className="[mask-image:linear-gradient(90deg,black,transparent_60%)]"
            />
            <Confetti
              colors={["#3dff8a", "#ff4d2e", "#ffffff"]}
              count={12}
              seed={12}
              className="opacity-70 [mask-image:linear-gradient(90deg,black_0%,transparent_50%)]"
            />
            <div
              className={`${wrap} relative pt-8 pb-28 sm:pb-32 lg:pt-12 lg:pb-36`}
            >
              <div className="relative z-10 max-w-3xl min-w-0 [&_a]:text-white/70 [&_nav]:text-white/60">
                <Crumbs
                  items={crumbs.map((crumb, index) => [
                    index === crumbs.length - 1
                      ? headings.shortName
                      : crumb.name,
                    index === crumbs.length - 1 ? null : crumb.path,
                  ])}
                />
              </div>
              <div className="relative z-10 mt-10 max-w-3xl min-w-0 sm:mt-16">
                <p className="inline-flex -skew-x-12 bg-[var(--color-brand)] px-3 py-1 text-xs font-black tracking-widest text-[#0b0f0c] uppercase">
                  <span className="skew-x-12">
                    {venueProfileEyebrow(venue)}
                  </span>
                </p>
                <h1
                  className={`${kitType} mt-5 leading-[0.82] text-white ${
                    longestWord > 9
                      ? "text-[2.6rem] sm:text-[5.5rem] lg:text-[6.5rem]"
                      : headings.shortName.length > 18
                        ? "text-[3.2rem] sm:text-[5.5rem] lg:text-[6.5rem]"
                        : "text-[4rem] sm:text-[7rem] lg:text-[8.5rem]"
                  }`}
                >
                  <KitName name={headings.shortName} />
                </h1>
                {place ? (
                  <p className="mt-5 inline-flex items-center gap-1.5 text-lg font-bold text-white/85">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-[var(--color-brand)]"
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
                        className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-bold text-white backdrop-blur first:bg-[var(--color-brand)] first:text-[#0b0f0c]"
                      >
                        {chip}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={FILLED}
                  >
                    <span className="inline-flex skew-x-12 items-center">
                      <MapPin className="mr-1.5 h-4 w-4" aria-hidden />
                      Get directions
                    </span>
                  </a>
                  {contacts.map((link) => (
                    <a
                      key={link.kind}
                      href={link.href}
                      className={ICON}
                      aria-label={link.label}
                      title={link.label}
                      {...(link.kind === "phone" || link.kind === "email"
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      <ContactIcon kind={link.kind} />
                    </a>
                  ))}
                  <VenueFollowButton
                    venueCmsId={venue._id}
                    venueName={venue.name}
                    venueSlug={venue.slug}
                    variant="primary"
                  />
                </div>
              </div>
            </div>
          </header>

          {stats.length > 1 ? (
            <div className={`${wrap} relative z-10 -mt-16 sm:-mt-20`}>
              <div className="relative">
                <div
                  className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-3xl bg-[#0b0f0c]"
                  aria-hidden
                />
                <div
                  className="relative grid overflow-hidden rounded-3xl bg-[var(--color-brand)] text-[#0b0f0c]"
                  style={{
                    gridTemplateColumns: `repeat(${stats.length}, minmax(0,1fr))`,
                  }}
                >
                  <IconPattern
                    color="#0b0f0c"
                    opacity={0.08}
                    size={22}
                    gap={52}
                  />
                  {stats.map(([value, label]) => (
                    <div
                      key={label}
                      className="relative flex flex-col items-center gap-1 border-r border-[#0b0f0c]/15 px-2 py-5 text-center last:border-r-0 sm:py-7"
                    >
                      <span
                        className={`${kitType} text-3xl tabular-nums sm:text-6xl`}
                      >
                        {value}
                      </span>
                      <span className="text-[10px] font-black tracking-widest uppercase opacity-70 sm:text-[11px]">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {specials.length > 0 ? (
            <div className={`${wrap} mt-10 space-y-3`}>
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
                      {about.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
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
                    <p className="relative mt-4 text-sm leading-relaxed text-zinc-300">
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
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative mt-5 flex min-h-12 items-center justify-center rounded-full bg-[var(--color-brand)] px-5 text-sm font-black text-[#0b0f0c] uppercase italic"
                  >
                    Get directions →
                  </a>
                </div>
              </aside>
            </div>
          </div>

          {isVenueClaimable(venue) ? (
            <VenueClaimBar venueName={venue.name} venueSlug={venue.slug} />
          ) : null}
        </article>
      </div>
    </div>
  );
}
