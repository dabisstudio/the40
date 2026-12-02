# THE 40 — Architecture

Date: 2026-12-01. Records the Sanity vs Convex split, reference stability rules,
and the no-new-infra constraint for the first release.

## Responsibilities

### Sanity (editorial content — curated, versioned, published)

Owns: stories, people, cities, series, seasons, lessons, experiments, journal
posts, media assets, site settings (`studio/schemaTypes/*`, 10 types).
Read path: GROQ via `lib/sanity/queries.ts`, served through `lib/content.ts`,
which falls back to `lib/data/sample-content.ts` when Sanity is unreachable or
empty. Writes happen only in Sanity Studio by editors — the web app never
mutates Sanity.

First-release Sanity work: verify the `production` dataset contents; add the
missing read path for journal + experiments (`getJournalPosts`/`getExperiments`
are sample-only today); small additive fields only (`credits[]` on story,
`practicalInfo`/`sources` on city, `trail` doc deferred to phase 2).

### Convex (participation state — user-generated, high-write, moderated)

Owns: newsletter signups, nominations, contact messages, premiere watchers,
wall answers, fan cards (+ file storage), presence (`convex/schema.ts`, 8
tables). Accessed via `app/api/*` routes with validation + rate limiting
(`lib/rate-limit.ts`); honest stub/503 fallbacks when `CONVEX_URL` is empty.

First-release Convex work: deploy (set `CONVEX_URL`, push schema, register the
5-min `premieres:tick` cron); additive fields only (`title/summary/keywords/
photoStorageId` on nominations, `promptIds`, `visibility`).

### Browser localStorage (personal progress — private by default)

Owns: passport stamps (`lib/passport.ts`, versioned, corrupt-tolerant),
visit log + resume state (`lib/visits.ts`), recap derivation (`lib/recap.ts`),
wall draft merging (`lib/wall.ts`). No accounts; cloud sync explicitly future
work. New want-list/diary entries live here under the same store discipline.

## Stable ID / slug references

- **Slugs are the cross-system key.** `citySlug`, `storySlug`, `personSlug` are
  stable strings shared by Sanity docs, sample data, Convex rows (nominations
  reference `city`), localStorage records, OG image paths (`lib/social/paths.ts`),
  and sitemap entries. Never use Sanity `_id` outside Sanity queries.
- **References are by slug, joined at read time.** E.g. nominations carry a city
  slug string (not a Convex reference to a city table — cities live in Sanity).
  Fan cards carry `storySlug` + `citySlug`. This keeps Convex deployable and
  wipable without breaking editorial content.
- **Renames go through redirects.** If a slug changes, keep the old slug
  resolving (sample-data alias or Sanity redirect doc) — stamps, walls, and
  share cards already embed slugs.
- **Schema evolution is additive.** New optional fields with defaults; no field
  renames or type changes without a migration note in this doc. Passport store
  carries a version number; bump it on shape change with a tolerant loader.

## No new infra without requirement

The first release ("Stamped & Guided", see
[PRODUCT_DECISIONS](../research/PRODUCT_DECISIONS.md)) ships on the existing
stack only: Next.js static + Cloudflare (open-next), Sanity, Convex, Resend
(optional), browser localStorage. No new services, bindings, or vendors.

- No KV/R2 bindings (rate limit stays per-isolate in-memory; media stays in
  Sanity/Convex storage + committed `public/social` art).
- No auth provider (participation is link/secret-based; accounts deferred).
- No realtime service beyond Convex queries + 15 s wall polling.
- No map tile vendor (coords as text + directions links; embeds later).
- No search vendor (`lib/search.ts` + CommandPalette suffice at this corpus size).

A new dependency requires: a named requirement from the implementation plan, a
rejected-alternative note, and an env/secret entry in `.env.example` before code
lands.
