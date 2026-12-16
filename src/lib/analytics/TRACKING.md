# GA4 tracking reference

Client helper: `track(event, params)` in `track.ts`. Activation loop helper: `trackActivation` in `activation.ts`. Both fire via `gtag` from `@next/third-parties/google` when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set. Events are client-only (no SSR double-fire). No emails, names, phones, or tokens in params.

Structured catalog: `surfaces.ts` (kept in sync by `surfaces.test.ts`).

## Conversion events (`track`)

| Event | Mark as GA4 conversion? | When it fires |
| --- | --- | --- |
| `link_click` | no | **Every** `<a href>` click site-wide (nav, footer, cards, CTAs) — usage map |
| `cta_click` | no | Named conversion CTAs (`TrackedCtaLink` / `ConversionKit`) |
| `game_start` | **yes** | Padel “Record a match” opens the capture scorecard |
| `game_lock` | **yes** | Padel capture saves a finished match |
| `share_click` | **yes** | WhatsApp / copy-link (CTA share, post-lock share, event share) |
| `deep_link_land` | no | Shared event or venue URL lands in-loop |
| `auth_soft_wall` | no | Soft wall sheet opens (save progress / lobby guest intents) |
| `generate_lead` | **yes** | Coverage notify submit, sport/series follow email submit |
| `roadmap_vote` | no | Roadmap vote succeeds |
| `conversion_fallback` | no | Coverage notify empty/error/view fallback |
| `search_submit` | no | Hero or navbar search submit |
| `search_result_click` | no | Hero or navbar search result click |
| `lobby_*` | no | Catalog reserved — lobby UI redirected to `/play`; not fired today |

## Activation events (`trackActivation`)

| Event | When |
| --- | --- |
| `padel_match_create` | Padel capture opens |
| `padel_match_lock` | Padel capture saves |
| `padel_scorecard_share` | Reserved for share after live scorecard (not wired on capture share UI yet — use `share_click` via `PostActionShare`) |
| `badge_earned` | Reserved for progress badges |

## By page / surface

### Global chrome

| Surface | Events | Notes |
| --- | --- | --- |
| All anchors | `link_click` | `LinkClickTracker` — `from_path`, `to_path`, `link_area` (`header` \| `footer` \| `main` \| …), `link_kind` |
| Navbar search | `search_submit`, `search_result_click` | `search_location: navbar` |
| Auth soft wall | `auth_soft_wall` | Any page that triggers soft wall |

`link_click` is the usage layer: header logo, desktop/mobile nav, footer Discover/Legal, in-page cards, WhatsApp/tel/mailto, and conversion CTAs (those also fire `cta_click` when they have `data-cta-id`). No link text is sent.

### Home `/` (`SportyHome`)

| Surface | Events | `cta_id` |
| --- | --- | --- |
| Find a bar / Find a court | `cta_click` | `find_bar`, `find_court` |
| Next-up fixture card | `cta_click` | `next_up_fixture` |
| All fixtures | `cta_click` | `all_fixtures` |
| Fixture tickets | `cta_click` | `fixture_ticket` |
| Pick your sport tiles | `cta_click` | `pick_sport` |
| City Watch / Play | `cta_click` | `city_watch`, `city_play` |
| Guide cards | `cta_click` | `guide_card` |
| Claim your venue | `cta_click` | `claim_venue` |

`page_type` is `other` for home marketing CTAs. Navbar search still fires `search_*` globally; the marketing home no longer mounts `HeroSearch`.

### Play landing `/play`

| Surface | Events | `page_type` / `cta_id` |
| --- | --- | --- |
| City chips | `cta_click` | `other` / `pick_city` |
| Most-played sport card | `cta_click` | `other` / `most_played_sport` |
| Venue hub directory links | `cta_click` | `venue` via `VenueHubTrackedLink` |

### Watch landing `/watch`

| Surface | Events | `page_type` / `cta_id` |
| --- | --- | --- |
| City chips | `cta_click` | `other` / `pick_city` |
| Big-match CTA | `cta_click` | `other` / `big_match` |
| Venue hub directory links | `cta_click` | `venue` via `VenueHubTrackedLink` |

### Play city/sport `/play/{sport}/{city}`

| Surface | Events | Notes |
| --- | --- | --- |
| Hero + sticky `ConversionKit` | `cta_click` (+ `share_click` on WhatsApp CTAs) | `page_type: play_city_sport` |
| Empty venues `CoverageNotify` | `conversion_fallback`, `generate_lead` | On view / submit / error |

### Watch city/sport `/watch/...`

| Surface | Events | Notes |
| --- | --- | --- |
| Hero + sticky `ConversionKit` | `cta_click` | `page_type: watch_city_sport` |
| Venue cards | `cta_click` | `cta_id: open_venue` |
| Empty coverage notify | `conversion_fallback`, `generate_lead` | |

### Guides `/guides/...`

| Surface | Events | Notes |
| --- | --- | --- |
| Hero / mid / end `ConversionKit` + sticky | `cta_click` | `page_type: guide` |
| In-body `CtaPair` | `cta_click` | `cta_slot: inline` |
| Venue cards | `cta_click` | `open_venue` |

### Events `/events/[slug]`

| Surface | Events | Notes |
| --- | --- | --- |
| `DeepLinkLand` | `deep_link_land` | Shared scorecard/event links |
| Hero + sticky `ConversionKit` | `cta_click`, `share_click` (Share event) | `page_type: event` |
| Reserve specials | `cta_click` | `cta_id: reserve` |
| Coverage notify | `conversion_fallback`, `generate_lead` | |

### Venues `/venues/[slug]`

| Surface | Events | Notes |
| --- | --- | --- |
| `DeepLinkLand` | `deep_link_land` | |
| Hero + sticky `ConversionKit` | `cta_click` (+ `share_click` on WhatsApp CTA) | `page_type: venue` |
| Contact icon buttons | `cta_click` | `contact_phone` / `contact_email` / `contact_whatsapp` / `contact_website` |
| Aside “Get directions” | `cta_click` | `cta_id: directions` |
| Specials Reserve | `cta_click` | `cta_id: reserve` |

### Venues hub `/venues`

| Surface | Events | Notes |
| --- | --- | --- |
| Directory / finder links | `cta_click` | `VenueHubTrackedLink` |

### Sport & series follow `/sports/[sport]`, `/series/[series]`

| Surface | Events | Notes |
| --- | --- | --- |
| Follow email band | `generate_lead` | `FollowSignup` — `page_type: sport` or `series` |

### Play mode `/play?mode=padel` (scorecard)

| Surface | Events | Notes |
| --- | --- | --- |
| Record a match | `game_start`, `padel_match_create` | Opens capture |
| Save finished match | `game_lock`, `padel_match_lock` | |
| Post-lock share | `share_click` | WhatsApp / copy via `PostActionShare` |

### Roadmap `/roadmap`

| Surface | Events | Notes |
| --- | --- | --- |
| Vote | `roadmap_vote` | `page_type: roadmap` |

## Params cheat sheet

Common keys (sanitized in `sanitizeTrackParams`):

- `page_type` — see `PAGE_TYPES` in `track.ts`
- `cta_slot` — `hero` \| `sticky` \| `inline` \| `empty`
- `cta_id` — verb id (`start_match`, `find_watch`, `pick_city`, …)
- `sport`, `city`, `slug` — slug enums only
- `link_click`: `from_path`, `to_path`, `link_kind`, `link_area`, `external_host`, `same_path`
- Search: `search_location`, `result_group`, `query_length`, …
- Share: `channel` (`whatsapp` \| `copy`)

Never send PII. The helper strips email/name/token keys and email-shaped string values.

## GA4 exploration tips

- Path usage: `link_click` → break down by `from_path` × `to_path` or `link_area`
- Header vs footer vs page body: `link_area`
- Conversion moments: filter `cta_click` / `game_*` / `generate_lead` / `share_click`
- External (WhatsApp, maps): `link_kind=external` + `external_host`
