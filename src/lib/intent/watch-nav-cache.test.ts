import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

/**
 * Soft-nav clicks (e.g. Watch → Premier League) wait on the Watch RSC payload.
 * Awaiting searchParams opts the route into dynamic `no-store` rendering, so
 * every click re-hits Sanity. Keep fixture/view deep-links on the client.
 */
describe("watch nav cacheability", () => {
  const watchPage = readFileSync(
    new URL("../../app/watch/[[...route]]/page.tsx", import.meta.url),
    "utf8",
  );
  const playPage = readFileSync(
    new URL("../../app/play/page.tsx", import.meta.url),
    "utf8",
  );
  const playRoute = readFileSync(
    new URL("../../app/play/[...route]/page.tsx", import.meta.url),
    "utf8",
  );
  const experience = readFileSync(
    new URL("../../components/intent/WatchCityExperience.tsx", import.meta.url),
    "utf8",
  );
  const locationsQuery = readFileSync(
    new URL("./data.ts", import.meta.url),
    "utf8",
  );

  it("ISR-caches Watch and Play pages without awaiting searchParams", () => {
    assert.match(watchPage, /export const revalidate = 300/);
    assert.doesNotMatch(watchPage, /\bsearchParams\b/);
    assert.match(playPage, /export const revalidate = 300/);
    assert.match(playRoute, /export const revalidate = 300/);
  });

  it("reads fixture/view deep-links from useSearchParams behind Suspense", () => {
    assert.match(experience, /useSearchParams/);
    assert.match(experience, /Suspense/);
    assert.match(experience, /isWatchFixturesView/);
    assert.match(experience, /resolveWatchFixtureSelection/);
  });

  it("lists activity locations from venues, not nested suburb counts", () => {
    assert.match(locationsQuery, /array::unique/);
    assert.match(locationsQuery, /_id in \$ids/);
    assert.doesNotMatch(
      locationsQuery,
      /type == "suburb" && \(\s*count\(\*\[_type == "venue"/,
    );
  });
});
