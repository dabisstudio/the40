# THE 40 — Social art system

Coded generator + Figma rebuild spec. The generator is the source of truth for
the four launch templates (T-01/T-02/T-03/Thumb-A); this doc mirrors its tokens
so a designer can rebuild every template 1:1 in Figma.

## Operator guide

```bash
npm run social:build                                            # everything
npm run social:build -- --stories=from-dakar-to-the-world       # one story
npm run social:build -- --guests=yasmine-el-fassi               # one guest
npm run social:build -- --cities=london --templates=t06         # one city
npm run social:build -- --cities=london --templates=t07 --date=2026-12-01
npm run social:build -- --crops=og,portrait                     # crop subset
npm run social:build -- --templates=t01,thumba                  # template subset
```

- Output: `public/social/{crop}/{template}-{slug}.png` + same-name `.svg` +
  `manifest.json` (renders, font hash, per-file image hashes). Commit both —
  story/person pages reference the PNGs in `openGraph`/`twitter` metadata,
  designers and guests use the SVGs.
- SVGs are self-contained editable masters (photos embedded, no font
  dependency): resize, recolor, rearrange, and swap imagery freely in
  Figma/Illustrator. Copy is vector-outlined, not live text — for wording
  changes, edit the data/adapter and re-run the export instead.
- Re-run before every build/deploy whenever stories, people, cities, or art
  change. Unchanged stories render byte-identical PNGs (no git bloat).
- Image cache: `.social-cache/` (gitignored). Downloads go through `curl`
  because plain Node fetch has no proxy configured in this repo's sandbox.
- Sanity fields per story: `socialHook` (≤7 words, falls back to title /
  standfirst) and `hookMinute` (e.g. `22:30`, falls back to a mid-film
  chapter). Person portraits should set the Sanity hotspot — it drives the
  thumbnail focal point.
- Guest numbering follows the city (one guest per city): `GUEST 03/40`.
  Guests without a filmed story yet render city-status receipts
  (`COMING SOON`) instead of minute marks — never fabricated times.
- T-07 countdowns render on demand with `--date=YYYY-MM-DD` (whole days,
  UTC); without a date the template warns and skips. Past dates render
  `OUT NOW`.
- T-09 carousels render per story as numbered portrait slides
  (`t09-{slug}-01…NN`): opener + up to 4 lesson bodies + CTA.
- T-10 waveforms are seeded by story slug — stable bytes across runs.

## Motion teasers (15s vertical proof)

`npm run social:teaser -- --story={slug}` renders 1080×1920 @ 24fps via
Satori frames + ffmpeg (`public/social/teaser/t15-{slug}.mp4` + manifest).
Timeline: opener (letterbox + REC + number) 0–2.5s → hook (Ken Burns +
staggered words) 2.5–6s → wave (seeded animated waveform + sweeping
playhead) 6–10s → question (portrait + answer) 10–12.5s → end card
12.5–15s, with 0.5s crossfades. `--frames=a-b` renders a subrange without
encoding (iteration); `--fps` overrides the frame rate.

Deterministic except for ffmpeg build metadata. Follow-ups: audio bed
(AAC mix-in), 16:9 landscape cut, per-scene `--seconds` tuning, and a
Remotion port if spring-physics motion is ever needed.

## Fan cards (/your-40)

Visitors mint their own G-1 portrait card in the browser: name, city,
140-character answer, optional uploaded portrait. Rendering is Canvas 2D
(`lib/social/canvas/g1canvas.ts`) driven by the shared `g1layout` spec,
so fan cards match the Satori G-1 geometry exactly — same sizes,
tracking, leading, clamps, scrims. All tracking is manual per-character
advances (no `ctx.letterSpacing` dependency); fonts load from
`/fonts/*.ttf` via FontFace. Nothing leaves the device: export is
`canvas.toBlob` download, share uses the Web Share sheet with clipboard
fallback, and “pin to wall” writes the homepage wall's localStorage key.

Verification: `npm run social:proof` executes the renderer against a
recording mock context (16 checks: spec constants, cover math, REC
placement, wrap/clamp/ellipsis, hard-break tokens, fallback panel,
footer geometry, coordinate sanity). Satori-side refactors are
byte-checked (G-1 MD5 unchanged after the spec extraction).

## Passport share card

`/passport` renders a 1080×1350 progress card client-side
(`lib/social/canvas/passportcard.ts`, same text engine + G-1 fonts):
NN/40 count, rank, 40-cell stamp grid (stamped/open/sealed), footer
with `THE40.CC/PASSPORT` CTA. Download + Web Share flows mirror the
fan cards. Stamp state lives in localStorage (`the40-passport`,
versioned, corrupt-tolerant); saves report failure instead of
silently dropping, and the UI shows a visible warning.

Visual pixel-compare (needs a headed browser — sandbox headless is
neutered here): open
`/your-40?sample=yasmine&kicker=GUEST%2001%2F40%20%E2%80%94%20MARRAKECH&receipt=MIN%2022%3A30%20%C2%B7%20YASMINE%20F.%20%C2%B7%20STORY%20002`,
screenshot the canvas, and diff against
`public/social/portrait/g1-yasmine-el-fassi.png`. Same input, same
geometry, same fonts — expect shaping-level differences only.

## Season recap (/recap)

“Wrapped for the journey”: `buildRecap` (`lib/recap.ts`, pure) turns the
passport + wall answers into counts, minutes, day-span, rank, and the
latest answer. The page tells it back as a story (totals → figures →
stamp timeline → answer spotlight) with an onboarding empty state, and
mints a share card (`lib/social/canvas/recapcard.ts`, same text engine
and fonts). Proof harness covers stats math and the canvas smoke path.

## Launch sequencer

`npm run social:launch -- --story={slug} --date=YYYY-MM-DD [--days=7,3]`
plans a launch week around the premiere date: dated T-07 countdowns are
rendered fresh (explicit day overrides, so assets stay correct whatever
day you render them); everything else references the already-built cards,
carousel slides, and teaser. Output per story in
`public/social/launch/{slug}/`: `plan.json` (days, posts, files),
`captions.md` (ready-to-post copy with hooks, links, hashtags), and the
dated countdown renders. Missing referenced art warns with the exact
regen command. Story pages automatically play the teaser in the episode
player when `public/social/teaser/manifest.json` lists the story.

## OG image systems (1200×630, universal)

Three verticals, one shared token set. Every card is 1200×630 (1.91:1) —
safe on Facebook, LinkedIn, X, WhatsApp, iMessage, Telegram, Discord, Slack.
Render: `npm run social:build -- --templates=ogs,ogp,ogc,oge --crops=og`.

- **System 1 — Story Cinematic (`ogs`, per story).** Full-bleed film still
  under top + bottom scrims; kicker + bug top, giant serif title (2-line
  clamp), standfirst, receipt (`001/040 · DAKAR · 40 MIN`). Kicker runs in
  paper (not muted) so it survives bright stills. Default OG for
  `/stories/[slug]` via `storyOgImage()`.
- **System 2 — Portrait (`ogp` per person, `ogc` per city; one layout).**
  Face/place left 44% full-height with a scrim fade; name block right:
  kicker (`GUEST 03/40`, `CITY 03 — SENEGAL`), serif name, italic role /
  country, quoted answer or tagline, receipt footer. Defaults for
  `/people/[slug]` (`personOgImage()`) and `/cities/[slug]`
  (`cityOgImage()`).
- **System 3 — Editorial (`oge`, per catalog page).** Typographic, no photos:
  kicker + bug, giant serif title, standfirst, receipt, faint oversized
  `40` anchoring the right edge. Covers home + 11 index/utility pages
  (`PAGE_CARDS` in `lib/social/pages.ts`); wired via `pageShareMeta(key)`
  and the layout default (`oge-home`).

## Tokens (Figma styles mirror these names)

Colors: `Ink #101111` · `Paper #f2f0e9` · `Signal #e4572e` (one accent per
asset) · `Muted-on-ink #a5a397` · `Muted-on-paper #55564f` ·
`Line-on-ink rgba(242,240,233,.22)` · `Line-on-paper rgba(16,17,17,.18)` ·
`Soft-on-ink #d8d5cc` (standfirsts) · scrims `rgba(16,17,17,·)` /
`rgba(242,240,233,·)`.

Crops (W×H, safe inset): `og 1200×630 / 48` · `portrait 1080×1350 / 72` ·
`story 1080×1920 / 80 sides, 120 top-bottom` · `thumb 1280×720 / 48` ·
`landscape 1600×900 / 64`.

Fonts: Fraunces 500/600 + italics (display/quote), Space Mono 400/700
(kickers/receipts/numbers). TTFs live in `public/fonts/`, shared by the
build-time renderer and the client-side canvas cards.

## Built templates (exact specs)

**T-01 The Number Drop** (tone ink; crops og/portrait/story/landscape).
Landscape: photo right 56% full-bleed + left-blend scrim; content 52%−inset.
Number Fraunces 600 `min(w×.165, h×.30)` + `/040` italic muted at 30%;
city italic 24% of number; standfirst 2-line clamp; hairline; receipt mono
`CITY · NN/40 · STATUS`. Portrait: photo top 54% + bottom scrim; number
`w×.22`; receipt row + `THE 40` bug. Signal: REC dot in kicker.

**T-02 Gaze-to-Title** (tone ink; crops og/portrait/story). Landscape:
portrait left 38% + right-blend scrim; hook Fraunces 500
`min(w×.058, h×.105)`, 3-line clamp; footer `MIN mm:ss · PERSON` + bug.
Portrait: portrait top 48%; hook `w×.082`, 4-line clamp. Signal: REC dot.
Portraits must face inward (gaze into the title space).

**T-03 Lesson Receipt** (tone paper; crops og/portrait/story). Typographic:
header `THE 40 — LESSON` / `NNN/040`; quote Fraunces italic
(landscape `min(w×.05, h×.088)`, portrait `w×.072`); body at 42% of quote
(hidden on og-height frames); hairline; receipt with the minute mark in
Signal 700. Signal: the minute mark ONLY (no REC dot).

**Thumb-A Confront** (crop thumb). Portrait full-bleed (face-cropped 16:9
variant, Sanity hotspot focal or 15% top bias); top scrim 34% + bottom
scrim 72%; top-left REC + `THE 40`; hook top-right right-aligned 2-line
clamp; number mono 700 at 21% frame height bottom-left + city; `40 MIN`
pill bottom-right. Max 4 words on the hook.

**G-1 Answer Card** (tone ink; crops og/portrait/story). Portrait left 38%
(landscape) or top 48% (tall) + blend scrim; kicker `GUEST NN/40 — CITY`;
question mono 700 muted; answer Fraunces italic (`min(w×.05, h×.092)`
landscape 3-line clamp, `w×.068` tall 4-line clamp); footer
`MIN mm:ss · SHORT · STORY NNN` + bug. Signal: REC dot.

**G-2 Split Frame** (crops og/portrait/story). Portrait half + city-still
half split by a 2px paper hairline (vertical landscape, horizontal tall);
top/bottom scrims; top bar REC + `GUEST NN/40` / `THE 40`; foot question
mono 700 paper + `{SHORT} × {CITY}` subline. Signal: REC dot.

**G-3 Takeover Slate** (crop story). Full-bleed portrait under 150px
letterbox bars; top bar REC + `TAKEOVER` / `STORY NNN` (or status); above
the bottom bar: city Fraunces italic at 11.5% width + `HOSTED BY {NAME}`
mono; bottom bar `THE 40` / `GUEST NN/40`. Signal: REC dot.

**G-4 Pull Quote** (tone ink; crops og/portrait/story). T-03's dark twin:
header `THE 40 — GUEST` / `GUEST NN/40`; quote Fraunces 500 UPRIGHT (T-03
is italic paper); serif-italic attribution `— Name, City`; receipt
`STORY NNN · MIN mm:ss` with the minute in Signal. Signal: the minute
mark only. Unfilmed guests render an all-muted status receipt.

## Figma file spec

- One page per template; frames at the exact crop pixels above; 3×3 layout
  grids on every frame (eyes/hook on opposite intersections).
- Color styles: `Ink/Paper/Signal/Muted/Muted-paper/Line/Line-paper/Soft`.
- Text styles: `Display-600` (Fraunces 600, −4%), `Hook-500` (Fraunces 500,
  −2%, 106% leading), `Quote-italic` (Fraunces italic 500, 114% leading),
  `Receipt-mono` (Space Mono 400, +10–14% tracking), `Kicker-mono`
  (Space Mono 700, +14% tracking), `Number-mono` (Space Mono 700).
- Components: `REC-dot`, `StatusPill/NOW-SHOWING|IN-PRODUCTION|COMING-SOON`,
  `ReceiptStrip`, `Bug-THE40`, `Scrim-H/V`. Props: `tone=ink|paper`.
- Export presets: PNG 1x + 2x, naming `{template}-{tone}-{crop}-{slug}`.

**T-04 The Question** (guest-kind; crops og/portrait/story). The one
symmetric card: centered REC kicker `GUEST NN/40 — CITY`, circle portrait,
mono question, big centered italic answer, centered receipt + bug. Signal:
REC dot.

**T-05 Field Log** (story-kind, paper; crops og/portrait/story). Logbook:
header `FIELD LOG — NNN/040` + Signal mono date (`12 FEB 2026`); serif
hook; small still (right 30% landscape, top 40% tall); footer
`FILED FROM CITY — coords` + bug. Signal: the date.

**T-06 City Passport** (city-kind; crops og/portrait/story). Still ~3/5 +
bordered stamp block: `CITY PASSPORT`, giant Signal mono number, italic
name, coordinates, status pill, `FEATURING SHORT`. City pages use the OG
crop. Signal: the number.

**T-07 Countdown** (city-kind, on demand; crops og/portrait/story).
Centered giant mono `T–NN DAYS` (or Signal `OUT NOW` past launch) over the
italic city; receipt `CITY — COUNTRY · launch date` + bug. Signal: REC
while counting, the label once live.

**T-08 Proof Strip** (story-kind; crops og/portrait/story). Derived stats —
minutes, chapters, lessons, questions. Row of four with dividers on
landscape; exact-fit ledger rows on tall crops. Signal: REC dot.

**T-09 Carousel** (story-kind, portrait only). Opener (hook + `SWIPE ›`),
up to 4 lesson bodies (title + body, alternating ink/paper), CTA (italic
headline + fitted Signal URL + `LINK IN BIO · NNN/040`). Every slide:
kicker + bug header, hairline + `i / N` footer. Signal per slide: REC
(opener/bodies) or the URL (CTA).

**T-10 Audio Wave** (story-kind; crops og/portrait/story). Seeded waveform
with a full-height Signal playhead at 62%; kicker `THE 40 — AUDIO TEASER`
(no REC) + `0:40 CLIP`; hook; receipt `MIN mm:ss · FULL 40 MIN — LINK IN
BIO` + bug. Signal: the playhead only.

## Queued (layout-level; code next)

Motion pack (3s opener, ticker bumper, lower third, end card, subtitle
style). Follow-up: PNG optimization pass (oxipng/pngquant as an optional
`--optimize` flag) to shrink the committed art folder.

## Generator notes (Satori)

- Satori is **content-box**: padding ADDS to width/height. Never put padding
  on a fixed-dimension container — use margins + explicitly reduced sizes.
- Supported here: flexbox, absolute positioning, linear-gradient,
  objectFit/objectPosition, border/borderRadius, letterSpacing (px),
  line-clamp via `-webkit-box`. No shadows, transforms, or webfonts.
- Uppercase in JS (no textTransform). Avoid glyphs outside the font subsets
  (no arrows/emoji); safe set includes `· — – “ ” ’ ° › …`.
- Missing images render typographic fallbacks (giant faint number), never
  broken frames — check the script's `WARN` lines after each run.
