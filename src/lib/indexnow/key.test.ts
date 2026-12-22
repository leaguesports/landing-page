import assert from "node:assert/strict";
import test from "node:test";
import { indexNowKey } from "./key.ts";

test("only a valid IndexNow key is served", () => {
  assert.equal(indexNowKey(" abcdef0123456789 "), "abcdef0123456789");
  assert.equal(indexNowKey(undefined), null);
  assert.equal(indexNowKey("short"), null);
  assert.equal(indexNowKey("has spaces in it"), null);
});
