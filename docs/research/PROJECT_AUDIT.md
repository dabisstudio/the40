# THE 40 — Project Audit

Date: 2026-12-01. Scope: full repo capability audit with file evidence.
Method: source inspection + `tsc`, `eslint` re-run in this session; build result
carried from the repo-audit child (69 s, 46/46 pages) and not re-run to save time.

## Verification commands run (this session)

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0, no output |
| `npx eslint` | 0 errors, 6 warnings (unused eslint-disable directives in `convex/_generated/*`) |
| `next build` (prior child, carried) | 46/46 static pages prerendered in 69 s |
| Dev-server smoke test | NOT POSSIBLE — sandbox denies `listen()` (EPERM on 0.0.0.0 and 127.0.0.1); rendering claims rest on prerender success |

## 12-capability status table

| # | Capability | Status | File evidence |
|---|---|---|---|
| 1 | Routes + pages | Fully implemented | 26 app routes: 16 index/detail pages (`app/stories/[slug]`, `app/cities/[slug]`, `app/people/[slug]`, journal, experiments, episodes, atlas/the-40, your-40, passport, recap, participate, search, about, contact, privacy, terms) + 7 API routes (`app/api`: newsletter, nominations, contact, wall, fan-cards, premiere-watch, presence) + `sitemap.ts`/`robots.ts`. Every index+detail page has metadata, `generateStaticParams`, `notFound` guards. |
| 2 | Design + typography | Fully implemented | Fraunces + Space Mono via `next/font`, Satoshi via Fontshare; `app/globals.css` + `app/atlas.css` (~723 lines). `lib/social/tokens.ts` is the single source (Ink/Paper/Signal palette, 5 crops, SERIF/MONO stacks). `docs/social-system.md` mirrors tokens 1:1 as a Figma rebuild spec. |
| 3 | Animations | Fully implemented | Lenis `SmoothScroll` + `RhythmContext` (Calm/Std/Cine) with reduced-motion support; `ManifestoScrub` (framer-motion word scrub), `Reveal`, `Preloader`, `Ticker`, `CursorReadout`, canvas `Globe` + `GlobeSection`, `LetterboxToggle`, `EquationHero` cycling word. `prefers-reduced-motion` kill-switch in `globals.css`. |
| 4 | Sanity wiring | Partially implemented | 10 schema types in `studio/schemaTypes` (story, person, city, series, season, experiment, lesson, mediaAsset, siteSettings + index). Story refs city+person+series+season+lessons; GROQ in `lib/sanity/queries.ts` mirrors `types/content.ts`. BUT `getJournalPosts`/`getExperiments` in `lib/content.ts:154-168` never query Sanity (sample-only). `.env` sets project id + `production` dataset, but dataset contents unverified from sandbox. |
| 5 | Convex backend | Partially implemented | `convex/schema.ts`: 8 tables (newsletter, nominations, contact, watchers, wall, fanCards, presence + premieres support). Mutations+queries in 6 modules, `premieres:tick` action, 5-min cron in `crons.ts`. BUT `CONVEX_URL` is empty locally → app runs in stub mode; no deployment state verified. Code is Fully implemented; wiring is Partially implemented. Counted Partially here. |
| 6 | API routes | Fully implemented | 7 routes under `app/api` (+ upload-url noted by audit). All validate + rate-limit (`lib/rate-limit.ts`) + honest stub/503 fallbacks. `social:proof:api` 12/12 PASS incl. rate-limit, validation, 503 guards. |
| 7 | Passport | Fully implemented | `lib/passport.ts`: versioned localStorage engine — `stampCity` (idempotent, first-claim-wins, :76), `rankFor` (:92), `claimable` — now-showing only (:104), corrupt-tolerant load. `PassportBook` 40-slot grid + progress + rank + canvas share card + download/share. `StampButton` wired on story + city detail pages. Cloud accounts explicitly future work. |
| 8 | Social cards | Fully implemented | 15 templates T01–T10 + G1–G4 + ThumbA in `lib/social/templates`, Satori + resvg `render.ts`. Committed art under `public/social/` + teaser MP4 + manifest. Story/person/city pages set OG images via `storyOgImage`/`personOgImage`/`cityOgImage`. `teaserFor()` auto-plays MP4 in the episode player when the manifest lists the story. |
| 9 | Launch sequencer | Fully implemented | `scripts/social-launch.ts` renders dated T-07 countdowns + `plan.json` + `captions.md` per story. Committed launch pack for `from-dakar-to-the-world` with d07+d03 renders. |
| 10 | Live wall | Partially implemented | Wall API + `Your40Wall` 15 s polling + `mergeWallEntries` live/local merge (proof-passing). FanCards gallery + upload-url publish flow; stub reports "gallery closed" honestly. Moderation = Convex dashboard status flip only — no admin UI, no IP blocks. |
| 11 | Search | Fully implemented | `lib/search.ts` fuzzy scorer + grouped capped results, proof harness PASS. `CommandPalette` Cmd+K global in layout with actions + keyboard nav + `/search` fallback; `/search` dynamic page renders full results from the same index. |
| 12 | Deploy + env | Partially implemented | `next build` PASS; `wrangler.jsonc` nodejs_compat; open-next config; `CLOUDFLARE.md` routing. Resend/Stream/R2/preview secrets empty (reserved); social URLs TODO; Unsplash photos. In-memory rate limit documented per-isolate; no KV/R2 bindings yet. |

## Content inventory (sample data, `lib/data/sample-content.ts`)

4 cities (marrakech, rabat, dakar, london), 4 people, 2 stories
(`from-dakar-to-the-world`, `the-dyers-patience`), 2 journal posts, 2 experiments.
Editorial content is ~10% of a 40-city season and Unsplash-backed.

## Biggest gaps and risks

1. Live backends unwired — `CONVEX_URL` empty (stub mode), Sanity dataset state
   unverified, Resend/Stream/R2 reserved. Forms persist nowhere; premiere tick cannot run.
2. Journal + experiments have no Sanity read path at all — blocks real publishing.
3. "Question Atlas" and "Story Trails" do not exist anywhere in the repo (grep: zero
   hits) — they are hypothesis names only, with no schema, route, or component behind them.
4. No browser/runtime verification possible in sandbox — motion, canvas cards, and
   palette behavior rest on prerender success, not observed rendering.

## Unresolved (carried, single repo-inspection attempt made)

- Dev-server runtime check: sandbox denies `listen()`; no homepage/route curl possible.
- Live Sanity dataset contents (project id set, dataset `production`): not queried.
- Convex deployment state (dev/prod URLs, pushed schema, cron registration): unverified.
- Visual/interactive browser verification: no headed browser in sandbox.

## Phase 0 verification record (2026-12-02, "Stamped & Guided" increment 0)

- **Convex deployed (dev):** `npx convex dev --once` pushed schema + functions +
  5-min `premieres:tick` cron to `perfect-barracuda-321` (dashboard: 40min-fit/the40).
  `CONVEX_URL` written to local `.env.local` (gitignored, dev only).
- **Persistence verified live:** newsletter subscribe returns `duplicate:false`
  then `duplicate:true`; nominations insert returns an id (status `new`,
  invisible publicly); wall list/count and premiere count queries OK (0 rows);
  `premieres:tick` runs and fails closed (`skipped:true`, no env keys set).
  Test rows: `phase0-verify@example.com` subscriber + 1 nomination (dev only).
- **Sanity `production` dataset: reachable and EMPTY** (0 docs of every type).
  Recorded 2026-12-02: all content renders from `sample-content.ts` by design.
  Sample copy stays out of the dataset deliberately (illustrative placeholders).
- **Journal/experiments read path added:** new `journalPost` schema type,
  additive `number`/`premise`/`status` fields on `experiment`, GROQ queries in
  `lib/sanity/queries.ts`, Sanity-first + sample fallback in `lib/content.ts`.
  Schema compiles (`sanity schema extract`); both new GROQ queries execute
  against the live API (empty results).
- **Stub mode intact:** `social:proof:api` (forces `CONVEX_URL` empty) all PASS.
- **Gates:** `tsc` exit 0, `eslint` 0 errors, `next build` 46/46 pages.
