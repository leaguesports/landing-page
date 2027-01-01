import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  venueDirectoryLinks,
  venueProfileAbout,
  venueProfileCrumbs,
  venueDocumentTitle,
  venueProfileDescription,
  venueProfileFaqs,
  venueProfileKind,
  venueProfileLede,
  venueProfileTitle,
  type VenueProfileInput,
} from "./profile-seo.ts";

const sportsBar: VenueProfileInput = {
  name: "Benchwarmers Sports Bar",
  slug: "benchwarmers",
  address: {
    street: "1 Cradock Ave",
    suburb: "Rosebank",
    city: "Johannesburg",
    province: "Gauteng",
  },
  broadcasts: [
    { name: "Soccer", slug: "soccer" },
    { name: "Rugby", slug: "rugby" },
  ],
  sports: [],
  has_big_screens: true,
  has_live_audio: true,
  phone: "0115550101",
  description:
    "A neighbourhood screen for the weekend. Playtomic booking is an internal note.",
};

const court: VenueProfileInput = {
  name: "Action Padel",
  slug: "action-padel",
  address: { suburb: "Century City", city: "Cape Town" },
  broadcasts: [],
  sports: [{ name: "Padel", slug: "padel" }],
  has_parking: true,
  description: "Action Padel has 2 outdoor courts. Call 0821234567 to book.",
};

const hybrid: VenueProfileInput = {
  name: "The Baron",
  slug: "the-baron",
  address: { suburb: "Sandton", city: "Johannesburg" },
  broadcasts: [{ name: "Rugby", slug: "rugby" }],
  sports: [{ name: "Padel", slug: "padel" }],
  description: "Screens and two courts.",
};

describe("venue title", () => {
  it("leads with the name and skips a place the name already says", () => {
    assert.equal(
      venueProfileTitle({
        name: "Shooters Fourways",
        address: { suburb: "Fourways", city: "Johannesburg" },
        broadcasts: [{ name: "Rugby", slug: "rugby" }],
        sports: [],
        website: "https://example.co.za",
      }),
      "Shooters Fourways, Johannesburg: rugby on TV · contact & directions",
    );
    assert.equal(
      venueProfileTitle({ name: "Hall", broadcasts: [], sports: [] }),
      "Hall: address & directions",
    );
  });
});

describe("venue profile kind", () => {
  it("splits watch, play, hybrid, and a plain listing", () => {
    assert.equal(venueProfileKind(sportsBar), "watch");
    assert.equal(venueProfileKind(court), "play");
    assert.equal(venueProfileKind(hybrid), "hybrid");
    assert.equal(
      venueProfileKind({ name: "Hall", broadcasts: [], sports: [] }),
      "listing",
    );
  });
});

describe("venue profile copy", () => {
  it("writes a watch title, lede, and description from the sports it screens", () => {
    assert.equal(
      venueProfileTitle(sportsBar),
      "Benchwarmers Sports Bar, Rosebank: soccer and rugby on TV · contact & directions",
    );
    assert.match(venueProfileLede(sportsBar), /Rosebank, Johannesburg/);
    assert.match(venueProfileLede(sportsBar), /soccer and rugby/);
    assert.match(venueProfileLede(sportsBar), /big screens/i);
    assert.equal(venueProfileLede(sportsBar).toLowerCase().includes("playtomic"), false);
    assert.ok(venueProfileDescription(sportsBar).length <= 155);
  });

  it("writes play copy from the sport and the court count in the description", () => {
    assert.equal(
      venueProfileTitle(court),
      "Action Padel, Century City: Padel · address & directions",
    );
    assert.match(venueProfileLede(court), /play padel/);
    assert.match(venueProfileLede(court), /2 outdoor courts/);
    const about = venueProfileAbout(court.description);
    assert.equal(about[0]?.text.includes("0821234567"), false);
    assert.match(venueProfileFaqs(court)[1]?.answer ?? "", /2 outdoor courts/);
  });

  it("says a hybrid both screens and hosts play", () => {
    assert.equal(
      venueProfileTitle(hybrid),
      "The Baron, Sandton: sport on TV plus padel · address & directions",
    );
    assert.match(venueProfileLede(hybrid), /watch Rugby and play padel/i);
    assert.match(
      venueProfileFaqs(hybrid).map((faq) => faq.question).join(" "),
      /watch and play/i,
    );
  });

  it("links the city and the sports, and keeps publish notes out of the about", () => {
    assert.deepEqual(
      venueProfileCrumbs(sportsBar).map((crumb) => crumb.name),
      ["Home", "Venues", "Johannesburg", "Benchwarmers Sports Bar"],
    );
    assert.deepEqual(venueDirectoryLinks(sportsBar).map((link) => link.href), [
      "/watch/soccer/johannesburg",
      "/watch/rugby/johannesburg",
    ]);
    assert.deepEqual(
      venueDirectoryLinks(sportsBar).map((link) => link.label),
      ["Soccer", "Rugby"],
    );
    assert.match(
      venueDirectoryLinks(sportsBar)[0]?.description ?? "",
      /screening Soccer in Johannesburg/,
    );
    assert.deepEqual(venueDirectoryLinks(court).map((link) => link.href), [
      "/play/padel/cape-town",
    ]);
    assert.equal(venueDirectoryLinks(court)[0]?.label, "Padel");
    assert.equal(
      venueProfileAbout(sportsBar.description).some((block) => /playtomic/i.test(block.text)),
      false,
    );
    assert.match(venueProfileFaqs(sportsBar)[0]?.answer ?? "", /Cradock Ave/);
  });

  it("shows the whole description: prices, limits, and hours past the fourth sentence", () => {
    const block = (text: string, extra = {}, marks: string[] = []) => ({
      _type: "block",
      style: "normal",
      children: [{ _type: "span", text, marks }],
      ...extra,
    });
    const about = venueProfileAbout([
      block("Looking for karting? It is at the mall. Races from R150. Book first."),
      block("Pricing & laps", {}, ["strong"]),
      block("5-minute race: R150", { listItem: "bullet" }),
      block("Book via WhatsApp on +27 72 999 0290. Drivers must be 10 years or older."),
      block("Open Monday 10:00–20:00."),
      block("Phone +27 64 978 0862 | a@example.com | https://example.com/"),
      block("Empty heading", {}, ["strong"]),
    ]);
    assert.deepEqual(about.map((item) => item.kind), [
      "paragraph",
      "heading",
      "item",
      "paragraph",
      "paragraph",
    ]);
    assert.equal(about[3]?.text, "Book via WhatsApp. Drivers must be 10 years or older.");
    assert.equal(about[4]?.text, "Open Monday 10:00–20:00.");
  });

  it("uses Sanity metadata for the title and description when it is set", () => {
    const karting: VenueProfileInput = {
      ...court,
      name: "Go Karting Tyger Valley",
      metadata: {
        title: null,
        ogTitle:
          "Extreme Go Karting Tyger Valley — Indoor Karting in Bellville, Cape Town",
        description:
          "Indoor karting on the mezzanine at Tyger Valley Centre, Bellville. Sessions from R150; book WhatsApp first.",
      },
    };
    assert.equal(
      venueDocumentTitle(karting),
      "Extreme Go Karting Tyger Valley — Indoor Karting in Bellville, Cape Town",
    );
    assert.match(venueProfileDescription(karting), /Tyger Valley Centre/);
    assert.equal(
      venueDocumentTitle({
        ...karting,
        metadata: { title: "Custom title", ogTitle: "Ignored og title" },
      }),
      "Custom title",
    );
  });

  it("drops the play boilerplate from the generated meta description", () => {
    const withFood: VenueProfileInput = {
      ...court,
      has_food_menu: true,
      has_parking: true,
    };
    const description = venueProfileDescription(withFood);
    assert.equal(/is where you can play/i.test(description), false);
    assert.equal(/food and parking/i.test(description), false);
    assert.match(description, /Action Padel in Century City, Cape Town/);
    assert.match(description, /2 outdoor courts/);
    assert.match(venueProfileLede(withFood), /is where you can play padel/);
  });
});
