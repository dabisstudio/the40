# THE 40 — Homepage starter

A responsive Next.js homepage starter for THE 40, designed in an editorial × cinematic direction.

## Status

Phase 1 foundation done: `.gitignore`, ESLint flat config (`next/core-web-vitals`), `next/font` (Fraunces + Space Mono; Satoshi via Fontshare), expanded metadata + Open Graph/Twitter defaults, `sitemap.ts`/`robots.ts`, `.env.example` for future Sanity/Resend vars. Build and lint pass.

Hosting: Cloudflare Workers via `@opennextjs/cloudflare` — see `CLOUDFLARE.md` (`npm run build:cf`, `npm run preview`, `npm run deploy`).

Phase 4 CMS layer done: Sanity schemas (`studio/schemaTypes/`, project `gwnfenj0`), optional client (`lib/sanity/`), content fetching layer (`lib/content.ts`) with sample-content fallback. Homepage featured story, stories index/detail and sitemap read through `lib/content.ts`; with an empty dataset, pages render from `lib/data/sample-content.ts`. Build and lint pass.

## Run locally

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000`.

Deploy to Cloudflare: `npx wrangler login`, then `npm run deploy`. See `CLOUDFLARE.md` for env vars, secrets and custom domain setup.

## What's included

- Cinematic atlas homepage: equation hero, scroll-scrubbed manifesto, four numbered chapters (Cities, People, Stories, Lessons), story ledger, city rail, canvas globe, proof band, field log, index of 40, finale
- Editorial/cinematic visual system (ink/paper + one signal accent)
- Full route set: stories, episodes, people, cities, experiments, journal, the-40, about, participate, your-40, passport, recap, contact, search, privacy, terms
- Newsletter, nomination and contact APIs with validation + rate limiting
- Optional Sanity CMS layer with sample-content fallback (see .env.example)
- Metadata, Open Graph, sitemap, robots, JSON-LD
- Visible reduced-motion notice + reader Rhythm control (Calm/Std/Cine)

## Important before production

This deploys to Cloudflare Workers today, but editorial content, video and email are not production-integrated yet.

- Replace all sample photography URLs with licensed THE 40 photography/video stills.
- Replace sample story, city and route links with real CMS content.
- Connect the newsletter form to Resend, Buttondown, Beehiiv or another chosen provider. It is currently visual-only.
- Add Sanity schemas and query-backed content before editorial publishing.
- Add real social URLs, privacy policy, terms, contact details and cookie/analytics decisions.
- Implement functional search and mobile navigation.
- Review image licensing, performance, contrast and keyboard navigation.
- The phrase “From Dakar to the world” and all sample content are placeholders until editorially approved.

## Suggested next architecture

`app/(site)/stories/[slug]`, `app/(site)/cities/[slug]`, `app/(site)/people/[slug]`, `app/(site)/about`, `app/(site)/movement`, `app/(site)/passport`.

Recommended CMS: Sanity. Keep editorial content in Sanity; use a database only for user-generated submissions, membership, or transactional features that need it.

## Sanity CMS + Studio

Project `gwnfenj0`, dataset `production`. The standalone Studio lives in `studio/` (own `package.json`, deps, build):

- `cd studio && npm run dev` → Studio at http://localhost:3333 (log in with your Sanity account).
- `cd studio && npm run deploy` → publish the Studio (first run asks for a `*.sanity.studio` hostname).
- Schemas: nine document types (`story`, `person`, `city`, `series`, `season`, `experiment`, `lesson`, `mediaAsset`, `siteSettings`) in `studio/schemaTypes/`. After editing: `npx sanity schema deploy` from `studio/`.

The Next.js app reads through `lib/content.ts`, which prefers Sanity and falls back to `lib/data/sample-content.ts` (marked placeholders) whenever the dataset is empty or unreachable. `.env` already points at the project — publish a story in the Studio and it appears on the site after the next build. No embedded Studio route ships in this app, keeping production web builds credential-free.

## Visual concept

If included, see `public/images/the40-visual-concept.png`.

## Social art

Build-time generator for share cards, thumbnails, the guest kit and city
cards (T-01…T-10 + Thumb-A + G-1…G-4):

- `npm run social:build` → `public/social/{crop}/{template}-{slug}.png` (+ `.svg`) + `manifest.json`.
- `npm run social:teaser -- --story={slug}` → 15s vertical MP4 in `public/social/teaser/`.
- `npm run social:launch -- --story={slug} --date=YYYY-MM-DD` → dated launch-week plan + captions in `public/social/launch/{slug}/`.
- `/your-40` fan card generator (client canvas, same G-1 geometry); `npm run social:proof` verifies the renderer.
- `/passport` stamp collection (localStorage, claim ritual on story/city pages, shareable progress card).
- Remembering homepage (welcome strip, continue rail with resume reading) + story reading progress with silent resume.
- Global command palette (Cmd+K): fuzzy search across stories, people, cities, lessons + actions.
- Living premieres: countdown + notify-me capture on horizon cities (Convex `premiereWatchers`); see `docs/premiere-flip.md` for the flip procedure.
- Autonomous premiere tick (Convex cron): flips due cities in Sanity, emails watchers via Resend, prunes presence; headcount on premiere bands.
- Live wall + fan gallery: shared Convex answers/cards with local fallbacks (`npm run social:proof:api` executes the handlers); see `docs/live-wall.md`.
- Story pages use the T-01 OG crop, person pages G-1, city pages T-06.
- Re-run before building whenever stories, people, cities, or art change.
- See `docs/social-system.md` for the Figma rebuild spec and operator guide.
