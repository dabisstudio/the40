# Live wall + fan gallery ops

The wall and gallery read shared Convex tables (polled), with honest
local fallbacks when the backend is absent.

## Provisioning

1. Run `npx convex dev` once (provisions `wallAnswers`, `fanCards`;
   refreshes `convex/_generated/`).
2. Set `CONVEX_URL` (local `.env`, Cloudflare secret for deploys).
3. Without it, everything degrades: wall posts pin per-device, gallery
   reports itself closed, notify/publish endpoints answer 503 with the
   reason. No silent failures anywhere.

## Writes and limits

- `POST /api/wall` — validated (140 chars), 5/min/IP, duplicates allowed
  (answers aren't unique), stubbed in-memory for local dev.
- `POST /api/fan-cards/upload-url` + `POST /api/fan-cards` — 5/min/IP,
  5MB client cap, no stub (files need the real backend).
- Reads poll (`/api/wall` every 15s, gallery on mount + after publish).

## Moderation

Flip a row's `status` to `"hidden"` in the Convex dashboard; it drops
from reads immediately. No admin UI yet — that plus per-IP blocks and
the rate-limiter component are the follow-ups if abuse arrives.

## Upgrade path

If sub-second realtime ever matters, swap the polling fetches for
direct `useQuery` subscriptions (client provider + `NEXT_PUBLIC_CONVEX_URL`).
Writes stay behind the API routes for rate limiting.
