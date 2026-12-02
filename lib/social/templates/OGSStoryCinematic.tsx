// OG-S Story Cinematic — System 1: full-bleed film still, title-forward.
// OG crop (1200x630): still bleeds edge to edge under a bottom scrim;
// kicker + bug top, giant serif title, standfirst, receipt footer.
// Signal element: the REC dot in the kicker. Typographic fallback when
// the still is missing (ink ground, same lockup).

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

function receiptFor(d: CardData): string {
  const bits = [
    d.storyNumber ? `${d.storyNumber}/040` : "",
    d.cityName ? d.cityName.toUpperCase() : "",
    d.filmMinutes ? `${d.filmMinutes} MIN` : "",
  ].filter(Boolean);
  return bits.join(" · ");
}

export function OGSStoryCinematic({
  d,
  crop,
  tone = "ink",
}: {
  d: CardData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const { w, h } = CROPS[crop];
  const inset = 56;
  const insetTop = 48;
  const insetBottom = 48;
  const ks = 19;
  const titleSize = 78;
  const stSize = 22;
  const rs = 17;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const title = {
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: titleSize,
    letterSpacing: -3,
    lineHeight: 1.02,
    color: p.fg,
    ...clampLines(2),
  } as CSSProperties;
  const standfirst = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: stSize,
    lineHeight: 1.4,
    color: tone === "ink" ? "#d8d5cc" : p.muted,
    marginTop: 14,
    ...clampLines(2),
  } as CSSProperties;
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: 2,
    color: p.muted,
    lineHeight: 1.4,
  };

  return (
    <div style={root}>
      {d.cover ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
          <img src={d.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: 180,
          background: `linear-gradient(180deg, ${p.scrimMid} 0%, ${p.scrimMid} 35%, ${p.scrimClear} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: w,
          height: Math.round(h * 0.72),
          background: `linear-gradient(0deg, ${p.scrimSolid} 0%, ${p.scrimMid} 55%, ${p.scrimClear} 100%)`,
        }}
      />
      <div
        style={{
          position: "relative",
          width: w - inset * 2,
          height: h - insetTop - insetBottom,
          marginTop: insetTop,
          marginLeft: inset,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Kicker tone={tone} size={ks} color={p.fg}>
            THE 40 — STORY
          </Kicker>
          <Bug tone={tone} size={ks} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={title}>{d.storyTitle}</div>
          {d.standfirst ? <div style={standfirst}>{d.standfirst}</div> : null}
          <div style={{ marginTop: 18, marginBottom: 12 }}>
            <Hairline tone={tone} />
          </div>
          <div style={receipt}>{receiptFor(d)}</div>
        </div>
      </div>
    </div>
  );
}
