import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decodeHtmlEntities } from "./html-entities.ts";

describe("decodeHtmlEntities", () => {
  it("decodes numeric and named apostrophe entities", () => {
    assert.equal(decodeHtmlEntities("Cracker Zac&#x27;s Menlyn"), "Cracker Zac's Menlyn");
    assert.equal(decodeHtmlEntities("Zac&#39;s"), "Zac's");
    assert.equal(decodeHtmlEntities("Zac&apos;s"), "Zac's");
  });

  it("collapses double-encoded entities", () => {
    assert.equal(decodeHtmlEntities("Zac&amp;#x27;s"), "Zac's");
    assert.equal(decodeHtmlEntities("Zac&amp;apos;s"), "Zac's");
  });

  it("leaves plain text unchanged", () => {
    assert.equal(decodeHtmlEntities("Shooters Fourways"), "Shooters Fourways");
    assert.equal(decodeHtmlEntities("Cracker Zac's Menlyn"), "Cracker Zac's Menlyn");
  });
});