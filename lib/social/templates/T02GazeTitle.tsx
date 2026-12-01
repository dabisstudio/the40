// T-02 Gaze-to-Title — portrait promo card (ink default).
// Rule-of-thirds signature: portrait on one third, eyes on the upper
// intersection, hook breathing in the gaze space. Portraits must face inward
// (see docs/social-system.md). Signal element: the REC dot in the kicker.
//
// SIZING RULE (Satori is content-box): fixed-dimension containers never take
// padding — outer insets are margins with explicitly reduced inner sizes.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

function kickerTextFor(d: CardData): string {
  const t = [d.cityName.toUpperCase(), d.cityNumber ? `${d.cityNumber}/40` : ""]
    .filter(Boolean)
    .join(" · ");
  return t || `STORY ${d.storyNumber}`;
}

function T02Row({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const insetTop = w >= 1500 ? 64 : 48;
  const insetBottom = w >= 1500 ? 64 : 48;
  const imgW = Math.round(w * 0.38);
  const ml = Math.round(w * 0.02);
  const ks = Math.max(15, w * 0.016);
  const hs = Math.min(w * 0.058, h * 0.105);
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
    width: w - imgW - ml - inset,
    height: h - insetTop - insetBottom,
    marginTop: insetTop,
    marginLeft: ml,
    marginRight: inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.06,
    letterSpacing: Math.round(hs * -0.02),
    color: p.fg,
    ...clampLines(3),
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
      <div style={{ position: "absolute", left: 0, top: 0, width: imgW, height: h }}>
        {d.portrait ? (
          <img src={d.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: tone === "ink" ? "#171919" : "#e9e5da",
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 600,
                fontSize: imgW * 0.5,
                color: p.faint,
                lineHeight: 1,
              }}
            >
              {d.storyNumber}
            </div>
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: Math.round(w * 0.5),
          height: h,
          background: `linear-gradient(270deg, ${p.scrimSolid} 0%, ${p.scrimMid} 40%, ${p.scrimClear} 78%)`,
        }}
      />
      <div style={{ width: imgW, height: h, flexShrink: 0 }} />
      <div style={content}>
        <Kicker tone={tone} size={ks}>
          {kickerTextFor(d)}
        </Kicker>
        <div style={hook}>{d.hook}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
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
              MIN {d.minuteMark}
              {d.personShort ? ` · ${d.personShort}` : ""}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

function T02Column({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const topGap = 16;
  const imgH = Math.round(h * 0.48);
  const ks = w * 0.028;
  const hs = w * 0.082;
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
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.06,
    letterSpacing: Math.round(hs * -0.02),
    color: p.fg,
    ...clampLines(4),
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
        {d.portrait ? (
          <img src={d.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: tone === "ink" ? "#171919" : "#e9e5da",
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 600,
                fontSize: w * 0.3,
                color: p.faint,
                lineHeight: 1,
              }}
            >
              {d.storyNumber}
            </div>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: w,
            height: Math.round(imgH * 0.4),
            background: `linear-gradient(0deg, ${p.scrimSolid} 0%, ${p.scrimClear} 100%)`,
          }}
        />
      </div>
      <div style={content}>
        <Kicker tone={tone} size={ks}>
          {kickerTextFor(d)}
        </Kicker>
        <div style={hook}>{d.hook}</div>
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
            <div style={receipt}>
              MIN {d.minuteMark}
              {d.personShort ? ` · ${d.personShort}` : ""}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function T02GazeTitle({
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
    <T02Column d={d} w={w} h={h} tone={tone} />
  ) : (
    <T02Row d={d} w={w} h={h} tone={tone} />
  );
}
