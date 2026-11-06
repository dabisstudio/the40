# THE 40 — Homepage starter

A responsive Next.js homepage starter for THE 40, designed in an editorial × cinematic direction.

## Status

Phase 1 foundation done: `.gitignore`, ESLint flat config (`next/core-web-vitals`), `next/font` (DM Sans + Playfair Display), expanded metadata + Open Graph/Twitter defaults, `sitemap.ts`/`robots.ts`, `.env.example` for future Sanity/Resend vars. Build and lint pass.

Phase 4 CMS layer done: Sanity schemas (`sanity/schemas/`), optional client (`lib/sanity/`), content fetching layer (`lib/content.ts`) with sample-content fallback. Homepage featured story, stories index/detail and sitemap read through `lib/content.ts`; with no Sanity env vars set, pages render from `lib/data/sample-content.ts`. Build and lint pass without credentials.

## Run locally

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open `http://localhost:3000`.

## What's included

- Cinematic atlas homepage: equation hero, scroll-scrubbed manifesto, four numbered chapters (Cities, People, Stories, Lessons), story ledger, city rail, canvas globe, proof band, field log, index of 40, finale
- Editorial/cinematic visual system (ink/paper + one signal accent)
- Full route set: stories, episodes, people, cities, experiments, journal, the-40, about, participate, contact, search, privacy, terms
- Newsletter, nomination and contact APIs with validation + rate limiting
- Optional Sanity CMS layer with sample-content fallback (see .env.example)
- Metadata, Open Graph, sitemap, robots, JSON-LD
- Visible reduced-motion notice + reader Rhythm control (Calm/Std/Cine)

## Important before production

This is a front-end starter, not a deployed or production-integrated website.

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

## Sanity CMS setup

Sanity is optional. With no Sanity env vars set, the site renders from `lib/data/sample-content.ts` (clearly marked editorial placeholders). To switch to live CMS content:

1. Create a project at [sanity.io](https://www.sanity.io) (or run `npm create sanity@latest` in a separate `studio/` folder and copy `sanity/schemas/*` into its schema directory).
2. In the Studio, register the nine document types (`story`, `person`, `city`, `series`, `season`, `experiment`, `lesson`, `mediaAsset`, `siteSettings`) via `sanity/schemas/index.ts` (`schemaTypes`).
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SANITY_PROJECT_ID` (and dataset if not `production`).
4. Add content, then run `npm run dev` — `lib/content.ts` picks up Sanity automatically. Any fetch failure falls back to sample content.

No embedded Studio route ships in this app: the standalone-Studio path above keeps production builds credential-free. The homepage city panel and people/city detail pages are still static or pending (later phases); only the featured story, stories index/detail and sitemap are CMS-backed so far.

## Visual concept

If included, see `public/images/the40-visual-concept.png`.
