import { fixturePlainText } from "./index-bar.ts";
import { FIXTURE_TIMEZONE } from "../sports/events-feed.ts";

export type FixtureMetaInput = {
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoIntro?: string | null;
  competition?: string | null;
  teams?: Array<{ name: string }>;
  startsAt?: string | null;
  venueCount?: number;
  circuitLine?: string | null;
  broadcastInfo?: string | null;
};

const START_TIME_PLACEHOLDER = /sast start time/gi;

/**
 * Kickoff for titles and descriptions, in Africa/Johannesburg.
 * Example: "Sun 6 Dec, 15:00 SAST".
 */
export function formatFixtureStartLabel(
  iso: string | null | undefined,
): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: FIXTURE_TIMEZONE,
  }).formatToParts(parsed);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  const weekday = value("weekday");
  const day = value("day");
  const month = value("month");
  const hour = value("hour");
  const minute = value("minute");
  if (!weekday || !day || !month || !hour || !minute) return null;
  return `${weekday} ${day} ${month}, ${hour}:${minute} SAST`;
}

function withRealStartTime(
  text: string,
  iso: string | null | undefined,
): string {
  const label = formatFixtureStartLabel(iso);
  if (!label) return text;
  return text.replace(START_TIME_PLACEHOLDER, label);
}

function teamLine(input: FixtureMetaInput): string {
  const names = (input.teams ?? [])
    .map((team) => team.name.trim())
    .filter(Boolean);
  if (names.length >= 2) return names.join(" vs ");
  if (names.length === 1) return names[0] ?? input.title;
  return input.title.trim();
}

/** Document title / H1: seoTitle, else competition / teams / SAST kickoff. */
export function fixtureSeoTitle(input: FixtureMetaInput): string {
  const override = input.seoTitle?.trim();
  if (override) return withRealStartTime(override, input.startsAt);

  const bits = [teamLine(input)];
  const competition = input.competition?.trim();
  if (competition) bits.push(competition);
  const when = formatFixtureStartLabel(input.startsAt);
  if (when) bits.push(when);
  return bits.join(" · ");
}

/**
 * Document <title>. A CMS seoTitle wins. Otherwise lead with the fixture and
 * what South African searchers ask for ("what time is X in South Africa",
 * "where to watch X"). Google's sports box already shows the teams and
 * competition. The page H1 keeps `fixtureSeoTitle`.
 */
export function fixtureDocumentTitle(input: FixtureMetaInput): string {
  const override = input.seoTitle?.trim();
  if (override) return withRealStartTime(override, input.startsAt);

  const name = teamLine(input);
  const when = formatFixtureStartLabel(input.startsAt);
  return when
    ? `${name} time in SA: ${when} | Where to watch`
    : `${name}: where to watch in SA`;
}

const BROADCAST_META_MAX = 70;

/** One short broadcast sentence for meta descriptions, or null. */
function broadcastLine(info: string | null | undefined): string | null {
  const text = info?.replace(/\s+/g, " ").trim() ?? "";
  if (!text || text.length > BROADCAST_META_MAX) return null;
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function clampDescription(text: string): string {
  if (text.length <= 160) return text;
  const clipped = text.slice(0, 157).replace(/\s+\S*$/, "");
  return `${clipped}…`;
}

export function fixtureSeoDescription(input: FixtureMetaInput): string {
  const override = input.seoDescription?.trim();
  if (override) return withRealStartTime(override, input.startsAt);

  const intro = fixturePlainText(input.seoIntro ?? "");
  if (intro) {
    const timed = withRealStartTime(intro, input.startsAt);
    if (timed.length <= 160) return timed;
    const clipped = timed.slice(0, 157).replace(/\s+\S*$/, "");
    return `${clipped}…`;
  }

  const title = teamLine(input);
  const when = formatFixtureStartLabel(input.startsAt);
  const venueCount = input.venueCount ?? 0;
  const circuit = input.circuitLine?.trim();
  const broadcast = broadcastLine(input.broadcastInfo);
  const starts = when ? `${title}: ${when}.` : null;
  if (venueCount > 0) {
    const venues =
      venueCount === 1
        ? "1 venue screening it, with specials and bookings."
        : `${venueCount} bars and venues screening it, with specials and bookings.`;
    return clampDescription(
      [starts ?? `Where to watch ${title}.`, broadcast, venues].filter(Boolean).join(" "),
    );
  }
  if (circuit) {
    return clampDescription(
      [
        starts,
        broadcast,
        `Weekend timetable in SA time and where to watch ${title} at ${circuit}.`,
      ]
        .filter(Boolean)
        .join(" "),
    );
  }
  return clampDescription(
    [
      starts,
      broadcast,
      `Kickoff in SA time, TV and streaming options, and where to watch ${title} near you.`,
    ]
      .filter(Boolean)
      .join(" "),
  );
}
