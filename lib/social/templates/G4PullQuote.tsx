// G-4 Pull Quote — the guest's line as an evidence card (ink default).
// Upright serif quote (T-03's is italic paper — the pair is collectible),
// serif-italic attribution, receipt with the signal minute mark.
// Unfilmed guests (no minute mark) render an all-muted receipt.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { GuestData } from "../types";
import { Bug, Hairline } from "../parts";

export function G4PullQuote({
  g,
  crop,
  tone = "ink",
}: {
  g: GuestData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const spec = CROPS[crop];
  const { w, h } = spec;
  const portrait = h > w;
  const qs = portrait ? w * 0.072 : Math.min(w * 0.05, h * 0.088);
  const ks = portrait ? w * 0.024 : Math.max(14, w * 0.015);
  const rs = portrait ? w * 0.024 : Math.max(14, w * 0.015);
  const quoteLines = h < 700 ? 2 : h < 1400 ? 3 : 5;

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
  };
  const head: CSSProperties = {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  };
  const headText: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.14),
    color: p.muted,
    lineHeight: 1,
  };
  const quote = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: qs,
    lineHeight: 1.12,
    letterSpacing: Math.round(qs * -0.02),
    color: p.fg,
    ...clampLines(quoteLines),
  } as CSSProperties;
  const attr: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: qs * 0.42,
    lineHeight: 1.3,
    color: tone === "ink" ? "#d8d5cc" : p.muted,
    marginTop: Math.round(qs * 0.3),
  };
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.1),
    color: p.muted,
    lineHeight: 1.4,
  };
  const minute: CSSProperties = { ...receipt, fontWeight: 700, color: SIGNAL };
  const storyBit = g.storyNumber ? `STORY ${g.storyNumber} · ` : "";

  return (
    <div style={root}>
      <div style={inner}>
        <div style={head}>
          <div style={headText}>THE 40 — GUEST</div>
          <div style={headText}>
            GUEST {g.guestNumber}/40
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={quote}>“{g.answer}”</div>
          <div style={attr}>
            — {g.name}
            {g.cityName ? `, ${g.cityName}` : ""}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Hairline tone={tone} />
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: 14,
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", alignItems: "baseline" }}>
              {g.minuteMark ? (
                <>
                  <div style={receipt}>
                    {storyBit}MIN&nbsp;
                  </div>
                  <div style={minute}>{g.minuteMark}</div>
                </>
              ) : (
                <div style={receipt}>{g.status || "SOON"}</div>
              )}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}
