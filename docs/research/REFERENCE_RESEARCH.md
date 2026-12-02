# THE 40 — Reference Research

Date: 2026-12-01. Six references, 70 features/patterns total. All findings are
original prose descriptions of public pages; no screenshots were capturable in the
research sandbox, so text descriptions substitute throughout. No reference identity,
code, copy, or assets were copied. Each record carries: ref URL, interaction,
problem solved, VERIFIED (seen in fetched HTML/text) vs INFERRED (reasoned, needs
browser check) labels, responsive notes, accessibility notes, complexity (S/M/L),
and a THE40 adaptation grounded in repo files.

---

## 1. Atlas Obscura (place discovery) — 17 features

1) Hero atlas search — https://www.atlasobscura.com/ — Kicker plus giant headline
plus a single "Search the Atlas" input. Cold-start problem. VERIFIED layout via
fetch; autocomplete INFERRED. Responsive: stacked hero, full-width input (INFERRED).
A11y: real label + combobox semantics. S. Adapt: hero search on THE40 cities index
querying `getCities`/`getStories` in `lib/content.ts`.

2) Serendipity buttons — same URL — "Places near me" + "Random place" pills above
the hero. Decision fatigue. VERIFIED present; geolocation-prompt vs instant-random
INFERRED. Responsive: wrap to two rows (INFERRED). A11y: announce random-nav. S for
/random (`/random` redirect); M for Near-me (geolocation). Adapt: "Random city" +
"Near me" on cities page; geopoint already in `studio/schemaTypes/city.ts`.

3) Place of the Day — same URL — large image + title + standfirst + contributor
avatar / "Added By". Daily return hook. VERIFIED. Responsive: image stacks above
text (INFERRED). A11y: linked heading, avatar alt "". S — reuse `City.status`
now-showing. Adapt: "City of the day" rotating among now-showing cities.

4) Tri-state engagement — /places/house-seven-gables — "Been Here / Want to go /
Added to list" buttons under the gallery. Lightweight intent capture. VERIFIED
labels. Responsive: 3-col to full-width stack (INFERRED). A11y: aria-pressed
toggles. S. Adapt: extend the `StampButton` + `VisitRecorder` row in
`app/cities/[slug]/page.tsx` with the same three states.

5) Trust sections — same URL — About narrative, "Know Before You Go" tips,
collapsible Sources. Credibility + practicality. VERIFIED. Responsive: single
column (INFERRED). A11y: native `<details>`. S. Adapt: render `city.overview` as
About + new `practicalInfo` array + sources in `city.ts`; page already has
city-block sections.

6) Contribution loop — same URL — Added By / Edited By avatar stacks + See All +
"Make an Edit / Add Photos" (sign-in gated). Quality at scale + credit. VERIFIED.
Responsive: horizontal scroll avatars (INFERRED). A11y: link names per user. L
(auth + moderation queue). Adapt: credit nominators on city/people pages via the
existing nominations API; edits later.

7) User gallery — same URL — full-bleed images + 80 px thumbs + per-photo user
credit links (~40 photos). Authentic visuals + attribution. VERIFIED. Responsive:
swipe carousel (INFERRED). A11y: lightbox focus trap, alt per photo. M. Adapt:
fan-cards upload API already exists; add a credited gallery block to the city page.

8) Geo block — same URL — `<address>`, "42.52,-70.88", Visit Website, Google-Maps
directions, map maximize/minimize. Wayfinding. VERIFIED. Responsive: map collapses
below text (INFERRED). A11y: coordinates as text, not map-only. M. Adapt:
`city.coordinates` exists — render coords + directions link; map embed later.

9) Double recommendation — same URL — Nearby Places (geographic) + Related Places
(thematic 8-card rail) + "Explore the Destination Guide" link. Keep exploring.
VERIFIED. Responsive: horizontal scroll rails (INFERRED). A11y: labelled regions.
M. Adapt: Nearby cities (haversine over coordinates) + Related stories
(shared lesson/theme) on the city page.

10) City guide shell — /things-to-do/austin-texas — "51 Cool Things To Do", place
cards with image + blurb + 3 buttons, "See All 51". Scannable city overview.
VERIFIED. Responsive: 468×312 cards to 1-col (INFERRED). A11y: heading per card.
M. Adapt: THE40 city page already parallels this; add counts + See-all links.

11) Category chips — same URL — "What Do You Want To Do in Austin": Art (7),
Music (8)… linked filters. Interest-based slicing. VERIFIED labels + counts.
Responsive: wrap/scroll chips (INFERRED). A11y: aria-current on active. S. Adapt:
chips filtering people/stories by role/theme via query param; no schema change.

12) Editorial interleave — same URL — city page embeds staff articles +
"Community Contributor" posts with bylines/dates. Place↔story linkage. VERIFIED.
Responsive: article rows stack (INFERRED). A11y: byline semantics. S (THE40
already links stories). Adapt: keep stories + people blocks; add author/date
bylines from journal posts.

13) Map/List search — /search — Map/List toggle, "Search this map", "More results"
infinite list, location cards. Geographic vs textual exploration. VERIFIED toggle +
cards. Responsive: list-first on mobile (INFERRED). A11y: the toggle IS the map
fallback. L. Adapt: THE40 `/search` + cities index — list now, map later reusing
geopoints.

14) Places feed — /places — Most Popular / Most Recent tabs, cards with coords +
"Added by" credit. Fresh vs proven discovery. VERIFIED. Responsive: feed
single-col (INFERRED). A11y: tablist semantics. M. Adapt: cities/stories index
gets status/recency sort tabs; credit sample authors.

15) Curated lists — /lists — mosaic cover, themed intro, visit-checklist framing,
share row. Guided itineraries. VERIFIED. Responsive: mosaic to 1-col (INFERRED).
A11y: progress as text. M. Adapt: new Sanity `trail` doc (ordered city refs)
rendered as checklist; passport stamps track progress.

16) Passport gamification — /countries + home banners — "How Many
Countries/States", stamps in app, sign-in CTA. Collection motivation. VERIFIED
copy + CTAs; app-only mechanics INFERRED. Responsive: banner stacks (INFERRED).
A11y: counts as live text. L for full loop; S for counters. Adapt: THE40 passport
already exists — add "X of 40 stamped" progress banners site-wide.

17) Geo breadcrumbs — place profile JSON-LD BreadcrumbList
Home › US › Massachusetts › Salem › Place. Orientation + SEO. VERIFIED.
Responsive: truncate middle (INFERRED). A11y: nav aria-label. S. Adapt: THE40 city
page already has Home/Cities/City breadcrumb; extend to Country level + JSON-LD.

Unresolved: Random/Near-me runtime behavior (INFERRED); card triple-icon labels
(unlabeled Button in fetch); mobile breakpoints; /add submission form fields.

---

## 2. NOWNESS (cinematic stories) — 12 features

1) Homepage hero discovery — https://www.nowness.com/ — full-bleed still with
headline + 2-line standfirst + Watch button to /films/slug. One cinematic entry
point. VERIFIED hero text + Watch; auto-rotate/hover play INFERRED. Responsive:
text stacks below still (INFERRED). A11y: link name = film title; still needs
alt; contrast over image. S — reuse story hero in `app/stories/[slug]/page.tsx`.
Adapt: homepage featured-story hero using `story.featured` + cover + standfirst.

2) Latest films rail — same URL — cards with thumb, duration badge (14:44), date,
"Series: Title", "…" menu. Scannable freshness. VERIFIED. Responsive: horizontal
scroll (INFERRED). A11y: duration in accessible name; "…" is a button with menu.
S — map `getStories` sorted by `publishedAt`. Adapt: stories index rail with
`episode.duration` + reading-minutes badges.

3) Queue + playlist on every card — same URL — "…" opens Add to queue / Add to
playlist / Play now; popover has Create New Playlist + Add; header shows "Your
queue is empty" state. Save-now-watch-later. VERIFIED menu items + empty state.
INFERRED: localStorage for guests, account sync. A11y: focus trap, Esc closes,
live region announces saves. M. Adapt: THE40 passport/watchlist — queue stories;
`StampButton` + localStorage pattern already in `docs/social-system.md`.

4) Film presentation — https://www.nowness.com/films/ghosts-dagger-berlin-felix-aaron/
— 16:9 player, title H1, director logline, long editorial with pull quote.
Film-first, context second. VERIFIED. Responsive: stack (INFERRED). A11y: heading
order, pull-quote semantics. S — THE40 already matches (hero + episode +
longform); only the director-style byline (via person ref) is new. Adapt: add
byline to story page. (Complexity assigned at synthesis; the one gap flagged by
the critic child.)

5) Player experience — same film URL — Add to queue/playlist, Credits, Play now
actions. VERIFIED labels. INFERRED: Brightcove player (CDN host); subtitle toggle
per About page. A11y: captions, keyboard-operable controls, visible focus. M —
THE40 has native video teaser; add caption tracks + chapters as clickable
timestamps (`story.episode.chapters` currently a static list).

6) Film credits — same URL — label:value list (Production / Studio / Director /
EP / DOP) under the player. Attribution/trust. VERIFIED. Responsive: definition
list stacks (INFERRED). A11y: dl semantics. S — add `credits[] {role, name}` to
`studio/schemaTypes/story.ts` (no credits field today); render under player.

7) Rating — same URL — "4.8 out of 5, from 5 ratings". VERIFIED text; click-to-rate
widget INFERRED. A11y: radiogroup with labels. M (spam/storage). Adapt: DEFER —
use passport stamps + questions engagement instead.

8) Topic-scoped prev/next + related — same + /topics/documentary/ — arrows link
with `#topic-fashion`; 3-thumb strip, current centered + Load more. Stay in
interest context. VERIFIED URLs carry topic hash. Responsive: strip scrolls
(INFERRED). A11y: labelled nav. S — query same lesson/city/series, anchor #topic.
Adapt: replace the single next-story link in the story page explore section with
a scoped rail.

9) Series landing — https://www.nowness.com/series/ — Latest-episodes large cards
+ Ongoing Series cards with one-line premise. Episodic follow. VERIFIED.
Responsive: cards stack (INFERRED). A11y: heading per card. M —
`studio/schemaTypes/series.ts` is minimal (title/tagline/desc/cover only); add
episodes query page; `story.series` ref already exists.

10) Topics system — https://www.nowness.com/topics/ + /topics/documentary/ —
image-card grid + search + count header ("513 stories"). Mood/genre entry.
VERIFIED. Responsive: grid collapse (INFERRED). A11y: search label, count as
text. M — new topic taxonomy + story join; reuse series/category pattern. Adapt:
THE40 topics = lessons, crafts, cities, questions.

11) Picks curation — https://www.nowness.com/picks/ — cross-web best-of with
premise lines. VERIFIED. Responsive: list stacks (INFERRED). A11y: list
semantics. S — `featured` flag query. Adapt: editors-picks rail on homepage via
`story.featured`.

12) Multilingual/regional — https://www.nowness.com/about/ + header Sites —
.COM/.ASIA/.JP switcher; subs in 10 langs (EN/ZH/FR/DE/IT/JA/KO/PT/ES/RU) via
player toggle. Global audience. VERIFIED About text + switcher links; .asia body
JS-only so content UNVERIFIED. A11y: subtitle toggle labelled, lang attributes.
L for regional editions; S for caption tracks. Adapt: start with VTT subtitles +
hookMinute teaser captions; regional editions later.

Unresolved: exact player chrome (truncated fetch); mobile breakpoints/hover
(INFERRED); .asia/.jp localized content (JS shell).

---

## 3. Letterboxd (collection + diary) — 10 features

F1 Watched vs Logged — support/15178778774543 (VERIFIED). Eye icon marks
seen-undated (Films tally); +Log opens form (film, date, rating, review, tags,
like) creating a dated Diary row + marks watched. Backfill without inventing
dates. Responsive INFERRED: same actions in poster menu on touch. A11y: icon-only
eye/clock need labels; keyboard shortcuts exist (N log, W watch, L like, 0-9
rate — VERIFIED chrome-store snippet). S — THE40 already splits undated
`stampCity` (`lib/passport.ts:76`) from dated `buildRecap` stamps
(`lib/recap.ts:62`); add an optional dated diary note alongside the stamp.

F2 Watchlist — embed/welcome (VERIFIED). Clock icon saves to Watchlist; later
log/watch auto-moves to Films (+Diary if dated). Want-to-see queue without
manual cleanup. Responsive INFERRED: list stacks. A11y: text alternative to
clock. S — new localStorage want-list keyed by citySlug mirroring
`lib/passport.ts` store discipline; `nextCity` (`lib/visits.ts:157`) already
ranks the horizon.

F3 Poster grid + Hide watched — embed/welcome (VERIFIED). Poster grid with
hover/menu actions (eye/like/rate/clock); browse toggle hides watched. Discovery
amid seen items. Responsive INFERRED: grid reflows. A11y: hover-only menus need
a focus path. M — `PassportBook` grid (40 slots, .tsx:186) exists; add filter
toggle + per-slot menu reusing `claimable()`.

F4 Diary — aioff guide + support (VERIFIED core, layout INFERRED). Reverse-chron
rows by watched date; each row rating/review/tags; rewatch = new row; editing
one never rewrites others. Same story, different impressions over time. M —
extend `VisitLog` (`lib/visits.ts:16`) with dated story entries; render under
`PassportBook` stats.

F5 Rating vs Like + Tags — support/15178763117967 (VERIFIED). 0.5–5 stars
independent of log; heart-like separate; free tags. Lightweight affect vs
critical score vs context. A11y: labelled stars, like toggle announced. S — add
optional rating/like/tags to the stamp record; keep `stampCity` idempotent.

F6 Lists — embed/welcome (VERIFIED). Lists tab creates a ranked collection; add
via Edit screen or poster menu; first publish notifies followers; list shows %
watched. Themed journeys + social curation. L with social / S as local bundle —
local curated city bundles reuse `cellsFor` counts.

F7 Profile tabs + favorites — app-store + about/faq (VERIFIED). Tabs
Films/Diary/Watchlist/Lists/Reviews/Tags/Stats; bio + favorite-films showcase.
Identity through taste. M — `PassportBook` stats header (:166) is a proto-profile;
add a favorites row from stamped cities.

F8 Stats + Year in Review — support diary article (VERIFIED rule: Year page needs
≥10 diary entries/year; January email recap for opted-in members). Retrospective
delight, retention hook. M — `buildRecap` (`lib/recap.ts:54`) already computes
count/rank/minutes/spanDays/answers; add year filter + threshold gate.

F9 Activity + returning home — letterboxd.com/welcome snippet (VERIFIED).
Signed-in home shows popular films/reviews/lists; follow-graph activity stream +
Incoming tab. Reason to return daily. L with accounts, S now: visits-powered
Continue row via `resumeCandidate`/`nextCity` (`lib/visits.ts:135`).

F10 Privacy + spoilers + import — embed/welcome dialog + welcome import
(VERIFIED). Per-entry public/close-friends/private/draft; spoiler reviews hidden
until watched; CSV/IMDb import. Trust + onboarding. M — private-by-default
localStorage already; add spoiler-gate on story links + JSON export/import
mirroring `loadPassport`/`savePassport`.

Unresolved: poster hover color meanings; exact signed-in homepage layout;
responsive breakpoints; Year-in-Review page visuals.

---

## 4. Are.na (collections + connection) — 18 features

1) Channels as named collections — https://help.are.na/docs/getting-started/channels
— header with title, author, Info/desc, Started date, Collaborators row,
This-channel-appears-in chips; body is a grid of block tiles + nested channel
tiles; +New Channel opens a title + visibility dialog. Folders force
single-hierarchy filing. VERIFIED: channels hold blocks AND other channels.
Responsive INFERRED: grid wraps. A11y: tiles need labelled buttons; drag-reorder
needs a keyboard alternative. M (nested collections + counts). Adapt: THE40
city/story collections as channels; `your-40/page.tsx` FanGallery becomes a
per-prompt open channel.

2) Blocks (multi-type units) — https://help.are.na/docs/getting-started/blocks —
uniform tile per block regardless of type (image thumb, link thumb + title, text
excerpt); click opens detail with extracted metadata + all connected channels.
Heterogeneous research loses source context. VERIFIED types file/URL/text;
metadata extraction (source, OCR text, dims, screenshot). Responsive/a11y
INFERRED: tiles reflow; detail dialog needs focus trap. M (metadata extractors).
Adapt: extend `lib/search.ts` SearchEntry kinds with fan-card/quote blocks
carrying source story links.

3) Connect action (replaces like) — https://help.are.na/docs/getting-started/connections
— hover any block reveals Connect; click opens a channel picker (own channels,
search-as-you-type); confirm adds a reference, not a copy. Likes are dead-end
vanity; users want to reuse. VERIFIED: no like/favorite; picker popover INFERRED.
A11y: real button, announced. S (reference rows + picker UI reusing the palette).
Adapt: add Connect to lessons/quotes in CommandPalette results and story pages;
fan cards connectable to the personal passport.

4) Channel-to-channel connect + reverse index — same docs URL — Connect icon on
channel thumbnails / appears-in section; connections tab lists every parent
channel with author, block count, recency. Discovering adjacent collections.
VERIFIED via docs + snippets (appears-in lists). Responsive INFERRED: list
stacks. S (join table + list UI). Adapt: on each story/city page show "Appears
in": fan walls, playlists, lessons referencing it (new index in `lib/search.ts`).

5) Hover mini-preview traversal — same docs URL — hovering a connection chip shows
a floating card (title, cover tiles, counts); click navigates. Blind
link-following breaks flow. VERIFIED (docs state hover mini-preview). CSS/JS
tooltip INFERRED. A11y: must also work on focus/tap. S. Adapt: previews on
palette results and related-story links.

6) Open/Closed/Private tiers — https://help.are.na/docs/getting-started/channels —
radio at creation, changeable in settings; open channels editable by any logged-in
visitor. One account-level privacy cannot fit mixed collaborations. VERIFIED
exact tier semantics. S (status enum + permission checks). Adapt: apply to walls
in `lib/wall.ts` — open community wall vs closed curated wall vs private draft
wall per prompt.

7) Collaborators — same URL — Add collaborator (name/email search); followers join
instantly, others get a confirmable invite; optional invite URL for bulk joins.
Coordinating contributors. VERIFIED roles (add/remove content, no settings) and
instant-vs-invite rule. M (invites, permissions). Adapt: future fan-wall
co-curation; short-term: invite-URL pattern for sharing Your-40 cards into group
galleries.

8) Groups — https://help.are.na/docs/getting-started/groups — top-right menu ›
Your Groups › Create; header with members + Add Member; author dropdown assigns
channel ownership to a group. Same crew across many channels. VERIFIED shared
identity, derived visibility, author reassignment. L (org model). Adapt: later
phase — classroom/studio groups owning a Your-40 channel; note only.

9) Chronological follow feed — https://www.are.na/ + vectree write-up — new
blocks/channels/connections from follows in time order; no ranking controls.
Algorithmic feeds erode trust. VERIFIED via third-party descriptions (feed needs
login); reverse-chron list INFERRED. S. Adapt: FanGallery + wall merge in
`lib/wall.ts` is already newest-first; keep chronological and say so in UI copy.

10) Explore = recent/random, no algo — https://www.are.na/explore + creativity.sh
write-up — grid of recently active public channels/blocks; reshuffles (random
sample); View/Sort controls visible logged-out. VERIFIED page shell + View/Sort
labels fetched; random/chronological nature from independent write-ups; exact
sort options INFERRED. S. Adapt: THE40 "Surprise me" action + shuffle-sorted
explore rail; label non-algorithmic explicitly.

11) Scoped + full-text search — https://www.are.na/about + premium-features docs —
global search bar; scope switcher (my channels / network / all); Premium adds
full-text-inside-links + advanced filters; homepage shows `what:text` /
`what:image` query syntax. VERIFIED 3 scopes, full-text, what: syntax; type
chips INFERRED. M (index body text, scope filter). Adapt: extend
CommandPalette/`lib/search.ts` with scope tabs (Stories / Community / All) and
lesson-body full text (`keywords` already indexes body).

12) Channel stats header — snippets from an are.na connections page —
Started/Modified/Length/Followers row under the description. Judging collection
vitality. VERIFIED via snippets. NOTE: channels show follower counts (no likes
on blocks, but follow counts exist). S. Adapt: story stats (lessons count, fan
cards count, updated) on story/city headers.

13) Manual order + pinned blocks — channels + premium-features docs — drag from
tile top-left corner; pinned blocks stick to top under any sort. Auto-sorts bury
keystones. VERIFIED. A11y: move up/down menu for keyboard. S. Adapt: pin
editorial pick at top of FanGallery; manual order for curated walls.

14) Grid/Table view toggle — premium-features docs — Grid default; Table shows
title/source/added-date columns, sortable. Moodboard vs database needs. VERIFIED.
M. Adapt: table view for lessons index (title/story/added) reusing SearchEntry
fields.

15) Random title generator — channels docs — shuffle icon in the new-channel
dialog fills a playful placeholder title. Naming blank-page block. VERIFIED. S
(word-list). Adapt: shuffle placeholder prompts in `Your40Generator`; Surprise-me
precedent exists.

16) Export channel — https://www.are.na/about — download/export control per
channel (formats PDF/ZIP/HTML per third-party write-up; VERIFIED only that
export exists on all plans). M. Adapt: export passport/wall as a shareable
file; aligns with the recap feature.

17) Save-from-anywhere input — channels + extension docs — paste URL, drag-drop
desktop files, browser-extension one-click save. Capture friction. VERIFIED docs
mention extension + API; exact dropzone INFERRED. M (extension) / S (paste-URL).
Adapt: accept pasted links/images in the Your-40 generator; extension out of scope.

18) Reader mode — premium-features docs — link block opens extracted clean
article text on Are.na. Reading without tab-hopping. VERIFIED. M (readability
extract). Adapt: story standfirst expansion in palette preview; full reader out
of scope.

Responsive (all INFERRED; pages are JS shells logged-out): grids collapse to
2-col then 1-col; header meta wraps; hover previews become tap-to-open sheets;
drag-reorder falls back to menus. A11y: tiles as listitems with labelled
actions; Connect/pin/menu keyboard reachable; chronological feeds announce
politely; no auto-playing motion.

Unresolved: Explore/View/Sort exact options; feed UI details (login-walled);
responsive breakpoints/a11y implementation; export formats.

---

## 5. The Pudding (scrolly data essays) — 8 patterns

1) PLAY-BEFORE-DATA GAME — https://pudding.cool/2026/06/mow — V. Full interactive
lawn-mowing grid before any explanation; reader drags a path, then sees the
optimal path + own efficiency. Abstract stats don't stick; an embodied attempt
creates curiosity. Responsive I: grid shrinks to thumb size. A11y: keyboard
path-entry unclear (gap); Replay buttons give playback control (V). M — game
grid + path scoring + optimal solver. Adapt: /participate "mow your 40" — plot
a 40-dot route before seeing atlas data; feeds Your40Wall.

2) AGGREGATE READER OVERLAY — mow (30,954 paths) + gyllenhaal piece (600k
attempts) — V. All reader attempts overlaid translucently; stat callouts
("52% within 5 moves", "16% perfect"). "Am I normal?" answered socially.
Responsive I: density heatmap on small screens. A11y: text-stat alternative in
prose (V). M — store submissions, aggregate render. Adapt: RecapExperience +
Your40Wall already collect stamps/answers — render an aggregate stamp map on
`GlobeSection`.

3) DIRECTOR'S-CUT GUIDED REPLAY — mow "Bones" walkthrough — V. Scroll steps replay
one average session with timestamped pauses (2.9 s survey, 0.7 s fork) +
commentary + per-scene Replay. Raw data lacks narrative; one trace humanizes it.
Responsive I: muted auto-play, tap-to-advance. A11y: per-scene Replay + prose
recap (V). M — event log + stepped playback. Adapt: recap page retells ONE
visitor's season as scroll steps (stamps as scenes) — direct upgrade of the
current static `RecapExperience` list.

4) GUESS-THEN-REVEAL + QUIZ PAIRS — kevin-bacon piece ("guess #1?", "Pair 1 of
5") — V. Prediction prompt with Skip, then reveal (Samuel L. Jackson 2.09); 5
forced-choice pairs teach the model. Prediction creates stakes + memory.
Responsive I: pairs stack, big tap targets. A11y: Skip links preserve autonomy
(V); quiz must be keyboard-operable. S — state machine + reveal. Adapt: story
pages ask "which city taught X?" before revealing a lesson; zero backend needed.

5) TIME-MACHINE SLIDER — kevin-bacon remoteness-by-year slider to 1980 — V. Drag
the slider; network center + ranks recompute per year; "Go back in time" CTA.
Static "current state" hides how we got here. Responsive I: full-width slider
with snap stops. A11y: aria-valuetext per year; prev/next buttons. M —
precomputed yearly snapshots + interpolation. Adapt: `GlobeSection` year/city
scrubber — atlas fills 01→40 as you drag; pairs with existing `ChapterRail`.

6) AUDIO-GATED MULTIMEDIA ENTRY — cdmx piece: headphones + language gate + Start
button — V. Explicit opt-in (headphones, EN/ES) before the audio story; dual
path read-vs-explore. Autoplay hostility + language exclusion. Responsive I:
gate is naturally mobile-friendly. A11y: full text parity below the gate (V).
M — WebAudio sync + transcript. Adapt: FeaturedStory "cinematic mode" gate
(headphones + captions toggle) before the 40-min encounter; reuse
`LetterboxToggle`.

7) EXPLORE-MODE ENDING — mow playground tabs; cdmx pan/zoom sound map — V. After
the narrative, a free playground (pick lawn, toggle Pauses/Endings; click a
merchant to isolate sound, pan/pinch). Linear stories end curiosity; sandboxes
extend dwell + return visits. Responsive I: touch pan/pinch native (V text).
A11y: every explorable item needs a list alternative (repo globe ledger already
does this). L — full interactive app surface. Adapt: `IndexOf40` becomes a
post-recap playground: filter stamps by city/lesson/mood.

8) ALWAYS-A-SKIP-LINK + CONTENT FILTERS — all pages: "Skip to main content",
"Skip To Results", "Skip to explore" — V. Every gated/interactive section offers
a skip; homepage filters by Our Faves / Popular / Your Input / Video / Audio.
Forced interaction excludes; filters match intent. Responsive: filters wrap to
chips (I). A11y: exemplary — adopt everywhere. S. Adapt: add Skip links to
`Preloader`/`ManifestoScrub`; add intent filters to the /stories index.

Repo grounding: `app/page.tsx` chapter scaffolding + `ChapterRail` scroll-spy +
`ManifestoScrub` framer-motion scrub + `prefers-reduced-motion` kill-switch mean
patterns 3/4/5/8 are S/M lifts. `RecapExperience.tsx` (static stats + timeline +
canvas card) is the prime scroll-narrative candidate.

Unresolved: exact mobile breakpoints/animation downgrades; screen-reader
treatment of canvas/SVG; whether Pudding honors prefers-reduced-motion.

---

## 6. StoryCorps (participation + archive) — 13 features

F1 5-step funnel — https://storycorps.org/fivestepsoftgtl/ — numbered H2 sections
1–5, each 2–4 sentences + 1–2 CTA buttons (Download App / Sign up / Great
Questions). Linear scroll, no gating; CTAs branch by co-located vs remote.
Starting overwhelm. VERIFIED steps text + CTAs; no progress persistence INFERRED.
Responsive INFERRED: single column. A11y: real headings, descriptive link text,
focus-visible CTAs. S (static content + links). Adapt: mirror as THE40 Voices 5
steps reusing `app/api/nominations/route.ts` kinds; add `kind=voice`, keep
rate-limit + validation pattern.

F2 Connect remote — https://storycorps.org/participate/storycorps-connect/ — both
log into the archive, organizer opens a recording page, sends an interview link
to the partner, records in browser, Stop › Save. Distance recording. VERIFIED
flow text + 40-min/6-8Q guidance; WebRTC link-token room INFERRED. Responsive
INFERRED: video tiles stack, controls bottom-fixed. A11y: captions, keyboard
Stop/Save, device-chooser labels. L (realtime AV + upload). Adapt: phase 1 async
upload via nominations + Convex file; defer the live room; reuse newsletter
`consentAt` for the recording-consent timestamp.

F3 App in-person — DIY StoryCorps App lesson — download app, create one account
(shared App/Archive/Connect), tap + › Record, guided prompts,
save › photo/title/keywords. High-quality room recording. VERIFIED checklist +
single-account + wifi-upload note; native recorder UI INFERRED. Web equivalent
must be mobile-first. A11y: large Record target, meter text alternative. M (PWA
recorder + upload). Adapt: browser MediaRecorder on the Voices submit; store via
the `fanCards.storageId` pattern in `convex/schema.ts`.

F4 Great Questions — https://storycorps.org/participate/great-questions/ — hero +
anchor category list (~18: Anyone / Friends / Grandparents / Military /
Justice…), each with open-ended prompts + illustrative quote cards. Jump links,
scroll-all, pick-or-write-own. Blank-page/interview anxiety. VERIFIED categories
+ sample Qs; no login needed INFERRED. Responsive INFERRED: anchors become
select/chips. A11y: list semantics, plain language, ES parity. S (curated
content + anchors). Adapt: THE40 prompt picker feeding the nominations `story`
placeholder + stored `promptIds`; S effort, high lift.

F5 Metadata-at-save — F1 URL + DIY lesson — after Stop, a form: photo (selfie
ok), descriptive title, summary, keywords/hashtags. Unfindable archive. VERIFIED
field list + keyword=findability rationale; required-photo fallback INFERRED.
Responsive INFERRED: stacked form, large file input. A11y: label every field,
alt-text for photo, keyword hints. S/M (4 fields + validation). Adapt: extend
the nominations schema with title/summary/keywords/photoStorageId; extend
`route.ts` `text()` validators; index keywords for discovery.

F6 3-tier privacy — support help-center privacy-settings article — radio
Public/Community/Private; editable later from profile; locked-private shows a
lock icon + secret link. Sharing control. VERIFIED tier definitions + update
path; radio UI INFERRED. Responsive INFERRED: full-width radios. A11y:
fieldset/legend, plain consequences text. M (visibility enforcement everywhere).
Adapt: add a `visibility` field to wallAnswers/fanCards/nominations; reuse
`by_status_time` indexes + the live|hidden pattern for locked-private
moderation.

F7 Release vs visibility — same support article — Signature paper release grants
reuse rights; the archive toggle only controls archive visibility. Consent
confusion. VERIFIED distinction note; separate signature step INFERRED. A11y:
plain-language consent, separate checkboxes. M (legal copy + dual flags).
Adapt: add `releaseAccepted` + `releaseAt` vs `visibility` in schema; mirror
newsletter `consentAt`; show both states in moderation UI; never conflate in
copy.

F8 Dual-claim + deletion — One Small Step agreements page — each partner claims
the recording; default Public but either Private wins; either can request
removal, courtesy copy retained. Paired-story power imbalance. VERIFIED
agreement clauses 6–7 + Right-to-Stop + monitoring note. A11y: readable
agreements, stop control always visible. M (two-claimant state machine). Adapt:
for paired Voices add `claimantEmails[]` + visibility votes; most-restrictive
wins; reuse nominations status `archived` for takedown.

F9 Faceted discovery — https://storycorps.org/stories/ — top tabs
All/Animation/Podcast; side filters LOCATION (~70 values) + COLLECTION (~10) +
YEAR (1989–2026); card grid; multi-facet filter, paginated (`?view=list`,
`/page/12/`). Browsing 10k+ voices. VERIFIED facets + tabs + pagination; AND
filters + keyword search on the archive subdomain INFERRED. Responsive INFERRED:
facets collapse to a drawer. A11y: aria-pressed tabs, labelled facets, results
count live region. M (facets + pagination). Adapt: Voices archive on city
(`by_city` pattern) + collection + year facets over accepted nominations; reuse
`premiereWatchers by_city_email` indexing approach.

F10 Story detail — podcast "The Most Precious Gift" page — player bar
(play/time/share/replay), Subscribe/Support, summary, full transcript with
speaker labels, share Tweet/FB/link/embed. Listen vs read vs share. VERIFIED
player + transcript + share/embed + duration labels (2:40–24:05); HTML5 audio
INFERRED. Responsive INFERRED: sticky mini-player. A11y: transcript = key win;
captions, keyboard player, 200% text. M (player + transcript + oEmbed). Adapt:
Voices detail route with audio + transcript + share; require a transcript before
Public visibility.

F11 Preservation promise — https://storycorps.org/discover/archive/ — full
collection housed at the LOC American Folklife Center + 7 local partners
(Nashville, Atlanta, Milwaukee…); CTA Visit Archive + research-request form.
Trust that stories survive. VERIFIED LOC + partners + research-request path;
offline listening room INFERRED. Responsive INFERRED: partner list stacks. A11y:
clear institutional proof, contact alternatives. S copy / M partnerships.
Adapt: state THE40 retention + partner library explicitly on the submit page;
add an export/retention note to contact-route success copy.

F12 Voicemail fallback — same podcast page — CTA call 702-706-TALK or email
podcast@storycorps.org with a weekly prompt. App/web too much friction. VERIFIED
number + email + prompt; triage into editorial INFERRED. A11y: phone alternative
to typing; TTY/email parity. S/M (number + transcription queue). Adapt: phone /
voice-memo option routed into contactMessages `kind=contact` with subject
voice-submission; transcribe before moderation.

F13 Prep scaffolding — Connect page + DIY — cards for Getting Started / Great
Questions / Conversation Tips / Recording Recommendations PDFs + toolkits for
teachers/older adults + Help Center. First-timer quality. VERIFIED PDF/Help-Center
links + bilingual variants; illustrated guides INFERRED. Age gating VERIFIED
(under-13 barred, under-18 needs parental consent). Responsive INFERRED: cards
4-up to 1-up. A11y: PDFs need HTML equivalents, ES parity. S. Adapt: ship a
1-page Voices Prep + tips alongside the nominations form; link from the contact
`partnership` path for schools.

Unresolved: archive.storycorps.org direct fetch 403 (player/search DOM
unverified); DIY Connect lesson fetch timeout; responsive breakpoints + consent
checkbox UI; audio upload/storage stack (inferred only).

