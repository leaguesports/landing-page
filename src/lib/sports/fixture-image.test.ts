import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EVENT_CMS_PROJECTION, safeCdnUrl } from "./events-feed.ts";

describe("fixture image", () => {
  it("keeps only Sanity CDN URLs", () => {
    assert.equal(
      safeCdnUrl("https://cdn.sanity.io/images/4m59yeu0/production/a.jpg"),
      "https://cdn.sanity.io/images/4m59yeu0/production/a.jpg",
    );
    assert.equal(safeCdnUrl("https://example.com/a.jpg"), null);
    assert.equal(safeCdnUrl(null), null);
  });

  it("prefers the match photo, then the sport photo", () => {
    assert.match(EVENT_CMS_PROJECTION, /coalesce\(heroImage\.asset->url, \*\[_type == "sport"/);
  });
});
