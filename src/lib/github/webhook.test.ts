import assert from "node:assert/strict";
import crypto from "node:crypto";
import { describe, it, mock } from "node:test";
import {
  handleGithubEvent,
  parseGithubWebhookEvent,
  processGithubWebhook,
  verifyGithubWebhookSignature,
} from "./webhook.ts";

const TEST_SECRET = "test-webhook-secret";

function sign(body: string, secret = TEST_SECRET): string {
  const hex = crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");
  return `sha256=${hex}`;
}

describe("verifyGithubWebhookSignature", () => {
  it("accepts a valid signature", () => {
    const body = '{"zen":"非思"}';
    assert.equal(
      verifyGithubWebhookSignature(body, sign(body), TEST_SECRET),
      true,
    );
  });

  it("rejects a tampered body", () => {
    const body = '{"zen":"original"}';
    const tampered = '{"zen":"tampered"}';
    assert.equal(
      verifyGithubWebhookSignature(tampered, sign(body), TEST_SECRET),
      false,
    );
  });

  it("rejects a missing signature header", () => {
    assert.equal(verifyGithubWebhookSignature("{}", null, TEST_SECRET), false);
  });
});

describe("processGithubWebhook", () => {
  it("returns 503 when GITHUB_WEBHOOK_SECRET is not set", async () => {
    const body = "{}";
    const result = await processGithubWebhook({
      rawBody: body,
      signatureHeader: sign(body),
      eventType: "ping",
      deliveryId: "d-1",
      webhookSecret: undefined,
    });
    assert.equal(result.status, 503);
    assert.match(String(result.body.error), /not configured/i);
  });

  it("returns 401 when signature header is missing", async () => {
    const result = await processGithubWebhook({
      rawBody: "{}",
      signatureHeader: null,
      eventType: "ping",
      deliveryId: "d-2",
      webhookSecret: TEST_SECRET,
    });
    assert.equal(result.status, 401);
  });

  it("ignores ping events", async () => {
    const body = '{"zen":"Keep it logically awesome."}';
    const result = await processGithubWebhook({
      rawBody: body,
      signatureHeader: sign(body),
      eventType: "ping",
      deliveryId: "d-ping",
      webhookSecret: TEST_SECRET,
    });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true, ignored: true });
  });

  it("ignores unknown event types", async () => {
    const body = JSON.stringify({ action: "created" });
    const result = await processGithubWebhook({
      rawBody: body,
      signatureHeader: sign(body),
      eventType: "issue_comment",
      deliveryId: "d-unknown",
      webhookSecret: TEST_SECRET,
    });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true, ignored: true });
  });
});

describe("parseGithubWebhookEvent", () => {
  const repo = { full_name: "leaguesports/landing-page" };

  it("parses pull_request opened", () => {
    const payload = {
      action: "opened",
      number: 42,
      repository: repo,
      pull_request: {
        number: 42,
        title: "Add webhook",
        html_url: "https://github.com/leaguesports/landing-page/pull/42",
        draft: false,
        merged: false,
        user: { login: "owner" },
        head: { ref: "feature" },
        base: { ref: "main" },
        labels: [{ name: "bot:engineer" }],
      },
    };
    const parsed = parseGithubWebhookEvent("pull_request", payload);
    assert.ok(parsed);
    assert.equal(parsed?.kind, "pull_request");
    if (parsed?.kind !== "pull_request") return;
    assert.equal(parsed.action, "opened");
    assert.equal(parsed.repoFullName, "leaguesports/landing-page");
    assert.equal(parsed.number, 42);
    assert.equal(parsed.title, "Add webhook");
    assert.equal(parsed.authorLogin, "owner");
    assert.equal(parsed.draft, false);
    assert.deepEqual(parsed.labels, ["bot:engineer"]);
    assert.equal(parsed.merged, null);
  });

  it("parses pull_request closed with merged true", () => {
    const payload = {
      action: "closed",
      repository: repo,
      pull_request: {
        number: 7,
        title: "Ship it",
        html_url: "https://github.com/leaguesports/landing-page/pull/7",
        draft: false,
        merged: true,
        user: { login: "dev" },
        head: { ref: "feature" },
        base: { ref: "main" },
        labels: [],
      },
    };
    const parsed = parseGithubWebhookEvent("pull_request", payload);
    assert.ok(parsed);
    if (parsed?.kind !== "pull_request") return;
    assert.equal(parsed.action, "closed");
    assert.equal(parsed.merged, true);
  });

  it("parses pull_request_review submitted", () => {
    const payload = {
      action: "submitted",
      repository: repo,
      pull_request: {
        number: 99,
        html_url: "https://github.com/leaguesports/landing-page/pull/99",
      },
      review: {
        html_url: "https://github.com/leaguesports/landing-page/pull/99#pullrequestreview-1",
        state: "approved",
        user: { login: "reviewer" },
      },
    };
    const parsed = parseGithubWebhookEvent("pull_request_review", payload);
    assert.ok(parsed);
    assert.equal(parsed?.kind, "pull_request_review");
    if (parsed?.kind !== "pull_request_review") return;
    assert.equal(parsed.action, "submitted");
    assert.equal(parsed.number, 99);
    assert.equal(parsed.reviewerLogin, "reviewer");
    assert.equal(parsed.reviewState, "approved");
  });
});

describe("processGithubWebhook handled events", () => {
  it("accepts a valid signature and returns ok for pull_request opened", async () => {
    const payload = {
      action: "opened",
      repository: { full_name: "org/repo" },
      pull_request: {
        number: 1,
        title: "T",
        html_url: "https://github.com/org/repo/pull/1",
        draft: true,
        user: { login: "a" },
        head: { ref: "h" },
        base: { ref: "main" },
        labels: [],
      },
    };
    const body = JSON.stringify(payload);
    const result = await processGithubWebhook({
      rawBody: body,
      signatureHeader: sign(body),
      eventType: "pull_request",
      deliveryId: "delivery-opened",
      webhookSecret: TEST_SECRET,
    });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true });
  });
});

describe("handleGithubEvent forward", () => {
  it("does not throw when forward fails", async () => {
    const original = process.env.GITHUB_WEBHOOK_FORWARD_URL;
    process.env.GITHUB_WEBHOOK_FORWARD_URL = "http://127.0.0.1:9/nope";
    mock.method(globalThis, "fetch", async () => {
      throw new Error("connection refused");
    });

    await assert.doesNotReject(() =>
      handleGithubEvent("d-fwd", {
        kind: "pull_request",
        action: "opened",
        repoFullName: "org/repo",
        number: 1,
        title: "T",
        htmlUrl: "https://github.com/org/repo/pull/1",
        authorLogin: "a",
        draft: false,
        headBranch: "h",
        baseBranch: "main",
        labels: [],
        merged: null,
      }),
    );

    mock.restoreAll();
    if (original === undefined) {
      delete process.env.GITHUB_WEBHOOK_FORWARD_URL;
    } else {
      process.env.GITHUB_WEBHOOK_FORWARD_URL = original;
    }
  });
});