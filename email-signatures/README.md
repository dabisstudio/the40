# THE 40 — Email signatures

Five copy-paste signatures (table HTML + inline styles only — the only
format Gmail, Outlook, and Apple Mail all render faithfully). No SVG
anywhere: email clients strip it. One shared banner PNG, hosted at
`https://the40.cc/email/sig-banner.png`.

## Install

1. Deploy the site so the banner URL is live (it 404s until then — the
   text still renders, only the banner is missing).
2. Open the matching file in a browser: `alieu.html`, `stories.html`,
   `partnerships.html`, `editorial.html`, `hello.html`.
3. Select everything from the banner to the last line, copy.
4. Paste into your mail app:
   - **Gmail**: Settings → See all settings → Signature → Create → paste.
   - **Outlook (web)**: Settings → Mail → Compose → Email signature → paste.
     Use “for new emails and replies” as you prefer.
   - **Apple Mail**: Mail → Settings → Signatures → `+` → paste (uncheck
     “Always match my default message font”).

## Edit

Names, titles, and addresses live in one place:
`scripts/email-signature.ts` → `RECIPIENTS` (top of file). Social links
mirror `lib/site.ts` `SOCIAL_LINKS` — update both together. Then:

```bash
npm run email:sigs
```

This regenerates the banner and all five files. Re-copy into your mail app.

## Conventions

- Max width 600px, system font stacks (Georgia / Arial) — custom webfonts
  don't load in most mail clients.
- Every link absolute; banner has descriptive alt text for image-blocking
  clients; social row degrades to plain text links.
