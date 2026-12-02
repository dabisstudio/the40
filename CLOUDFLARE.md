# THE 40 on Cloudflare

Hosting decision: **Cloudflare Workers** via `@opennextjs/cloudflare`
(this overrides the Vercel line in the earlier architecture draft —
everything else in that doc stands: Sanity = editorial truth,
Stream = video, R2 = archive, Resend = email).

## Commands

| Command               | What it does                                  |
| --------------------- | --------------------------------------------- |
| `npm run dev`         | Local Next.js dev server (`:3000`, reads `.env`) |
| `npm run build`       | Plain Next.js production build                |
| `npm run build:cf`    | Cloudflare Worker build (`.open-next/`)       |
| `npm run preview`     | Serve the Worker build locally via workerd    |
| `npm run deploy`      | Deploy the current `.open-next/` build (does NOT rebuild — run `build:cf` first) |

First deploy: `npx wrangler login`, then `npm run deploy`.
Custom domain (`the40.cc`): Cloudflare dashboard → Workers & Pages →
`the40` → Settings → Domains & Routes → Add Custom Domain.

## Launch gotchas (learned 2026-12-02)

- `wrangler.jsonc` MUST set `"main": ".open-next/worker.js"` — without it,
  deploy fails with "Cannot use assets with a binding in an assets-only
  Worker".
- NEVER add `export const runtime = "edge"` to API routes: OpenNext rejects
  edge routes at build time ("must be defined in a separate function").
  Workerd compat for the Convex client comes from the `convex/browser`
  webpack alias in `next.config.ts` (forces the fetch-based build; the Node
  flavor imports `node:https`, which Workers don't provide → API 500s).
  After any convex upgrade, re-check `.open-next/worker.js` for `node:https`.
- CLI prod builds MUST override the site URL — local `.env` has
  `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, which would bake localhost
  into canonical URLs/sitemap/OG:
  `NEXT_PUBLIC_SITE_URL=https://the40.cc npm run deploy`.
- `npx convex deploy` needs an interactive TTY to confirm the prod push
  (piped stdin is rejected); answer `y` at the prompt.

## Where each variable lives

| Variable | Local | Cloudflare |
| -------- | ----- | ---------- |
| `NEXT_PUBLIC_*` (site URL, Sanity project, Stream customer code) | `.env` | Build-time env (CLI: your `.env`; dashboard: build vars). Inlined at build, baked into output. |
| Secrets (`*_TOKEN`, `*_KEY`, `*_SECRET`) | `.env` | `npx wrangler secret put NAME` — never in `wrangler.jsonc`, never committed. |
| Public runtime vars | `.env` | `wrangler.jsonc` → `vars` (only `NEXT_PUBLIC_SITE_URL` today). |

Secrets checklist (all optional until their phase ships):

```bash
npx wrangler secret put SANITY_API_READ_TOKEN
npx wrangler secret put CLOUDFLARE_STREAM_API_TOKEN
npx wrangler secret put R2_ACCESS_KEY_ID
npx wrangler secret put R2_SECRET_ACCESS_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put SANITY_PREVIEW_SECRET
npx wrangler secret put REVALIDATE_SECRET
npx wrangler secret put CONVEX_URL
```

Non-secret IDs (`CLOUDFLARE_ACCOUNT_ID`, `R2_BUCKET`, `NEWSLETTER_FROM`,
`CONTACT_TO`) can go in `wrangler.jsonc` → `vars` when their phase ships;
today they live in `.env` only.

## Service setup pointers (no secrets here)

- **Sanity**: project `gwnfenj0`, dataset `production` (public read).
  Standalone Studio in `studio/` — dev: `cd studio && npm run dev`
  (`:3333`); deploy: `cd studio && npm run deploy` (`*.sanity.studio`
  hostname, or `studio.the40.cc` later). After schema edits:
  `npx sanity schema deploy` from `studio/`. App falls back to sample
  content while the dataset is empty.
- **Stream**: Cloudflare dashboard → Stream. Upload flow arrives in Phase 2
  (direct-creator-upload URLs minted by an API route; tokens stay server-side).
- **R2**: dashboard → R2 → bucket `the40-masters` + API token (Object Read &
  Write). Endpoint: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
- **Resend**: resend.com → API key + verify sender domain `the40.cc`.
- **Convex**: functions live in `convex/` (schema + mutations). From your
  machine: `npx convex dev` (dev deployment) or `npx convex deploy --prod`
  (production). Set `CONVEX_URL` to the prod Cloud URL
  (`https://gregarious-mouse-590.convex.cloud`) via the secrets checklist
  above. The Worker calls Convex over HTTPS — no binding needed. Until
  functions are deployed, keep `CONVEX_URL` unset for stub-mode forms.

## Known platform notes

- Rate limiting is an in-memory per-isolate map (`lib/rate-limit.ts`) —
  correct per request, approximate globally. Fine for launch; move to KV
  when abuse or scale demands it.
- All content pages prerender statically; `/search` renders on demand.
  No KV/R2 cache binding is configured yet — add one when ISR or
  high-traffic dynamic routes need it.
- `next/font` downloads Google Fonts at build time, so builds need network
  (local builds and Cloudflare builds both have it).
- `nodejs_compat` is enabled in `wrangler.jsonc` for the API routes.
