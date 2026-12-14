import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countdownTo } from "./countdown.ts";

const KICKOFF = "2027-02-07T15:00:00Z";
const at = (iso: string) => Date.parse(iso);

describe("countdownTo", () => {
  it("splits the time left into days, hours and minutes", () => {
    assert.deepEqual(countdownTo(KICKOFF, at("2027-02-05T12:30:00Z")), {
      state: "upcoming",
      days: 2,
      hours: 2,
      minutes: 30,
    });
  });

  it("rounds a part minute up so it never shows 0m before kickoff", () => {
    assert.deepEqual(countdownTo(KICKOFF, at("2027-02-07T14:59:30Z")), {
      state: "upcoming",
      days: 0,
      hours: 0,
      minutes: 1,
    });
  });

  it("is live for three hours after kickoff, then over", () => {
    assert.deepEqual(countdownTo(KICKOFF, at("2027-02-07T16:00:00Z")), {
      state: "live",
    });
    assert.deepEqual(countdownTo(KICKOFF, at("2027-02-07T18:30:00Z")), {
      state: "over",
    });
  });

  it("returns null without a valid start", () => {
    assert.equal(countdownTo(null, 0), null);
    assert.equal(countdownTo("soon", 0), null);
  });
});
