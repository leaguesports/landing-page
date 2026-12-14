import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { GolfCourseCms } from "../../types/golf-course.ts";
import {
  classifyVenuePage,
  venueAddressLine,
  venueContactLinks,
  venueCourtFacility,
  venueCustomerAbout,
  venueDistinctPlaySports,
  venueGoodForLabels,
  venueHoursLine,
  venuePlayChips,
  venuePlayFactsLine,
  venuePlayStats,
  scoreboardContactCells,
  venuePlayPlace,
  venueShortDisplayName,
  venueStartMatchHref,
  venueStartMatchLabel,
  venueUsesPadelScoreboard,
  venueWatchPlace,
  venueWatchScreensLine,
  type VenueTemplateInput,
} from "./page-template.ts";

function playableCourse(): GolfCourseCms {
  return {
    holesTotal: 18,
    holes: Array.from({ length: 18 }, (_, index) => ({
      number: index + 1,
      par: 4,
      strokeIndex: index + 1,
    })),
  };
}

const benchwarmers: VenueTemplateInput = {
  name: "Benchwarmers Sports Bar",
  slug: "benchwarmers-sports-bar",
  broadcasts: [
    { _id: "soccer", name: "Soccer", slug: "soccer" },
    { _id: "rugby", name: "Rugby", slug: "rugby" },
    { _id: "golf", name: "Golf", slug: "golf" },
  ],
  upcoming_screenings: [
    { title: "Orlando Pirates vs Kaizer Chiefs", startsAt: "2026-10-31T13:30:00.000Z" },
  ],
  sports: [],
  has_big_screens: true,
  has_live_audio: true,
  has_food_menu: true,
  has_outdoor_area: true,
  has_generator_backup: true,
  has_craft_drafts: true,
  has_parking: true,
};

const actionPadel: VenueTemplateInput = {
  name: "Action Padel Century City",
  slug: "action-padel-century-city",
  broadcasts: [],
  upcoming_screenings: [],
  sports: [{ name: "Padel", slug: "padel" }],
  has_food_menu: true,
  has_outdoor_area: true,
  has_parking: true,
  description:
    "Action Padel Century City — 2 outdoor courts at Fives Futbol, Century City. One of Cape Town’s oldest public padel venues. Book on Playtomic only; no confirmed public phone/website at publish.",
};

describe("classifyVenuePage", () => {
  it("uses the Watch template when a venue screens and does not host play", () => {
    assert.equal(classifyVenuePage(benchwarmers), "watch");
    assert.equal(
      classifyVenuePage({
        broadcasts: [],
        sports: [],
        upcoming_screenings: [
          { title: "Sharks vs Stormers", startsAt: "2026-10-03T15:00:00+02:00" },
        ],
      }),
      "watch",
    );
    assert.deepEqual(venueDistinctPlaySports(benchwarmers), []);
  });

  it("uses the Play template for exactly one play sport and no screens", () => {
    assert.equal(classifyVenuePage(actionPadel), "play");
    assert.deepEqual(
      venueDistinctPlaySports(actionPadel).map((sport) => sport.key),
      ["padel"],
    );
    assert.equal(
      classifyVenuePage({
        sports: [{ name: "Padel", slug: "paddle" }],
        broadcasts: [],
      }),
      "play",
    );
    assert.equal(
      classifyVenuePage({
        sports: [
          { name: "Darts", slug: "darts" },
          { name: "Autodarts", slug: "autodarts" },
        ],
        broadcasts: [],
      }),
      "play",
    );
    assert.equal(
      classifyVenuePage({
        sports: [{ name: "Karting", slug: "karting" }],
        broadcasts: [],
        upcoming_screenings: [],
      }),
      "play",
    );
    assert.equal(
      classifyVenuePage({
        sports: [{ name: "Indoor Golf", slug: "indoor-golf" }],
        broadcasts: [],
      }),
      "play",
    );
  });

  it("counts a playable golf course as the one play sport", () => {
    assert.equal(
      classifyVenuePage({
        sports: [],
        broadcasts: [],
        golfCourse: playableCourse(),
        slug: "glendower",
      }),
      "play",
    );
  });

  it("leaves multi-play venues on the current page", () => {
    const club: VenueTemplateInput = {
      name: "Multi Sport Club",
      slug: "multi-sport-club",
      broadcasts: [],
      upcoming_screenings: [],
      sports: [
        { name: "Padel", slug: "padel" },
        { name: "Golf", slug: "golf" },
      ],
      golfCourse: playableCourse(),
    };
    assert.equal(classifyVenuePage(club), "default");
    assert.deepEqual(
      venueDistinctPlaySports(club).map((sport) => sport.name),
      ["Padel", "Golf"],
    );
    assert.equal(
      classifyVenuePage({
        sports: [
          { name: "Climbing", slug: "climbing" },
          { name: "Karting", slug: "karting" },
        ],
        broadcasts: [],
      }),
      "default",
    );
    assert.equal(
      classifyVenuePage({
        sports: [
          { name: "Padel", slug: "padel" },
          { name: "Indoor Golf", slug: "indoor-golf" },
        ],
        broadcasts: [],
      }),
      "default",
    );
  });

  it("leaves hybrids that screen and host play on the current page", () => {
    assert.equal(
      classifyVenuePage({
        ...benchwarmers,
        sports: [{ name: "Darts", slug: "darts" }],
      }),
      "default",
    );
    assert.equal(
      classifyVenuePage({
        broadcasts: [],
        sports: [{ name: "Padel", slug: "padel" }],
        upcoming_screenings: [
          { title: "Pirates vs Chiefs", startsAt: "2026-10-31T13:30:00.000Z" },
        ],
      }),
      "default",
    );
    assert.equal(
      classifyVenuePage({
        broadcasts: [{ name: "Soccer", slug: "soccer" }],
        sports: [],
        golfCourse: playableCourse(),
      }),
      "default",
    );
  });

  it("puts Irene and Wingate on Play Scoreboard even when they also host golf", () => {
    const wingate: VenueTemplateInput = {
      name: "Wingate Park Country Club",
      slug: "wingate-park-country-club",
      broadcasts: [{ name: "Golf", slug: "golf" }],
      sports: [
        { name: "Padel", slug: "padel" },
        { name: "Golf", slug: "golf" },
      ],
      golfCourse: playableCourse(),
      upcoming_screenings: [
        { title: "Some screening", startsAt: "2026-10-31T13:30:00.000Z" },
      ],
    };
    assert.equal(venueUsesPadelScoreboard(wingate), true);
    assert.equal(classifyVenuePage(wingate), "play");
    assert.equal(
      classifyVenuePage({
        name: "Irene Country Club",
        slug: "something-else",
        sports: [
          { name: "Padel", slug: "padel" },
          { name: "Golf", slug: "golf" },
        ],
        broadcasts: [],
        golfCourse: playableCourse(),
      }),
      "play",
    );
    assert.equal(
      classifyVenuePage({
        slug: "irene-country-club",
        sports: [{ name: "Golf", slug: "golf" }],
        broadcasts: [],
        golfCourse: playableCourse(),
      }),
      "play",
    );
  });

  it("leaves a venue with neither screens nor play sports on the current page", () => {
    assert.equal(
      classifyVenuePage({
        broadcasts: [],
        sports: [{ name: "  ", slug: null }],
        upcoming_screenings: [],
      }),
      "default",
    );
  });
});

describe("venue short name and place", () => {
  it("keeps SEO phrasing out of the H1", () => {
    assert.equal(
      venueShortDisplayName("Benchwarmers Sports Bar", {
        suburb: "Rosebank",
        city: "Johannesburg",
      }),
      "Benchwarmers",
    );
    assert.equal(
      venueShortDisplayName("Action Padel Century City", {
        suburb: "Century City",
        city: "Cape Town",
      }),
      "Action Padel",
    );
    assert.equal(
      venueShortDisplayName("The Baron Sandton", { suburb: "Sandton" }),
      "The Baron",
    );
    assert.equal(
      venueShortDisplayName("The Troyeville", { suburb: "Troyeville", city: "Johannesburg" }),
      "The Troyeville",
    );
    assert.equal(venueWatchPlace({ suburb: "Rosebank", city: "Johannesburg" }), "Rosebank");
    assert.equal(
      venuePlayPlace({ suburb: "Century City", city: "Cape Town" }),
      "Century City, Cape Town",
    );
  });
});

describe("customer about and play facts", () => {
  it("strips publish notes and states padel facts once", () => {
    const about = venueCustomerAbout(actionPadel.description);
    assert.equal(
      about,
      "Action Padel Century City — 2 outdoor courts at Fives Futbol, Century City.",
    );
    assert.equal(about?.toLowerCase().includes("playtomic"), false);
    assert.equal(about?.includes("oldest"), false);
    assert.equal(about?.toLowerCase().includes("no confirmed"), false);
    assert.equal(
      venueCourtFacility(actionPadel.description),
      "2 outdoor courts",
    );
    assert.equal(
      venuePlayFactsLine(actionPadel, "Padel"),
      "2 outdoor courts. Padel. Food, outdoor, parking.",
    );
    assert.equal(
      venuePlayFactsLine(actionPadel, "Padel")?.toLowerCase().includes("golf"),
      false,
    );
    assert.equal(
      venuePlayFactsLine(actionPadel, "Padel")?.toLowerCase().includes("darts"),
      false,
    );
    assert.equal(
      venuePlayFactsLine(actionPadel, "Padel")?.toLowerCase().includes("playtomic"),
      false,
    );
  });

  it("does not turn outdoor seating into outdoor courts", () => {
    const venue: VenueTemplateInput = {
      ...actionPadel,
      description: "A padel club with a terrace.",
      has_outdoor_area: true,
    };
    assert.equal(venueCourtFacility(venue.description), null);
    assert.equal(venuePlayFactsLine(venue, "Padel"), "Padel. Food, outdoor, parking.");
  });

  it("keeps only the first customer sentence", () => {
    const about = venueCustomerAbout(
      "Rosebank’s loud multi-screen sports bar for nights when rugby, soccer and F1 overlap. Screens everywhere, generator backup, live commentary and a full food-and-draft setup with outdoor seating and on-site parking. LeagueSports flagship Watch pick for Springboks Tests and Grand Prix weekends—book early on big fixtures.",
    );
    assert.equal(
      about,
      "Rosebank’s loud multi-screen sports bar for nights when rugby, soccer and F1 overlap.",
    );
  });

  it("drops later sentences, including a booking line and phone numbers", () => {
    const about = venueCustomerAbout(
      "Illovo Hog's Head for multi-match Joburg Saturdays—screens throughout plus a terrace when Premier League, rugby and soccer stack up. Book the Dining Room or Open Deck on the site. Hours from 11:00 til late; WhatsApp +27 76 282 1177 (landline 011 268 0871). Draft beer, food, outdoor area and parking.",
    );
    assert.equal(
      about,
      "Illovo Hog's Head for multi-match Joburg Saturdays—screens throughout plus a terrace when Premier League, rugby and soccer stack up.",
    );
    assert.equal(about?.includes("Book the Dining"), false);
    assert.equal(about?.includes("282 1177"), false);
    assert.equal(about?.includes("011 268"), false);
  });

  it("strips a phone number written into the first sentence", () => {
    assert.equal(
      venueCustomerAbout("Call the bar on 011 268 0871 before kickoff. Book the deck."),
      "Call the bar on before kickoff.",
    );
  });

  it("lists every set amenity once, as a short chip", () => {
    assert.deepEqual(venueGoodForLabels(benchwarmers, true), [
      "Backup",
      "Screens",
      "Commentary",
      "Draft",
      "Food",
      "Outdoor",
      "Parking",
    ]);
    assert.deepEqual(venueGoodForLabels(actionPadel, false), [
      "Food",
      "Outdoor",
      "Parking",
    ]);
    assert.deepEqual(
      venueGoodForLabels(
        { ...benchwarmers, has_parking: false, has_outdoor_area: false },
        true,
      ),
      ["Backup", "Screens", "Commentary", "Draft", "Food"],
    );
  });

  it("writes the street address and the sports this bar screens", () => {
    assert.equal(
      venueAddressLine({
        street: "2 Bolton Road",
        suburb: "Rosebank",
        city: "Johannesburg",
        province: "Gauteng",
      }),
      "2 Bolton Road, Rosebank, Johannesburg, Gauteng",
    );
    assert.equal(
      venueAddressLine({
        street: "Century Boulevard (Fives Futbol), Century City",
        suburb: "Century City",
        city: "Cape Town",
        province: "Western Cape",
      }),
      "Century Boulevard (Fives Futbol), Century City, Cape Town, Western Cape",
    );
    assert.equal(venueAddressLine({ street: "  ", suburb: "" }), null);
    assert.equal(
      venueWatchScreensLine(benchwarmers),
      "Screens Soccer, Rugby, and Golf.",
    );
    assert.equal(
      venueWatchScreensLine({
        broadcasts: [
          { name: "Motorsport" },
          { name: "Soccer" },
          { name: "Golf" },
          { name: "Rugby" },
        ],
      }),
      "Screens Motorsport, Soccer, Golf, and Rugby.",
    );
    assert.equal(venueWatchScreensLine(actionPadel), null);
    assert.equal(
      venueWatchScreensLine({
        broadcasts: [{ name: "Golf" }, { name: " golf " }],
      }),
      "Screens Golf.",
    );
  });

  it("hides hours unless the venue record has them", () => {
    assert.equal(venueHoursLine({}), null);
    assert.equal(venueHoursLine({ hours: "   " }), null);
    assert.equal(venueHoursLine({ hours: "Tue–Sun 11:00–23:00" }), "Tue–Sun 11:00–23:00");
  });

  it("omits contact when the record has no phone, email, website, or WhatsApp", () => {
    assert.deepEqual(venueContactLinks(benchwarmers), []);
    assert.deepEqual(venueContactLinks(actionPadel), []);
    assert.deepEqual(
      venueContactLinks({
        name: "Action Padel Century City",
        phone: "  ",
        whatsapp: null,
        email: "not-an-email",
        website: "javascript:alert(1)",
      }),
      [],
    );
    const fromAbout = venueContactLinks({
      name: "Action Padel Century City",
      phone: null,
      whatsapp: null,
      email: null,
      website: null,
    });
    assert.equal(
      fromAbout.some((link) => /playtomic|book/i.test(link.href + link.label)),
      false,
    );
  });

  it("links only the contact fields the record actually has", () => {
    const links = venueContactLinks({
      name: "Courtside",
      phone: "021 123 4567",
      email: "hello@courtside.co.za",
      website: "courtside.co.za",
      whatsapp: "0820000000",
    });
    assert.deepEqual(
      links.map((link) => link.kind),
      ["phone", "whatsapp", "email", "website"],
    );
    assert.deepEqual(
      links.map((link) => link.label),
      ["Call", "WhatsApp", "Email", "Website"],
    );
    assert.equal(links[0]?.href, "tel:+27211234567");
    assert.match(links[1]?.href ?? "", /^https:\/\/wa\.me\/27820000000/);
    assert.equal(links[2]?.href, "mailto:hello@courtside.co.za");
    assert.equal(links[3]?.href, "https://courtside.co.za/");

    const whatsappOnly = venueContactLinks({
      name: "Courtside",
      whatsapp: "0820000000",
    });
    assert.deepEqual(
      whatsappOnly.map((link) => link.kind),
      ["whatsapp"],
    );
    assert.equal(
      venueContactLinks({ name: "Courtside", phone: "021 123 4567" }).some(
        (link) => link.kind === "whatsapp",
      ),
      false,
    );
    assert.equal(
      links.some((link) => /claim|playtomic|book a/i.test(link.label)),
      false,
    );
  });

  it("shows play amenities as short chips, without the sport name", () => {
    assert.deepEqual(venuePlayChips(actionPadel), [
      "2 outdoor courts",
      "Food",
      "Outdoor",
      "Parking",
    ]);
    const rbClub: VenueTemplateInput = {
      name: "RB Club Melrose Arch",
      slug: "rb-club-melrose-arch",
      broadcasts: [],
      sports: [{ name: "Padel", slug: "padel" }],
      has_food_menu: true,
      has_outdoor_area: true,
      has_parking: true,
      description: "RB Club Melrose Arch has 8 outdoor courts beside the mall.",
    };
    assert.deepEqual(venuePlayChips(rbClub), [
      "8 outdoor courts",
      "Food",
      "Outdoor",
      "Parking",
    ]);
    assert.equal(
      venuePlayChips(rbClub).some((chip) => chip.toLowerCase() === "padel"),
      false,
    );
    assert.deepEqual(
      venuePlayChips({
        ...actionPadel,
        description: "A padel club with a terrace.",
        golfCourse: playableCourse(),
      }),
      ["Food", "Outdoor", "Parking"],
    );
    assert.deepEqual(
      venuePlayChips({
        slug: "city-golf",
        sports: [{ name: "Golf", slug: "golf" }],
        broadcasts: [],
        golfCourse: playableCourse(),
        has_parking: true,
      }),
      ["18 holes", "Parking"],
    );
  });

  it("builds the flush play stats strip from real counts and amenities", () => {
    assert.deepEqual(venuePlayStats(actionPadel, { key: "padel", name: "Padel" }), {
      count: "2",
      setting: "Outdoor",
      amenities: ["Food", "Outdoor", "Parking"],
    });
    assert.equal(
      venuePlayStats(actionPadel, { key: "padel", name: "Padel" }).amenities.includes(
        "Padel",
      ),
      false,
    );
    assert.equal(
      venuePlayStats(actionPadel, { key: "padel", name: "Padel" }).amenities.includes(
        "Here",
      ),
      false,
    );

    const wingate: VenueTemplateInput = {
      name: "Wingate Park Country Club",
      slug: "wingate-park-country-club",
      broadcasts: [{ name: "Golf", slug: "golf" }],
      sports: [
        { name: "Padel", slug: "padel" },
        { name: "Golf", slug: "golf" },
      ],
      golfCourse: playableCourse(),
      has_food_menu: true,
      has_outdoor_area: true,
      has_parking: true,
      description: "Country club with padel and an 18-hole course.",
    };
    const wingateStats = venuePlayStats(wingate, { key: "padel", name: "Padel" });
    assert.equal(wingateStats.count, null);
    assert.deepEqual(wingateStats.amenities, ["Food", "Outdoor", "Parking"]);
    assert.equal(wingateStats.amenities.includes("Golf"), false);
    assert.equal(wingateStats.amenities.includes("Padel"), false);

    assert.deepEqual(
      venuePlayStats(
        {
          slug: "city-golf",
          sports: [{ name: "Golf", slug: "golf" }],
          broadcasts: [],
          golfCourse: playableCourse(),
          has_parking: true,
        },
        { key: "golf", name: "Golf" },
      ),
      { count: "18", setting: "Holes", amenities: ["Parking"] },
    );

    assert.deepEqual(
      venuePlayStats(
        {
          ...actionPadel,
          has_food_menu: false,
          has_outdoor_area: false,
          has_parking: false,
          description: "A padel club with a terrace.",
        },
        { key: "padel", name: "Padel" },
      ),
      { count: null, setting: null, amenities: [] },
    );
  });

  it("shares the contact row across real cells only", () => {
    const links = venueContactLinks({
      name: "Courtside",
      phone: "021 123 4567",
      website: "courtside.co.za",
    });
    assert.deepEqual(scoreboardContactCells(links, true), [
      { kind: "phone", label: "Call", weight: 1 },
      { kind: "website", label: "Site", weight: 1 },
      { kind: "directions", label: "Directions", weight: 2 },
      { kind: "follow", label: "Follow", weight: 1 },
    ]);
    assert.deepEqual(scoreboardContactCells([], false), [
      { kind: "follow", label: "Follow", weight: 1 },
    ]);
    assert.equal(
      scoreboardContactCells(links, true).some((cell) => cell.label === "Email"),
      false,
    );
  });

  it("names the play button for that venue's one sport", () => {
    assert.equal(venueStartMatchLabel("Padel"), "Start padel");
    assert.equal(venueStartMatchLabel(" Golf "), "Start golf");
  });

  it("does not link a venue to a removed scorecard", () => {
    assert.equal(venueStartMatchHref(actionPadel), null);
    assert.equal(
      venueStartMatchHref({
        slug: "extreme-go-karting",
        sports: [{ name: "Karting", slug: "karting" }],
        broadcasts: [],
      }),
      null,
    );
    assert.equal(venueStartMatchHref(benchwarmers), null);
  });
});
