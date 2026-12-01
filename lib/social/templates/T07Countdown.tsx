// T-07 Countdown — launch countdown card (city-kind, ink).
// Centered confrontation: giant mono T–NN DAYS over the city name.
// Rendered on demand with --date=YYYY-MM-DD (see scripts/social-export.ts).
// Signal: the REC dot while counting; the OUT NOW label once live.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, palette, type CropName, type Tone } from "../tokens";
import type { CityData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";
import { formatLogDate } from "../adapters";

export function T07Countdown({
  c,
  crop,
  tone = "ink",
}: {
  c: CityData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const spec = CROPS[crop];
  const { w, h } = spec;
  const portrait = h > w;
  const live = c.daysOut !== null && c.daysOut <= 0;
  const tba = c.daysOut === null;
  const label = tba ? "DATE TBA" : live ? "OUT NOW" : `T–${String(c.daysOut).padStart(2, "0")} DAYS`;

  const ks = portrait ? w * 0.024 : Math.max(14, w * 0.015);
  const ls = portrait ? Math.min(w * 0.15, 160) : Math.min(w * 0.115, h * 0.26);
  const cs = ls * 0.32;
  const rs = portrait ? w * 0.022 : Math.max(13, w * 0.014);

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const inner: CSSProperties = {
    width: w - spec.inset * 2,
    height: h - spec.insetTop - spec.insetBottom,
    marginTop: spec.insetTop,
    marginLeft: spec.inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
  };
  const labelStyle: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ls,
    letterSpacing: Math.round(ls * -0.01),
    color: live ? SIGNAL : p.fg,
    lineHeight: 1,
    textAlign: "center",
  };
  const city: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: cs,
    lineHeight: 1.1,
    color: live ? p.fg : p.muted,
    textAlign: "center",
    marginTop: Math.round(ls * 0.12),
  };
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.1),
    color: p.muted,
    lineHeight: 1.4,
  };

  return (
    <div style={root}>
      <div style={inner}>
        <Kicker tone={tone} size={ks} rec={!live && !tba}>
          THE 40 — COUNTDOWN
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={labelStyle}>{label}</div>
          {c.name ? <div style={city}>{c.name}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <Hairline tone={tone} />
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <div style={receipt}>
              {c.name.toUpperCase()}
              {c.country ? ` — ${c.country.toUpperCase()}` : ""}
              {c.launchDate ? ` · ${formatLogDate(c.launchDate)}` : ""}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}
