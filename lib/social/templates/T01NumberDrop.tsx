// T-01 The Number Drop — story launch card (ink default).
// Landscape: photo right ~56%, number block left. Portrait: photo top ~56%,
// number block below. Signal element: the REC dot in the kicker.
//
// SIZING RULE (Satori is content-box): fixed-dimension containers never take
// padding — outer insets are margins with explicitly reduced inner sizes.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

function receiptFor(d: CardData): string {
  const bits = [
    d.cityName ? d.cityName.toUpperCase() : "",
    d.cityNumber ? `${d.cityNumber}/40` : "",
    d.status,
  ].filter(Boolean);
  if (bits.length === 0) return `STORY ${d.storyNumber}/040`;
  return bits.join(" · ");
}

function T01Row({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const insetTop = w >= 1500 ? 64 : 48;
  const insetBottom = w >= 1500 ? 64 : 48;
  const num = Math.min(w * 0.165, h * 0.3);
  const ks = Math.max(15, w * 0.016);
  const st = Math.max(15, w * 0.017);
  const rs = Math.max(13, w * 0.0145);

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "row",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const content: CSSProperties = {
    position: "relative",
    width: Math.round(w * 0.52) - inset,
    height: h - insetTop - insetBottom,
    marginTop: insetTop,
    marginLeft: inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const numberStyle: CSSProperties = {
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: num,
    letterSpacing: Math.round(num * -0.04),
    color: p.fg,
    lineHeight: 0.9,
  };
  const suffixStyle: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: num * 0.3,
    color: p.muted,
    marginLeft: num * 0.05,
  };
  const cityStyle: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: num * 0.24,
    lineHeight: 1.1,
    color: p.fg,
    marginTop: num * 0.05,
  };
  const standfirst = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: st,
    lineHeight: 1.45,
    color: tone === "ink" ? "#d8d5cc" : p.muted,
    marginBottom: 12,
    ...clampLines(2),
  } as CSSProperties;
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.12),
    color: p.muted,
    lineHeight: 1.4,
    marginTop: 10,
  };

  return (
    <div style={root}>
      {d.cover ? (
        <div style={{ position: "absolute", left: w * 0.44, top: 0, width: w * 0.56, height: h }}>
          <img src={d.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: w * 0.28,
          top: 0,
          width: w * 0.42,
          height: h,
          background: `linear-gradient(90deg, ${p.scrimSolid} 0%, ${p.scrimMid} 45%, ${p.scrimClear} 100%)`,
        }}
      />
      <div style={content}>
        <Kicker tone={tone} size={ks}>
          THE 40 — STORY
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "baseline" }}>
            <div style={numberStyle}>{d.storyNumber}</div>
            <div style={suffixStyle}>/040</div>
          </div>
          {d.cityName ? <div style={cityStyle}>{d.cityName}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {d.standfirst ? <div style={standfirst}>{d.standfirst}</div> : null}
          <Hairline tone={tone} />
          <div style={receipt}>{receiptFor(d)}</div>
        </div>
      </div>
    </div>
  );
}

function T01Column({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const topGap = 8;
  const imgH = Math.round(h * 0.54);
  const num = w * 0.22;
  const ks = w * 0.028;
  const st = w * 0.026;
  const rs = w * 0.022;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const content: CSSProperties = {
    width: w - inset * 2,
    height: h - imgH - topGap - insetBottom,
    marginTop: topGap,
    marginLeft: inset,
    marginRight: inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const numberStyle: CSSProperties = {
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: num,
    letterSpacing: Math.round(num * -0.04),
    color: p.fg,
    lineHeight: 0.9,
  };
  const suffixStyle: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: num * 0.3,
    color: p.muted,
    marginLeft: num * 0.05,
  };
  const cityStyle: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: num * 0.22,
    lineHeight: 1.1,
    color: p.fg,
    marginTop: num * 0.05,
  };
  const standfirst = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: st,
    lineHeight: 1.45,
    color: tone === "ink" ? "#d8d5cc" : p.muted,
    marginBottom: 18,
    ...clampLines(2),
  } as CSSProperties;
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
      <div style={{ width: w, height: imgH, position: "relative" }}>
        {d.cover ? (
          <img src={d.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: w,
            height: Math.round(imgH * 0.45),
            background: `linear-gradient(0deg, ${p.scrimSolid} 0%, ${p.scrimClear} 100%)`,
          }}
        />
      </div>
      <div style={content}>
        <Kicker tone={tone} size={ks}>
          THE 40 — STORY
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "baseline" }}>
            <div style={numberStyle}>{d.storyNumber}</div>
            <div style={suffixStyle}>/040</div>
          </div>
          {d.cityName ? <div style={cityStyle}>{d.cityName}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          {d.standfirst ? <div style={standfirst}>{d.standfirst}</div> : null}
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
            <div style={receipt}>{receiptFor(d)}</div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function T01NumberDrop({
  d,
  crop,
  tone = "ink",
}: {
  d: CardData;
  crop: CropName;
  tone?: Tone;
}) {
  const { w, h } = CROPS[crop];
  return h > w ? (
    <T01Column d={d} w={w} h={h} tone={tone} />
  ) : (
    <T01Row d={d} w={w} h={h} tone={tone} />
  );
}
