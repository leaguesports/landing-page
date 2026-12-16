/**
 * Follow a sport or a competition by email. Posts to the Railway API through
 * the same-origin `/api` proxy. Email goes to the API only, never to analytics.
 */
export const FOLLOW_CREATE_PATH = "/api/intents/follow" as const;

export type FollowKind = "sport" | "series";

export type FollowIntentPayload = {
  email: string;
  kind: FollowKind;
  slug: string;
  sourcePage?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function buildFollowPayload(input: {
  email: string;
  kind: FollowKind;
  slug: string;
  sourcePage?: string | null;
}): FollowIntentPayload | null {
  const email = input.email.trim().toLowerCase();
  const slug = input.slug.trim().toLowerCase();
  if (!EMAIL.test(email) || !SLUG.test(slug) || slug.length > 96) return null;
  if (input.kind !== "sport" && input.kind !== "series") return null;
  const sourcePage = input.sourcePage?.trim().slice(0, 500);
  return {
    email,
    kind: input.kind,
    slug,
    ...(sourcePage ? { sourcePage } : {}),
  };
}
