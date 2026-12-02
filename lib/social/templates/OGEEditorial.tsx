// OG-E Editorial — System 3: typographic cards for pages and indexes.
// OG crop (1200x630): no photography. Giant serif title, standfirst,
// receipt footer, and a faint oversized "40" anchoring the right edge.
// Signal element: the REC dot in the kicker.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { PageData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

export function OGEEditorial({
  d,
  crop,
  tone = "ink",
}: {
  d: PageData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const { w, h } = CROPS[crop];
  const inset = 56;
  const insetTop = 48;
  const insetBottom = 48;
  const ks = 19;
  const titleSize = 84;
  const stSize = 23;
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
  const ghost: CSSProperties = {
    position: "absolute",
    right: -30,
    bottom: -120,
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: 420,
    lineHeight: 1,
    letterSpacing: -20,
    color: p.faint,
    opacity: 0.5,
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
    marginTop: 16,
    maxWidth: Math.round(w * 0.62),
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
      <div style={ghost}>40</div>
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
          <Kicker tone={tone} size={ks}>
            {d.kicker}
          </Kicker>
          <Bug tone={tone} size={ks} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={title}>{d.title}</div>
          {d.standfirst ? <div style={standfirst}>{d.standfirst}</div> : null}
          <div style={{ marginTop: 20, marginBottom: 12 }}>
            <Hairline tone={tone} />
          </div>
          <div style={receipt}>{d.receipt}</div>
        </div>
      </div>
    </div>
  );
}
