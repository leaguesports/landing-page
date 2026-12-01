import { formatFixtureStartLabel } from "../events/meta.ts";
import { normalizePhoneForWhatsApp } from "../venues/contact-cta.ts";
import {
  fixtureSlugFromTitle,
  normalizeFixtureKey,
  parseFixtureSlug,
} from "../sports/events-feed.ts";
import type { VenueSpecial } from "../../sanity/schemaTypes/special.ts";

export const RESERVE_LABEL = "Reserve / Enquire";
export const WEEKEND_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export type SpecialFixtureRef = {
  slug: string;
  title: string;
  startsAt: string | null;
};

export type VenueReserveContact = {
  bookingUrl?: string | null;
  website?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
};

function parseInstant(value: string | null | undefined): number | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : null;
}

export function specialWindowContains(
  special: Pick<VenueSpecial, "startsAt" | "endsAt">,
  instant: string | number | Date | null | undefined,
): boolean {
  const start = parseInstant(special.startsAt);
  const end = parseInstant(special.endsAt);
  const time =
    instant instanceof Date
      ? instant.getTime()
      : typeof instant === "number"
        ? instant
        : parseInstant(instant ?? null);
  if (start === null || end === null || time === null) return false;
  return time >= start && time <= end;
}

/** Current when now is inside startsAt..endsAt, inclusive. */
export function isCurrentSpecial(
  special: Pick<VenueSpecial, "startsAt" | "endsAt">,
  now: Date,
): boolean {
  return specialWindowContains(special, now);
}

export function isInNextDays(
  iso: string | null | undefined,
  now: Date,
  windowMs = WEEKEND_WINDOW_MS,
): boolean {
  const time = parseInstant(iso);
  if (time === null) return false;
  const start = now.getTime();
  return time >= start && time < start + windowMs;
}

/**
 * Event-linked specials match that fixture only.
 * CMS slug, public title slug, and title+day slug all count.
 */
export function specialMatchesEvent(
  special: Pick<VenueSpecial, "eventSlug" | "eventTitle" | "eventStartsAt">,
  fixture: SpecialFixtureRef,
): boolean {
  const eventSlug = special.eventSlug?.trim().toLowerCase() ?? "";
  const fixtureSlug = fixture.slug.trim().toLowerCase();
  const { baseSlug } = parseFixtureSlug(fixtureSlug);
  if (eventSlug) {
    if (eventSlug === fixtureSlug || eventSlug === baseSlug) return true;
    if (eventSlug === fixtureSlugFromTitle(fixture.title).toLowerCase()) return true;
    if (eventSlug === fixtureSlugFromTitle(fixture.title, fixture.startsAt).toLowerCase()) {
      return true;
    }
  }
  const eventTitle = special.eventTitle?.trim() ?? "";
  if (!eventTitle) return false;
  return (
    normalizeFixtureKey(eventTitle, special.eventStartsAt ?? fixture.startsAt) ===
    normalizeFixtureKey(fixture.title, fixture.startsAt)
  );
}

export function specialHasEventLink(
  special: Pick<VenueSpecial, "eventSlug" | "eventTitle">,
): boolean {
  return Boolean(special.eventSlug?.trim() || special.eventTitle?.trim());
}

/**
 * A bar card shows a special when the venue matches, the special is current,
 * an event link (if any) is this fixture, and a venue-wide special's dates
 * cover the screening kickoff.
 */
export function specialMatchesFixtureVenue(
  special: VenueSpecial,
  fixture: SpecialFixtureRef,
  venueSlug: string,
  now: Date,
): boolean {
  if (special.venueSlug.trim().toLowerCase() !== venueSlug.trim().toLowerCase()) {
    return false;
  }
  if (!isCurrentSpecial(special, now)) return false;
  if (specialHasEventLink(special)) return specialMatchesEvent(special, fixture);
  return specialWindowContains(special, fixture.startsAt);
}

/** Venue page: every current special for this venue, event-linked or not. */
export function currentSpecialsForVenue(
  specials: readonly VenueSpecial[],
  venueSlug: string,
  now: Date,
): VenueSpecial[] {
  const needle = venueSlug.trim().toLowerCase();
  return specials.filter(
    (special) =>
      special.venueSlug.trim().toLowerCase() === needle &&
      isCurrentSpecial(special, now),
  );
}

export function buildReserveMessage(
  eventTitle: string,
  startsAt: string | null | undefined,
): string {
  const name = eventTitle.replace(/\s+/g, " ").trim() || "this event";
  const when = formatFixtureStartLabel(startsAt);
  if (when) {
    return `Hi, I'd like to reserve a table for the ${name} on ${when}.`;
  }
  return `Hi, I'd like to reserve a table for the ${name}.`;
}

export function safeHttpUrl(value: string | null | undefined): string | null {
  const text = value?.trim() ?? "";
  if (!text) return null;
  try {
    const url = new URL(text);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** wa.me link. E.164 keeps its country code; local SA numbers are normalised. */
export function whatsAppReserveHref(
  number: string | null | undefined,
  message: string,
): string | null {
  const raw = number?.trim() ?? "";
  if (!raw) return null;
  const digits = raw.startsWith("+")
    ? raw.replace(/\D/g, "")
    : normalizePhoneForWhatsApp(raw);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function reserveHrefForSpecial(
  special: Pick<VenueSpecial, "bookingUrl" | "whatsappNumber">,
  message: string,
): string | null {
  const booking = safeHttpUrl(special.bookingUrl);
  if (booking) return booking;
  return whatsAppReserveHref(special.whatsappNumber, message);
}

/**
 * No special: booking URL, then website, then WhatsApp, then phone.
 * Nothing usable means no button.
 */
export function reserveHrefForVenue(
  venue: VenueReserveContact,
  message: string,
): string | null {
  const booking = safeHttpUrl(venue.bookingUrl);
  if (booking) return booking;
  const website = safeHttpUrl(venue.website);
  if (website) return website;
  const whatsapp = whatsAppReserveHref(venue.whatsapp, message);
  if (whatsapp) return whatsapp;
  return whatsAppReserveHref(venue.phone, message);
}

export function reserveMessageForSpecial(
  special: Pick<VenueSpecial, "title" | "eventTitle" | "eventStartsAt">,
  fixture?: SpecialFixtureRef | null,
): string {
  if (fixture) return buildReserveMessage(fixture.title, fixture.startsAt);
  if (special.eventTitle?.trim()) {
    return buildReserveMessage(special.eventTitle, special.eventStartsAt);
  }
  return buildReserveMessage(special.title, null);
}
