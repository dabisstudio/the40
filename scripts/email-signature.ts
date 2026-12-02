#!/usr/bin/env tsx
/**
 * THE 40 — email signature generator.
 *
 * Renders one shared banner PNG (Satori + resvg, 2x for retina) and five
 * copy-paste-ready HTML signatures (table layout, inline styles only —
 * the only thing Gmail/Outlook/Apple Mail all render faithfully).
 *
 * Usage: npm run email:sigs
 * Output: public/email/sig-banner.png + email-signatures/*.html
 *
 * The banner URL is absolute (https://the40.cc/...) because email clients
 * can't resolve relative paths. It goes live with the custom domain.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { loadFonts, renderSvg, svgToPng } from "../lib/social/render";
import { INK, MONO, PAPER, SERIF, SIGNAL } from "../lib/social/tokens";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "email-signatures");
const BANNER_URL = "https://the40.cc/email/sig-banner.png";

interface Recipient {
  file: string;
  name: string;
  title: string;
  email: string;
}

// EDIT HERE: names and titles are plain strings — re-run to regenerate.
const RECIPIENTS: Recipient[] = [
  { file: "alieu", name: "Alieu Jagne", title: "Host & Founder", email: "alieu@the40.cc" },
  { file: "stories", name: "Stories Desk", title: "Story Submissions", email: "stories@the40.cc" },
  {
    file: "partnerships",
    name: "Partnerships Desk",
    title: "Collaborations & Growth",
    email: "partnerships@the40.cc",
  },
  { file: "editorial", name: "Editorial Desk", title: "Editorial Team", email: "editorial@the40.cc" },
  { file: "hello", name: "THE 40", title: "General Enquiries", email: "hello@the40.cc" },
];

const SOCIALS: Array<{ short: string; label: string; href: string }> = [
  { short: "YT", label: "YouTube", href: "https://www.youtube.com/@the40stories" },
  { short: "IG", label: "Instagram", href: "https://www.instagram.com/the40stories" },
  { short: "SP", label: "Spotify", href: "https://open.spotify.com/search/the40stories" },
  { short: "IN", label: "LinkedIn", href: "https://www.linkedin.com/company/the40stories" },
];

function bannerElement(): React.ReactElement {
  const w = 1200;
  const h = 300;
  return React.createElement(
    "div",
    {
      style: {
        width: w,
        height: h,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        backgroundColor: INK,
        position: "relative",
        overflow: "hidden",
      },
    },
    React.createElement(
      "div",
      {
        style: {
          position: "absolute",
          right: -20,
          bottom: -170,
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 420,
          lineHeight: 1,
          letterSpacing: -18,
          color: "#2a2c2c",
        },
      },
      "40",
    ),
    React.createElement(
      "div",
      { style: { position: "relative", marginLeft: 72, display: "flex", flexDirection: "column" } },
      React.createElement(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
          },
        },
        React.createElement("div", {
          style: { width: 16, height: 16, borderRadius: 999, backgroundColor: SIGNAL, marginRight: 18 },
        }),
        React.createElement(
          "div",
          {
            style: {
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: 4,
              color: PAPER,
            },
          },
          "THE 40 — PEOPLE IN MOTION",
        ),
      ),
      React.createElement(
        "div",
        {
          style: {
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 44,
            color: PAPER,
            marginTop: 22,
          },
        },
        "40 Cities · 40 People · 40 Stories · 40 Lessons",
      ),
    ),
  );
}

function signatureHtml(r: Recipient): string {
  const socials = SOCIALS.map(
    (s) =>
      `<a href="${s.href}" title="${s.label}" style="color:#101111;text-decoration:none;font-weight:bold;">${s.short}</a>`,
  ).join('<span style="color:#b9b7ae;"> · </span>');
  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:24px;background:#ffffff;">
<!-- THE 40 email signature (${r.email}). Select from the banner to the last line, copy, paste into your mail app's signature editor. -->
<table width="600" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;max-width:600px;">
  <tr>
    <td style="padding:0;">
      <a href="https://the40.cc" title="THE 40"><img src="${BANNER_URL}" width="600" alt="THE 40 — 40 Cities. 40 People. 40 Stories. 40 Lessons." style="display:block;border:0;width:600px;max-width:100%;height:auto;background-color:#101111;" /></a>
    </td>
  </tr>
  <tr>
    <td style="padding:20px 4px 0 4px;font-family:Georgia,'Times New Roman',serif;color:#101111;">
      <div style="font-size:22px;font-weight:bold;line-height:1.2;">${r.name}</div>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#6f6e66;margin-top:6px;">${r.title} · THE 40</div>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;margin-top:12px;">
        <a href="mailto:${r.email}" style="color:#101111;font-weight:bold;">${r.email}</a>
        <span style="color:#b9b7ae;"> · </span>
        <a href="https://the40.cc" style="color:#101111;">the40.cc</a>
      </div>
    </td>
  </tr>
  <tr>
    <td style="padding:14px 4px 0 4px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <tr><td height="1" style="background-color:#e3e1d8;font-size:0;line-height:0;">&nbsp;</td></tr>
      </table>
    </td>
  </tr>
  <tr>
    <td style="padding:12px 4px 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#101111;">
      ${socials}
      <span style="color:#b9b7ae;"> · </span>
      <span style="font-family:Georgia,'Times New Roman',serif;font-style:italic;color:#6f6e66;">What is worth your 40?</span>
    </td>
  </tr>
</table>
</body>
</html>
`;
}

async function main(): Promise<void> {
  const { fonts } = await loadFonts(ROOT);
  mkdirSync(path.join(ROOT, "public/email"), { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });

  const svg = await renderSvg(bannerElement(), 1200, 300, fonts);
  const png = svgToPng(svg, 1200);
  writeFileSync(path.join(ROOT, "public/email/sig-banner.png"), png);
  console.log(`  public/email/sig-banner.png (${(png.length / 1024).toFixed(0)} KB)`);

  for (const r of RECIPIENTS) {
    const file = path.join(OUT_DIR, `${r.file}.html`);
    writeFileSync(file, signatureHtml(r));
    console.log(`  email-signatures/${r.file}.html`);
  }
  console.log("\nDone: 1 banner + 5 signatures.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
