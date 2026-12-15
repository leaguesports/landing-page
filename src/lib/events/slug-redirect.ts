import {
  fixtureSlugFromTitle,
  legacyFixtureSlugFromTitle,
  parseFixtureSlug,
} from "../sports/events-feed.ts";

export type EventSlugCandidate = {
  title: string;
  startsAt?: string | null;
  /** CMS `slug.current`. Often the title slug without the date suffix. */
  slug?: string | null;
  previousSlugs?: readonly string[] | null;
};

const GENERIC_TOKENS = new Set(["grand", "prix", "the", "and", "vs"]);

/** Distinctive title token for a GROQ `match` when the stored slug differs. */
export function eventSlugLookupToken(slug: string): string | null {
  const { baseSlug } = parseFixtureSlug(slug.trim().toLowerCase());
  const tokens = baseSlug
    .split("-")
    .filter((part) => part.length >= 4 && !GENERIC_TOKENS.has(part));
  tokens.sort((a, b) => b.length - a.length);
  return tokens[0] ?? null;
}

function norm(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

/**
 * Current `/fixtures/{slug}` for an old URL, or null when the request is
 * already current or more than one fixture could own it.
 *
 * Matches `previousSlugs`, the pre-transliteration slug (São Paulo →
 * s-o-paulo), and a different date suffix on the same base slug.
 */
export function resolveEventSlugRedirect(
  requested: string,
  candidates: readonly EventSlugCandidate[],
): string | null {
  const needle = norm(requested);
  if (!needle) return null;

  const rows = candidates.flatMap((candidate) => {
    const title = candidate.title?.trim() ?? "";
    if (!title) return [];
    const startsAt = candidate.startsAt ?? null;
    return [
      {
        candidate,
        canonical: fixtureSlugFromTitle(title, startsAt),
        legacy: legacyFixtureSlugFromTitle(title, startsAt),
      },
    ];
  });

  if (rows.some((row) => row.canonical === needle)) return null;

  const hits = new Set<string>();
  const requestedParts = parseFixtureSlug(needle);

  for (const row of rows) {
    const aliases = new Set<string>();
    const cms = norm(row.candidate.slug);
    if (cms) aliases.add(cms);
    for (const previous of row.candidate.previousSlugs ?? []) {
      const text = norm(previous);
      if (text) aliases.add(text);
    }
    aliases.add(row.legacy);
    const legacyParts = parseFixtureSlug(row.legacy);
    const canonicalParts = parseFixtureSlug(row.canonical);
    if (
      legacyParts.baseSlug &&
      legacyParts.baseSlug !== canonicalParts.baseSlug
    ) {
      aliases.add(legacyParts.baseSlug);
    }

    const aliasHit = aliases.has(needle);
    const dateMove =
      Boolean(requestedParts.day) &&
      Boolean(canonicalParts.day) &&
      requestedParts.baseSlug === canonicalParts.baseSlug &&
      requestedParts.day !== canonicalParts.day;
    const legacySameDay =
      legacyParts.baseSlug !== canonicalParts.baseSlug &&
      requestedParts.baseSlug === legacyParts.baseSlug &&
      (!requestedParts.day || requestedParts.day === canonicalParts.day);

    if (aliasHit || dateMove || legacySameDay) hits.add(row.canonical);
  }

  if (hits.size !== 1) return null;
  const target = [...hits][0]!;
  return target === needle ? null : target;
}
