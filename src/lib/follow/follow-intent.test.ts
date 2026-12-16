import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildFollowPayload } from "./follow-intent.ts";

describe("buildFollowPayload", () => {
  it("normalises email and slug", () => {
    assert.deepEqual(
      buildFollowPayload({
        email: " Fan@Mail.com ",
        kind: "series",
        slug: "United-Rugby-Championship",
        sourcePage: "/series/x",
      }),
      {
        email: "fan@mail.com",
        kind: "series",
        slug: "united-rugby-championship",
        sourcePage: "/series/x",
      },
    );
  });

  it("rejects bad email, slug or kind", () => {
    assert.equal(
      buildFollowPayload({ email: "nope", kind: "sport", slug: "rugby" }),
      null,
    );
    assert.equal(
      buildFollowPayload({ email: "a@b.co", kind: "sport", slug: "rug by" }),
      null,
    );
    assert.equal(
      buildFollowPayload({
        email: "a@b.co",
        kind: "team" as "sport",
        slug: "rugby",
      }),
      null,
    );
  });
});
