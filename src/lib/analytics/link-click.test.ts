import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildLinkClickParams,
  resolveLinkKind,
  toSafeCtaId,
  toSafePath,
} from "./link-click.ts";

describe("toSafePath", () => {
  it("keeps pathname-shaped values", () => {
    assert.equal(toSafePath("/watch/rugby/cape-town"), "/watch/rugby/cape-town");
    assert.equal(toSafePath("/"), "/");
    assert.equal(toSafePath("/play?mode=padel"), "/play");
  });

  it("drops unsafe paths", () => {
    assert.equal(toSafePath("https://evil.test/x"), undefined);
    assert.equal(toSafePath("/ok?email=a@b.com"), "/ok");
    assert.equal(toSafePath("//cdn.example/x"), undefined);
  });
});

describe("resolveLinkKind", () => {
  const origin = "https://leaguesports.co.za";

  it("classifies internal, external, and special schemes", () => {
    assert.equal(resolveLinkKind("/watch", origin).kind, "internal");
    assert.equal(resolveLinkKind("/watch", origin).toPath, "/watch");
    assert.equal(resolveLinkKind("https://wa.me/123", origin).kind, "external");
    assert.equal(resolveLinkKind("#venues", origin).kind, "hash");
    assert.equal(resolveLinkKind("mailto:x@y.com", origin).kind, "mailto");
    assert.equal(resolveLinkKind("tel:+2711", origin).kind, "tel");
  });
});

describe("buildLinkClickParams", () => {
  it("builds sanitized usage params", () => {
    const params = buildLinkClickParams({
      href: "/play/padel",
      origin: "https://leaguesports.co.za",
      fromPath: "/",
      areaTarget: null,
      ctaId: "find_court",
    });
    assert.deepEqual(params, {
      link_kind: "internal",
      link_area: "unknown",
      from_path: "/",
      to_path: "/play/padel",
      same_path: false,
      cta_id: "find_court",
    });
    assert.equal(toSafeCtaId("Find A Bar!"), undefined);
  });
});
