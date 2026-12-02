// OG-P Portrait — System 2: face/place-led cards for people + cities.
// OG crop (1200x630): portrait left ~44% full-bleed with a scrim fade into
// ink; name block right. Guests show role + answer; cities show country +
// tagline + status. Signal element: the REC dot in the kicker.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { PortraitData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

export function OGPortrait({
  d,
  crop,
  tone = "ink",
}: {
  d: PortraitData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const { w, h } = CROPS[crop];
  const imgW = Math.round(w * 0.44);
  const inset = 48;
  const insetTop = 44;
  const insetBottom = 44;
  const contentW = w - imgW - inset * 2;
  const ks = 19;
  const nameSize = 66;
  const subSize = 24;
  const bodySize = 21;
  const rs = 16;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "row",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const name = {
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: nameSize,
    letterSpacing: -2,
    lineHeight: 1.04,
    color: p.fg,
    ...clampLines(2),
  } as CSSProperties;
  const sub = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: subSize,
    lineHeight: 1.25,
    color: tone === "ink" ? "#d8d5cc" : p.muted,
    marginTop: 10,
    ...clampLines(2),
  } as CSSProperties;
  const body = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: bodySize,
    lineHeight: 1.4,
    color: p.muted,
    marginTop: 12,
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
      {d.image ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: imgW, height: h }}>
          <img src={d.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: Math.round(imgW * 0.55),
          top: 0,
          width: Math.round(imgW * 0.45) + 120,
          height: h,
          background: `linear-gradient(90deg, ${p.scrimClear} 0%, ${p.scrimMid} 45%, ${p.scrimSolid} 100%)`,
        }}
      />
      <div
        style={{
          position: "relative",
          width: contentW,
          height: h - insetTop - insetBottom,
          marginTop: insetTop,
          marginLeft: imgW + inset,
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
          <div style={name}>{d.name}</div>
          {d.sub ? <div style={sub}>{d.sub}</div> : null}
          {d.body ? <div style={body}>{d.quote ? `“${d.body}”` : d.body}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Hairline tone={tone} />
          <div style={{ ...receipt, marginTop: 10 }}>{d.receipt}</div>
        </div>
      </div>
    </div>
  );
}
