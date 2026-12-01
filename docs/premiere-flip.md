# Premiere flip procedure

Per-city launch checklist. London (`coming-soon`, premiere set) is the
working template. The flip itself is autonomous (Convex cron `premieres:tick`
every 5 min); humans only set the date and the keys.

## Before premiere

1. Set `premiereAt` on the Sanity city doc (datetime). The living
   countdown + notify-me capture (+ presence headcount) appear on the
   city page after the next build. Cities without a date (or already
   `now-showing`) show nothing.
2. Run `npx convex dev` once to provision tables (`premiereWatchers`,
   `presence`, crons) and refresh `convex/_generated/`.
3. Set Convex env (`npx convex env set` or dashboard): `SANITY_PROJECT_ID`,
   `SANITY_DATASET`, `SANITY_WRITE_TOKEN` (Editor role), `RESEND_API_KEY`,
   `PREMIERE_FROM` (e.g. `THE 40 <hello@the40.cc>`), `SITE_URL`.
   Optional: `SANITY_API_READ_TOKEN` for private datasets.
4. Pre-render countdown art + the launch week:
   `npm run social:launch -- --story={slug} --date={premiere}`.

## At T-0 (automatic)

5. The tick finds due cities in Sanity, flips `status` → `now-showing`,
   emails un-notified watchers via Resend (deduped, ≤100/batch), marks
   them notified, and prunes stale presence. Missing env fails closed
   (logs + skips) — it never half-flips.
6. Rebuild/redeploy so prerendered pages pick up the new status (or wire
   the upcoming `/api/revalidate` webhook). Countdowns auto-flip on pure
   time math regardless.

## Manual fallback

Without Convex env, export un-notified rows (`premiereWatchers`,
`notified=false`) from the dashboard, send via Resend, mark notified.

## Follow-ups (not built)

- Scheduled lesson-issue engine reusing the same Resend wiring.
- Per-city premiere art refresh on flip (script-ready via `social:launch`).
