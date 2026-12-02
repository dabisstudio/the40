# THE 40 — Implementation Plan

Date: 2026-12-01. Small, independently testable increments in priority order for
the "Stamped & Guided" first release (decided in
[../research/PRODUCT_DECISIONS.md](../research/PRODUCT_DECISIONS.md)). Each
increment lists acceptance criteria. `QA_REPORT.md` stays pending until
implementation work begins — there is nothing to QA yet.

## 0. Backend wiring (precondition — unblocks all participation)

- Deploy Convex: set `CONVEX_URL`, push `convex/schema.ts`, confirm the 5-min
  `premieres:tick` cron is registered.
- Query the Sanity `production` dataset; record which slugs exist vs sample-only.
- Add Sanity read path for journal + experiments in `lib/content.ts`
  (`getJournalPosts`/`getExperiments` currently sample-only).
- Acceptance: newsletter + nomination + wall writes persist in Convex
  dashboard; a journal post edited in Studio renders on the site; stub fallbacks
  still work with `CONVEX_URL` emptied.

## 1. Tri-state stamp row (S)

Extend the `StampButton` row on `app/cities/[slug]` + `app/stories/[slug]` with
Been / Want to go / Saved states (AO F4), persisted in the versioned passport
store. Acceptance: three `aria-pressed` toggles; state survives reload;
idempotent re-stamp; corrupt store recovers to empty.

## 2. Watchlist with auto-evict (S)

localStorage want-list keyed by `citySlug` (Letterboxd F2); stamping a city
removes it. Surface as a Continue row via `nextCity`/`resumeCandidate`
(`lib/visits.ts`). Acceptance: add/remove persists; stamp auto-clears the
entry; empty state renders.

## 3. Nearby + Related rails (M)

On the city page: Nearby cities via haversine over `coordinates` + Related
stories via shared lesson/theme (AO F9); on the story page replace the single
next-story link with a topic-scoped rail + `#topic` anchors (NOWNESS F8).
Acceptance: rails render on all 4 sample cities; empty-nearby (e.g. London at
low density) degrades to Related only; anchors scroll to the rail.

## 4. Category chips + counts (S)

"What do you want" chips filtering people/stories per city via query param, no
schema change (AO F11). Acceptance: chip counts match rendered cards; active
chip has `aria-current`; deep link with `?filter=` works on load.

## 5. Prompt picker + metadata-at-save (S/M)

Great-Questions-style prompt picker feeding the nominations form (StoryCorps
F4); extend nominations with title/summary/keywords/photo + `promptIds`
validators (F5). Acceptance: picking a prompt fills the placeholder and stores
the id; all four metadata fields validate (length + type) with inline errors;
keywords indexed for discovery.

## 6. Trust sections + credits (S)

Render `city.overview` as About + new `practicalInfo` + collapsible Sources
(AO F5); add `credits[] {role, name}` to `studio/schemaTypes/story.ts` and
render under the player (NOWNESS F6); director-style byline via person ref
(NOWNESS F4). Acceptance: sections render from Sanity with sample fallback;
`<details>` for Sources; credits list uses `dl` semantics.

## 7. Recap scroll narrative (M)

Retell one visitor's season as Pudding-style scroll steps — stamps as scenes
with per-scene replay affordance (Pudding pattern 3) — upgrading static
`RecapExperience`. Add "X of 40 stamped" progress banners site-wide (AO F16)
and gate the share card on a minimum-stamp threshold (Letterboxd F8).
Acceptance: steps advance on scroll with `prefers-reduced-motion` final state;
skip links present; share card requires ≥3 stamps with a friendly empty state.

## 8. Engagement + a11y sweep (S)

Guess-then-reveal quiz blocks on story pages ("which city taught X?", Pudding
pattern 4, zero backend); Skip links on `Preloader`/`ManifestoScrub` (pattern
8); chronological copy on walls ("newest first, no ranking" — Are.na F9);
JSON-LD geo breadcrumbs on city pages (AO F17). Acceptance: quiz is
keyboard-operable with Skip; axe-clean on touched pages; breadcrumb JSON-LD
validates.

## 9. Hardening + release (S)

Convex `visibility` field on wall/fan/nominations (StoryCorps F6-lite, no
dual-claim yet); JSON passport export/import (Letterboxd F10); release-vs-
visibility copy split on the submit page (StoryCorps F7). Acceptance: hidden
items never render publicly; export → wipe → import round-trips stamps;
release checkbox and visibility radio are separate controls with plain-language
copy.

## Deferred to phase 2 (not in this release)

Question Atlas, Story Trails (`trail` Sanity doc), map embeds, live recording
rooms / PWA recorder beyond upload, accounts + social graph, ratings, full
Voices faceted archive, regional editions, Are.na Connect graph, Pudding
play-before-data game and explore-mode endings.

## Effort estimate

S ≈ 0.5–1 day, M ≈ 2–3 days. Total ≈ 7 S + 4 M ≈ **3–4 weeks for one engineer**,
including the phase-0 wiring and the release hardening. Assumes sample content
stands in until editorial delivers; each increment is shippable independently
behind no flags.
