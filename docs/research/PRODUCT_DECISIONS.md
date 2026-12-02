# THE 40 — Product Decisions

Date: 2026-12-01. Scores candidate capabilities A–F on eight axes (1–5 each;
complexity/ops/cost/time scored as burden: 1 = heavy, 5 = light, so higher is
always better). Evidence comes from [PROJECT_AUDIT](./PROJECT_AUDIT.md) and
[REFERENCE_RESEARCH](./REFERENCE_RESEARCH.md).

## Capability scorecard

| Axis ↓ / Capability → | A. Tri-state stamp row | B. Nearby/Related rails | C. Prompt picker + metadata | D. Recap scroll narrative | E. Watchlist + diary | F. Faceted Voices archive |
|---|---|---|---|---|---|---|
| User value | 4 | 5 | 4 | 4 | 3 | 3 |
| Differentiation | 2 | 3 | 4 | 5 | 2 | 4 |
| Editorial value | 3 | 4 | 5 | 3 | 2 | 5 |
| Repeat engagement | 4 | 4 | 3 | 3 | 5 | 3 |
| Complexity (5=light) | 5 | 3 | 4 | 3 | 4 | 2 |
| Ops burden (5=light) | 5 | 5 | 4 | 5 | 5 | 2 |
| Cost (5=light) | 5 | 5 | 5 | 5 | 5 | 3 |
| Time to first release (5=fast) | 5 | 4 | 4 | 4 | 4 | 2 |
| **Total /40** | **33** | **33** | **33** | **32** | **30** | **24** |

- A = Atlas Obscura tri-state engagement (Been/Want/Saved) on the StampButton row.
- B = AO double recommendation: Nearby cities (haversine) + Related stories (shared lesson).
- C = StoryCorps Great Questions prompt picker + metadata-at-save on nominations.
- D = Pudding director's-cut replay: recap retold as scroll steps (stamps as scenes).
- E = Letterboxd watchlist (auto-evict on stamp) + dated diary entries.
- F = StoryCorps faceted archive (city/collection/year) over accepted nominations.

A/B/C tie at 33 and are mutually reinforcing; D at 32 is the differentiation
play. E is cheap but low editorial value. F scores lowest: it needs moderated
volume that does not exist yet (4 nominations pipeline states exist in code,
zero accepted items in content).

## Challenging the hypothesis: Question Atlas + Story Trails + Passport

The standing hypothesis appears to be that the first release centers on a
Question Atlas plus Story Trails plus Passport. The evidence pushes back:

1. **Neither Atlas-as-questions nor Trails exist in the repo.** Grep for
   "Question Atlas" and "Story Trails" returns zero hits: no schema, route, or
   component. Passport, by contrast, is Fully implemented (`lib/passport.ts`,
   `PassportBook`, `StampButton` wired on two detail pages). Building the
   hypothesis means building two flagship surfaces from zero while the proven
   surface (passport) gets no new fuel.
2. **Content volume cannot support either surface.** 4 cities / 2 stories cannot
   fill an atlas or a trail without looking empty; AO's city guide works because
   it shows "51 Cool Things" with counts. An atlas of 4 dots and trails through
   2 stories would advertise thinness. The audit's biggest content risk applies
   directly.
3. **References argue for depth on existing pages, not new top-level surfaces.**
   AO's wins (tri-state buttons, trust sections, category chips), NOWNESS's
   wins (scoped prev/next, credits, picks rail), and Letterboxd's wins
   (watchlist, diary) all enrich story/city/passport pages the repo already has.
   Only AO curated lists (the `trail` doc idea, M) support Trails — and it is
   explicitly a checklist over existing cities, i.e. phase 2 content, not a
   launch surface.
4.. **What the references do validate:** Passport as the retention core
   (Letterboxd diary/stamps split, AO passport gamification both map 1:1 onto
   it), and participation intake (StoryCorps funnel + prompts + metadata) as the
   way to grow content volume so an atlas/trails surface is viable later.

Verdict: **defer Question Atlas and Story Trails to phase 2** (they need 15–20
cities minimum to avoid looking empty). Lead the first release with Passport
depth + discovery depth on existing pages + participation intake that grows the
corpus.

## Recommended smallest coherent first release ("Stamped & Guided")

1. Tri-state stamp row (A, S) — Been / Want / Saved on city + story pages.
2. Nearby + Related rails (B, M) — haversine cities + shared-lesson stories.
3. Prompt picker + metadata-at-save (C, S/M) — Great-Questions-style prompts,
   title/summary/keywords/photo on nominations.
4. Recap scroll narrative (D, M) — one visitor's season as scroll steps.
5. Watchlist auto-evict (E-slice, S) — want-list keyed by citySlug, clears on stamp.
6. Backend wiring (precondition, S/M) — deploy Convex (set `CONVEX_URL`, push
   schema, register cron), verify Sanity `production` dataset contents, add the
   journal/experiments Sanity read path.

Explicitly out: Question Atlas, Story Trails, map embeds, live recording rooms,
accounts/social graph, regional editions, ratings, full Voices archive (F).

## Adapt vs reject (reference highlights)

- ADAPT now: tri-state buttons, Nearby/Related rails, category chips, scoped
  prev/next rail, prompt picker, metadata-at-save, guess-then-reveal quizzes,
  skip links, chronological newest-first walls, "X of 40 stamped" banners.
- ADAPT later (phase 2): `trail` Sanity doc (Story Trails), map+list search,
  passport export, aggregate stamp overlay, time scrubber, Voices archive,
  3-tier privacy + release/visibility split, transcript player.
- REJECT for THE40: star ratings (spam/storage, no editorial need), algorithmic
  feeds (trust; Are.na proves chrono works), like buttons (dead-end vanity;
  Connect/passport instead), regional site editions (L, premature), browser
  extension, native-app recorder (PWA MediaRecorder suffices).
