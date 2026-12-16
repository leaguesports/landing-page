import type { IntentKind } from "./paths.ts";
import type { IntentActivity } from "./activity.ts";
import type { IntentPageEnrichment } from "./enrichment.ts";

export type IntentFaq = {
  question: string;
  answer: string;
};

export function intentDetailTitle(
  intent: IntentKind,
  activityName: string,
  locationTitle: string,
): string {
  if (intent === "watch") {
    return `Watch ${activityName} in ${locationTitle}`;
  }
  return `Play ${activityName} in ${locationTitle}`;
}

/**
 * Document <title> for a watch or play city page. Leads with the search
 * phrase and the venue count, which the H1 leaves out. Searchers compare
 * directories by how many options they list.
 */
export function intentDetailDocumentTitle(
  intent: IntentKind,
  activityName: string,
  locationTitle: string,
  venueCount: number,
): string {
  const count = Number.isFinite(venueCount) ? Math.max(0, Math.trunc(venueCount)) : 0;
  if (count <= 0) return intentDetailTitle(intent, activityName, locationTitle);
  if (intent === "watch") {
    const noun = count === 1 ? "bar or venue" : "bars & venues";
    return `Where to watch ${activityName} in ${locationTitle}: ${count} ${noun}`;
  }
  return `${activityName} in ${locationTitle}: ${count} ${count === 1 ? "place" : "places"} to play`;
}

/** Visible H1 — keep aligned with the title/search phrase. */
export function intentDetailHeading(
  intent: IntentKind,
  activityName: string,
  locationTitle: string,
): string {
  return intentDetailTitle(intent, activityName, locationTitle);
}

export function intentDetailDescription(
  intent: IntentKind,
  activityName: string,
  locationTitle: string,
  venueCount: number,
  extras?: { amenityHint?: string | null; screeningHint?: string | null },
): string {
  const amenityHint = extras?.amenityHint?.trim();
  const screeningHint = extras?.screeningHint?.trim();

  if (intent === "watch") {
    if (venueCount <= 0) {
      return `Looking for somewhere to watch ${activityName} in ${locationTitle}? Browse nearby sports bars and fan zones on LeagueSports, or try a neighbouring suburb.`;
    }
    const base = `Find ${venueCount} ${venueCount === 1 ? "venue" : "venues"} screening ${activityName} in ${locationTitle}. Compare bars and fan zones, then open a venue page to go.`;
    const bits = [amenityHint, screeningHint].filter(Boolean);
    if (bits.length === 0) return base;
    const enriched = `${base} ${bits.join(" ")}`;
    return enriched.length <= 160 ? enriched : base;
  }

  if (venueCount <= 0) {
    return `Looking for somewhere to play ${activityName} in ${locationTitle}? Browse nearby courts and clubs on LeagueSports, or try a neighbouring suburb.`;
  }
  const base = `Find ${venueCount} ${venueCount === 1 ? "venue" : "venues"} to play ${activityName} in ${locationTitle}. Compare courts and clubs, then start a session.`;
  if (!amenityHint) return base;
  const enriched = `${base} ${amenityHint}`;
  return enriched.length <= 160 ? enriched : base;
}

export function intentBrowseTitle(
  intent: IntentKind,
  activityName: string,
): string {
  return intent === "watch"
    ? `Watch ${activityName} near you`
    : `Play ${activityName} near you`;
}

export function intentBrowseDescription(
  intent: IntentKind,
  activityName: string,
): string {
  return intent === "watch"
    ? `Choose an area to see bars and fan zones screening ${activityName} across South Africa.`
    : `Choose an area to see courts and clubs hosting ${activityName} across South Africa.`;
}

export function intentLandingTitle(intent: IntentKind): string {
  return intent === "watch"
    ? "Watch live sport at a venue"
    : "Play sport at a venue near you";
}

export function intentLandingDescription(intent: IntentKind): string {
  return intent === "watch"
    ? "Find bars and fan zones screening live sport. Pick a sport or series, then choose your suburb."
    : "Find courts, clubs, and pitches near you. Pick a sport, then choose your suburb.";
}

function isJohannesburg(title: string, slug?: string | null): boolean {
  if (slug?.trim().toLowerCase() === "johannesburg") return true;
  return title.trim().toLowerCase() === "johannesburg";
}

function isBasketballJohannesburgPlay(
  intent: IntentKind,
  activity: IntentActivity,
  locationTitle: string,
  locationSlug?: string | null,
): boolean {
  return (
    intent === "play" &&
    activity.slug === "basketball" &&
    isJohannesburg(locationTitle, locationSlug)
  );
}

function amenityStatCount(
  enrichment: IntentPageEnrichment | undefined,
  key: string,
): number {
  const stat = enrichment?.amenityStats.find((item) => item.key === key);
  return stat?.count ?? 0;
}

/** Visible H2 above the venue list on play detail pages (when not the default template). */
export function intentPlayVenuesSectionHeading(
  activity: IntentActivity,
  locationTitle: string,
  locationSlug?: string | null,
): string | null {
  if (
    activity.slug === "basketball" &&
    isJohannesburg(locationTitle, locationSlug)
  ) {
    return "Basketball courts near you in Johannesburg";
  }
  return null;
}

function basketballJohannesburgPlayFaqs(
  venueCount: number,
  outdoorCount: number,
  parkingCount: number,
): IntentFaq[] {
  const outdoorAnswer =
    outdoorCount > 0
      ? `Yes. ${outdoorCount} of the ${venueCount} listings on this page include outdoor space (the rest are indoor or mixed). [Zoo Lake Basketball Courts](/venues/zoo-lake-basketball-courts) is a well-known outdoor option; open each venue page for photos and amenities.`
      : `Outdoor availability varies by club. Open venue pages from this list for photos and amenities — [Zoo Lake Basketball Courts](/venues/zoo-lake-basketball-courts) is a popular outdoor pick in the park.`;
  return [
    {
      question: "Where can I play basketball in Johannesburg?",
      answer: `LeagueSports lists ${venueCount} basketball venues in and around Johannesburg on this page. Start with [Zoo Lake Basketball Courts](/venues/zoo-lake-basketball-courts) or [University Road Basketball Courts](/venues/university-road-basketball-courts), or browse [basketball in Midrand](/play/basketball/midrand) and [Illovo](/play/basketball/illovo) for courts closer to those areas.`,
    },
    {
      question: "Are there outdoor basketball courts?",
      answer: outdoorAnswer,
    },
    {
      question: "Do I need to book?",
      answer: `Booking rules differ by venue. Many public outdoor courts are walk-on, while indoor clubs often want a slot — ${parkingCount} listed venues note parking if you are driving. Open the venue page for contact details, then book with the club directly or start a LeagueSports session when scoring is available.`,
    },
  ];
}

function rugbyJohannesburgNearMeFaqs(venueCount: number): IntentFaq[] {
  const count = Number.isFinite(venueCount) ? Math.max(0, Math.trunc(venueCount)) : 0;
  const listed =
    count > 0
      ? `This page lists ${count} ${count === 1 ? "venue" : "venues"} tagged for rugby in Johannesburg.`
      : "This page is still adding bars tagged for rugby in Johannesburg.";
  return [
    {
      question: "Where can I watch rugby near me in Johannesburg?",
      answer: `${listed} Ranked pubs from the Ellis Park corridor in Troyeville through Illovo, Fourways, Sandton and Rosebank are in the [where to watch rugby in Johannesburg](/guides/where-to-watch-rugby-johannesburg) guide. For multi-sport bars, use the [best sports bars in Johannesburg](/guides/best-sports-bars-johannesburg).`,
    },
    {
      question: "Where are sports bars near me for a rugby watch in Joburg?",
      answer:
        "Start with the venues on this page, then the [Johannesburg sports-bar guide](/guides/best-sports-bars-johannesburg) for Rosebank, Sandton, Midrand, Illovo, Fourways and Troyeville. The [rugby watch guide](/guides/where-to-watch-rugby-johannesburg) is the rugby-first shortlist.",
    },
  ];
}

export function intentDetailFaqs(input: {
  intent: IntentKind;
  activity: IntentActivity;
  locationTitle: string;
  venueCount: number;
  locationSlug?: string | null;
  enrichment?: IntentPageEnrichment;
}): IntentFaq[] {
  const { intent, activity, locationTitle, venueCount } = input;

  if (
    isBasketballJohannesburgPlay(
      intent,
      activity,
      locationTitle,
      input.locationSlug,
    )
  ) {
    return basketballJohannesburgPlayFaqs(
      venueCount,
      amenityStatCount(input.enrichment, "outdoor"),
      amenityStatCount(input.enrichment, "parking"),
    );
  }

  const verb = intent === "watch" ? "watch" : "play";
  const placeNoun = intent === "watch" ? "bars and fan zones" : "courts and clubs";

  const faqs: IntentFaq[] = [
    {
      question: `Where can I ${verb} ${activity.name} in ${locationTitle}?`,
      answer:
        venueCount > 0
          ? `LeagueSports lists ${venueCount} ${venueCount === 1 ? "venue" : "venues"} in and around ${locationTitle} where you can ${verb} ${activity.name}. Open a venue for address, amenities, and contact details.`
          : `We are still adding ${placeNoun} for ${activity.name} in ${locationTitle}. Browse nearby areas or the full venues directory while coverage grows.`,
    },
    {
      question:
        intent === "watch"
          ? `Do these venues show ${activity.name} live?`
          : `Can I book ${activity.name} at these venues?`,
      answer:
        intent === "watch"
          ? `Listings are tagged for ${activity.name} broadcasts in our CMS. Check each venue page for screens, food, parking, and upcoming screenings.`
          : `Venues on this page host ${activity.name}. Open a venue page for contact details, then book directly with the club or start a LeagueSports scorecard when available.`,
    },
    {
      question: `How do I get alerts for ${activity.name}?`,
      answer:
        intent === "watch"
          ? `Follow fixtures on the Events hub and follow venues you care about so match-day screenings stay easy to find.`
          : `Follow venues you play at and keep your athlete profile up to date so friends and rematches are easier to organise.`,
    },
  ];

  if (
    intent === "watch" &&
    activity.slug === "rugby" &&
    isJohannesburg(locationTitle, input.locationSlug)
  ) {
    faqs.push(...rugbyJohannesburgNearMeFaqs(venueCount));
  }

  return faqs;
}

export function watchCityHubDescription(
  cityTitle: string,
  venueCount: number,
): string {
  const city = cityTitle.trim() || "this city";
  const count = Number.isFinite(venueCount) ? Math.max(0, Math.trunc(venueCount)) : 0;
  if (count <= 0) {
    return `Looking for somewhere to watch live sport in ${city}? Browse bars and fan zones on LeagueSports as coverage grows.`;
  }
  const noun = count === 1 ? "venue" : "venues";
  return `Find ${count} ${noun} tagged for live sport in ${city}. Pick a kickoff, then open a bar that is showing it.`;
}

export function watchCityHubFaqs(input: {
  cityTitle: string;
  venueCount: number;
  citySlug?: string | null;
}): IntentFaq[] {
  const city = input.cityTitle.trim() || "this city";
  const count = Number.isFinite(input.venueCount)
    ? Math.max(0, Math.trunc(input.venueCount))
    : 0;
  const noun = count === 1 ? "venue" : "venues";
  const faqs: IntentFaq[] = [
    {
      question: `Where can I watch sport in ${city}?`,
      answer:
        count > 0
          ? `LeagueSports lists ${count} ${noun} in ${city} tagged for live sport. Pick a fixture to see which venues are showing it, or open a venue for the address.`
          : `We are still adding bars and fan zones for live sport in ${city}. Browse Events or a sport hub while coverage grows.`,
    },
    {
      question: "How do I find a bar showing a specific match?",
      answer:
        "Choose a fixture on this page to filter venues screening that kickoff. Suburb chips narrow the same list. Open a sport hub for a shareable rugby, soccer, cricket, or motorsport page.",
    },
    {
      question: "Can I list a venue?",
      answer:
        "Yes. Use List your venue and submit the bar or fan zone so it can be tagged for the sports it shows.",
    },
  ];

  if (isJohannesburg(city, input.citySlug)) {
    faqs.push(
      {
        question: "Where can I find sports bars near me in Johannesburg?",
        answer:
          "Pick a fixture on this page to see which bars are showing it, or open the [best sports bars in Johannesburg](/guides/best-sports-bars-johannesburg) for Rosebank, Sandton, Midrand and the other ranked suburbs. [Watch rugby in Johannesburg](/watch/rugby/johannesburg) is the rugby near-me hub.",
      },
      {
        question: "Where can I watch rugby near me in Johannesburg?",
        answer:
          "Rugby screenings for this city are on [Watch rugby in Johannesburg](/watch/rugby/johannesburg). The [where to watch rugby guide](/guides/where-to-watch-rugby-johannesburg) covers Troyeville, Illovo, Fourways, Sandton and Rosebank.",
      },
    );
  }

  return faqs;
}
