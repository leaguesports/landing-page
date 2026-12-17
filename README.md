This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Production (Vercel) environment

The browser talks to same-origin `/api/*` on `https://leaguesports.co.za`. Next.js rewrites unmatched `/api` paths to the Railway Express API so Google OAuth cookies are first-party.

Set these on the Vercel project (Production):

| Variable | Required | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | `https://leaguesports.co.za` |
| `NEXT_PUBLIC_API_URL` | recommended | `https://league-sports-api-production.up.railway.app` |
| `API_ORIGIN` | optional | Same Railway origin. Overrides `NEXT_PUBLIC_API_URL` for the rewrite destination if you ever need them to differ. |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | yes | Sanity project id (sitemap + pages) |
| `NEXT_PUBLIC_SANITY_DATASET` | yes | Sanity dataset |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | optional | Google Analytics id |
| `ABLY_API_KEY` | if padel realtime is used | Ably API key |
| `SANITY_API_TOKEN` | if venue claim writes | Sanity write token |
| `GITHUB_WEBHOOK_SECRET` | if GitHub PR webhooks | Shared secret for `POST /api/webhooks/github` (HMAC `X-Hub-Signature-256`) |
| `GITHUB_WEBHOOK_FORWARD_URL` | optional | When set, parsed webhook payloads are POSTed here as JSON (for downstream automation) |

Do **not** set `NEXT_PUBLIC_API_URL` to `https://leaguesports.co.za` — that loops the `/api` proxy.

## GitHub pull request webhooks (Hookdeck)

`POST /api/webhooks/github` verifies GitHub’s signature on the raw body, handles **Pull requests** and **Pull request reviews**, logs a structured line (with `X-GitHub-Delivery` for idempotency), and optionally forwards JSON to `GITHUB_WEBHOOK_FORWARD_URL`. Unsigned or mis-signed requests are rejected; if `GITHUB_WEBHOOK_SECRET` is unset, the route returns 503 and does not process events.

Setup is done by the site owner (not automated by this repo):

1. **Hookdeck** — Create a connection with a GitHub source and destination = this app’s webhook URL: production `https://leaguesports.co.za/api/webhooks/github`. For local dev, run the [Hookdeck CLI](https://hookdeck.com/docs/cli): `hookdeck listen 3000 github` and use the CLI source URL as the GitHub webhook URL.
2. **GitHub** — In the repo **Settings → Webhooks**, add the Hookdeck source URL, content type `application/json`, the same secret as `GITHUB_WEBHOOK_SECRET`, and subscribe to **Pull requests** and **Pull request reviews**.
3. **Hosting** — Set `GITHUB_WEBHOOK_SECRET` in Vercel (or your host) to that same secret.

The hardcoded production Railway origin is a fallback **only** when `VERCEL_ENV=production`. Vercel Preview and local `next dev` without `API_ORIGIN` / `RAILWAY_API_URL` / `NEXT_PUBLIC_API_URL` do not proxy or server-fetch production.

On the Railway API (not this repo), keep:

```
GOOGLE_REDIRECT_URI=https://leaguesports.co.za/api/auth/providers/google/callback-url
FRONTEND_URL=https://leaguesports.co.za
```

Google Cloud Console authorized redirect URI must be that same callback URL. Local Next.js routes that are **not** proxied: `/api/realtime*`, `/api/venues/claim`, `/api/venues/search`, fixture feed/live, and `/api/f1-replay*`. Coverage notify (`/api/intents/coverage`, `/api/intents/coverage/unsubscribe`) is proxied to Railway.

## GA4 conversions (#188)

Client helper: `track(event, params)` in `src/lib/analytics/track.ts`. Fires via existing `gtag` from `@next/third-parties/google` when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. Events are client-only (no SSR double-fire). No emails or names in event params.

**Full page → event map:** [`src/lib/analytics/TRACKING.md`](src/lib/analytics/TRACKING.md) (machine catalog: `surfaces.ts`).

**Mark these as GA4 conversions (Brandon):**

| Event | When |
| --- | --- |
| `game_start` | Padel record/capture opens (live start when sessions ship) |
| `game_lock` | Scorecard lock or capture result |
| `generate_lead` | Coverage notify submit (`POST /api/intents/coverage`) or follow email |
| `share_click` | WhatsApp or copy-link after start / lock / organise / event share |

Other funnel events (not conversions): `link_click` (all anchors — usage map), `cta_click`, `deep_link_land`, `auth_soft_wall`, `roadmap_vote`, `conversion_fallback`, `search_submit`, `search_result_click`.

Params include `page_type`, `cta_slot` (`hero` \| `sticky` \| `inline` \| `empty`), and sport/city/slug enums — never PII.

## Local development (padel match create)

The browser always calls same-origin `/api/*` on this Next.js app. Do **not** fetch Railway (or `:3100`) from client code.

To create a match on `/padel/new`:

1. Run Postgres (the API needs `DATABASE_URL`).
2. Start the sibling `league-sports-api` on port **3100**.
3. Point this app’s rewrite at that process:

```
NEXT_PUBLIC_API_URL=http://localhost:3100
```

`API_ORIGIN` overrides `NEXT_PUBLIC_API_URL` for the rewrite destination if you need them to differ.

4. `npm run dev` and open [http://localhost:3000](http://localhost:3000).

If `league-sports-api` is not listening, Start Match shows an unreachable error that names that origin (Postgres is required for a real create).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
