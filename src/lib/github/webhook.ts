import crypto from "node:crypto";

const SIGNATURE_PREFIX = "sha256=";

const HANDLED_PULL_REQUEST_ACTIONS = new Set([
  "opened",
  "reopened",
  "ready_for_review",
  "converted_to_draft",
  "synchronize",
  "closed",
]);

const HANDLED_PULL_REQUEST_REVIEW_ACTIONS = new Set([
  "submitted",
  "edited",
  "dismissed",
]);

const FORWARD_TIMEOUT_MS = 5_000;

export type ParsedPullRequestEvent = {
  kind: "pull_request";
  action: string;
  repoFullName: string;
  number: number;
  title: string;
  htmlUrl: string;
  authorLogin: string;
  draft: boolean;
  headBranch: string;
  baseBranch: string;
  labels: string[];
  merged: boolean | null;
};

export type ParsedPullRequestReviewEvent = {
  kind: "pull_request_review";
  action: string;
  repoFullName: string;
  number: number;
  pullRequestHtmlUrl: string;
  reviewerLogin: string;
  reviewState: string;
  reviewHtmlUrl: string;
};

export type ParsedGithubEvent =
  | ParsedPullRequestEvent
  | ParsedPullRequestReviewEvent;

export function verifyGithubWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  if (!signatureHeader?.startsWith(SIGNATURE_PREFIX)) {
    return false;
  }
  const providedHex = signatureHeader.slice(SIGNATURE_PREFIX.length);
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  let providedBuf: Buffer;
  let expectedBuf: Buffer;
  try {
    providedBuf = Buffer.from(providedHex, "hex");
    expectedBuf = Buffer.from(expectedHex, "hex");
  } catch {
    return false;
  }
  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asBoolean(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function parseGithubWebhookEvent(
  eventType: string,
  body: unknown,
): ParsedGithubEvent | null {
  if (eventType === "pull_request") {
    return parsePullRequestEvent(body);
  }
  if (eventType === "pull_request_review") {
    return parsePullRequestReviewEvent(body);
  }
  return null;
}

function parsePullRequestEvent(body: unknown): ParsedPullRequestEvent | null {
  const root = asRecord(body);
  if (!root) return null;

  const action = asString(root.action);
  if (!action || !HANDLED_PULL_REQUEST_ACTIONS.has(action)) {
    return null;
  }

  const repo = asRecord(root.repository);
  const repoFullName = repo ? asString(repo.full_name) : null;
  const pr = asRecord(root.pull_request);
  if (!repoFullName || !pr) return null;

  const number = asNumber(pr.number) ?? asNumber(root.number);
  const title = asString(pr.title);
  const htmlUrl = asString(pr.html_url);
  const author = asRecord(pr.user);
  const authorLogin = author ? asString(author.login) : null;
  const draft = asBoolean(pr.draft);
  const head = asRecord(pr.head);
  const base = asRecord(pr.base);
  const headBranch = head ? asString(head.ref) : null;
  const baseBranch = base ? asString(base.ref) : null;

  if (
    number === null ||
    !title ||
    !htmlUrl ||
    !authorLogin ||
    draft === null ||
    !headBranch ||
    !baseBranch
  ) {
    return null;
  }

  const labels: string[] = [];
  if (Array.isArray(pr.labels)) {
    for (const item of pr.labels) {
      const label = asRecord(item);
      const name = label ? asString(label.name) : null;
      if (name) labels.push(name);
    }
  }

  let merged: boolean | null = null;
  if (action === "closed") {
    merged = asBoolean(pr.merged) ?? false;
  }

  return {
    kind: "pull_request",
    action,
    repoFullName,
    number,
    title,
    htmlUrl,
    authorLogin,
    draft,
    headBranch,
    baseBranch,
    labels,
    merged,
  };
}

function parsePullRequestReviewEvent(
  body: unknown,
): ParsedPullRequestReviewEvent | null {
  const root = asRecord(body);
  if (!root) return null;

  const action = asString(root.action);
  if (!action || !HANDLED_PULL_REQUEST_REVIEW_ACTIONS.has(action)) {
    return null;
  }

  const repo = asRecord(root.repository);
  const repoFullName = repo ? asString(repo.full_name) : null;
  const pr = asRecord(root.pull_request);
  const review = asRecord(root.review);
  if (!repoFullName || !pr || !review) return null;

  const number = asNumber(pr.number);
  const pullRequestHtmlUrl = asString(pr.html_url);
  const reviewer = asRecord(review.user);
  const reviewerLogin = reviewer ? asString(reviewer.login) : null;
  const reviewState = asString(review.state);
  const reviewHtmlUrl = asString(review.html_url);

  if (
    number === null ||
    !pullRequestHtmlUrl ||
    !reviewerLogin ||
    !reviewState ||
    !reviewHtmlUrl
  ) {
    return null;
  }

  return {
    kind: "pull_request_review",
    action,
    repoFullName,
    number,
    pullRequestHtmlUrl,
    reviewerLogin,
    reviewState,
    reviewHtmlUrl,
  };
}

function logStateForEvent(event: ParsedGithubEvent): string | undefined {
  if (event.kind === "pull_request_review") {
    return event.reviewState;
  }
  if (event.action === "closed") {
    return event.merged ? "merged" : "closed";
  }
  return event.draft ? "draft" : "open";
}

/**
 * Single extension point for PR webhook side effects (notify, sync status, etc.).
 * Today: structured log + optional forward to GITHUB_WEBHOOK_FORWARD_URL.
 */
export async function handleGithubEvent(
  deliveryId: string,
  event: ParsedGithubEvent,
): Promise<void> {
  console.info("[github-webhook]", {
    type: event.kind,
    action: event.action,
    repo: event.repoFullName,
    pr: event.number,
    state: logStateForEvent(event),
    deliveryId,
  });

  const forwardUrl = process.env.GITHUB_WEBHOOK_FORWARD_URL;
  if (!forwardUrl) {
    return;
  }

  try {
    const res = await fetch(forwardUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deliveryId, ...event }),
      signal: AbortSignal.timeout(FORWARD_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error("[github-webhook] forward non-ok status", res.status);
    }
  } catch (error) {
    console.error("[github-webhook] forward failed", error);
  }
}

export type ProcessGithubWebhookInput = {
  rawBody: string;
  signatureHeader: string | null;
  eventType: string | null;
  deliveryId: string | null;
  webhookSecret: string | undefined;
};

export type ProcessGithubWebhookResult = {
  status: number;
  body: Record<string, unknown>;
};

export async function processGithubWebhook(
  input: ProcessGithubWebhookInput,
): Promise<ProcessGithubWebhookResult> {
  const { rawBody, signatureHeader, eventType, deliveryId, webhookSecret } =
    input;

  if (!webhookSecret) {
    return {
      status: 503,
      body: { error: "GitHub webhook verification is not configured" },
    };
  }

  if (!verifyGithubWebhookSignature(rawBody, signatureHeader, webhookSecret)) {
    return { status: 401, body: { error: "Invalid signature" } };
  }

  const delivery = deliveryId ?? "unknown";

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    return { status: 400, body: { error: "Invalid JSON body" } };
  }

  if (!eventType || eventType === "ping") {
    return { status: 200, body: { ok: true, ignored: true } };
  }

  const parsed = parseGithubWebhookEvent(eventType, payload);
  if (!parsed) {
    return { status: 200, body: { ok: true, ignored: true } };
  }

  await handleGithubEvent(delivery, parsed);
  return { status: 200, body: { ok: true } };
}