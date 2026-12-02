# THE 40 — QA Report: "Stamped & Guided" first release

Date: 2026-12-02. Covers Phase 0 + increments 1–9 from
[IMPLEMENTATION_PLAN](./IMPLEMENTATION_PLAN.md). Every increment shipped only
after its gates passed: `tsc`, `eslint`, the relevant proof harness, and
`next build`.

## Global gates (final state)

| Check | Result |
|---|---|
| `npx tsc --noEmit` (whole project) | exit 0 |
| `npx eslint .` | 0 errors, 6 warnings (pre-existing unused-disable directives in `convex/_generated/*`) |
| `npm run social:proof` | all checks passed (incl. 30+ new checks) |
| `npm run social:proof:api` | all checks passed (incl. 11 new nominations cases) |
| `npm run build` | 46/46 pages prerendered |
| `sanity schema extract` (studio) | compiles; `journalPost`, `credits`, `practicalInfo`, `sources` present |

## Per-increment verification

### 0. Backend wiring
- `npx convex dev --once` pushed schema + functions + 5-min `premieres:tick`
  cron to dev deployment `perfect-barracuda-321`; `CONVEX_URL` in `.env.local`.
- Live: newsletter subscribe (`duplicate:false` → `true`), nomination insert,
  wall/premiere queries OK; `premieres:tick` fails closed (`skipped:true`).
- Sanity `production` dataset queried: reachable, empty (all sample rendering
  by design; placeholder copy deliberately not imported).
- Journal/experiments Sanity read path added; both new GROQ queries execute
  against the live API (empty results).
- Stub mode intact (`social:proof:api` forces empty `CONVEX_URL`).

### 1. Tri-state stamp row
- Passport store v2 (`want`/`saved` + tolerant v1 migration); `StampButton`
  renders three `aria-pressed` toggles; stamp claims once, want/saved toggle.
- Proof: 12/12 store probe checks + committed `social:proof` checks (toggle,
  idempotent re-stamp, v1 migration, corrupt recovery).

### 2. Watchlist + Continue row
- `stampCity` auto-evicts `want`; `nextCity` prefers wanted+showing cities
  (`watchlist` mode, "From your list" kicker); empty list = previous behavior.
- Proof: preference, non-showing skip, stamped skip, auto-evict.

### 3. Nearby + Related rails
- Haversine nearby rail on city pages; shared-lesson related rail on city +
  story pages with `#topic-*` anchors on lessons; next-story fallback when empty.
- Verified in static HTML: Nearby on all 4 sample cities, topic anchors on all
  lessons, fallback link present; matching logic proven with synthetic fixtures
  (samples share no lessons, so Related correctly hides).

### 4. Category chips
- `?filter=people|stories` chips with counts; blocks stay server-rendered
  (SEO/no-JS safe), chips enhance post-mount; `aria-current` on active.
- Verified blocks present in static HTML for all 4 cities; parse/visibility
  matrix proven.

### 5. Prompt picker + metadata-at-save
- 8-prompt picker fills the story placeholder and stores `promptIds`; optional
  title/summary/keywords/photo with inline errors + server 400s; photo upload
  via new `nominations/upload-url` route + `generateUploadUrl` mutation.
- Convex redeployed; live submit with metadata + URL mint verified.

### 6. Trust sections + credits
- City: About (existing Sanity `overview`, newly projected), Know-before-you-go,
  collapsible Sources. Story: person byline + `credits[]` in `dl` semantics.
- Studio schema compiles; extended GROQ executes live; all sections verified
  in static HTML on every sample city/story.

### 7. Recap scroll narrative + banners
- Stamps render as scroll-stepped scenes (IntersectionObserver + replay +
  skip link + reduced-motion/no-observer fallbacks); share card gated at
  ≥3 stamps with a friendly gate panel; site-wide header hairline + `NN/40`
  mini count, live-updating on save.
- Proof: gate threshold; build passes (steps render post-mount by design).

### 8. Engagement + a11y sweep
- Story quiz (deterministic, keyboard-native buttons, Skip-to-reveal);
  Preloader keyboard skip button + Escape; manifesto skip link; wall
  "newest first" copy; city BreadcrumbList JSON-LD.
- Verified in HTML: quiz with 4 options, breadcrumb JSON-LD parses and
  validates (3 positions), skip links present; quiz builder proven.

### 9. Hardening + release
- `visibility` on wall/fan/nominations; public queries filter to public
  (+ legacy rows); nominations default `private`; release checkbox and
  visibility radios are separate controls with plain-language copy.
- Passport JSON export/import with shape validation (empty imports rejected).
- Proof: round-trip, strict parse, public filter, consent 400s; Convex
  redeployed; live consent submit verified.

## Known unverified items (honest gaps)

- No headed-browser/axe run: sandbox denies `listen()` and ships no browser.
  Touched pages use semantic HTML, labelled controls, visible focus states,
  and reduced-motion paths, but axe-clean is NOT claimed — run `axe` on
  `/cities/*`, `/stories/*`, `/recap`, `/passport`, `/participate` in a browser.
- Hidden-row exclusion proven at the predicate level (`isPublicRow`) plus code
  inspection; no live hidden row exists to query (dashboard-only moderation).
- Live Sanity content path verified with empty results only; first real publish
  should be smoke-checked in Studio preview + production render.
- Wall `list`/`count` now `collect()` before filtering (correctness over
  index-take); revisit with a status+visibility compound approach past ~10k rows.
