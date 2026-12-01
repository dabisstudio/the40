// T-03 The Lesson Receipt — quotecard with evidence (paper default).
// Typographic only: italic lesson line, hairline, mono receipt. The single
// signal element is the minute mark. No REC dot here — one signal per asset.
//
// SIZING RULE (Satori is content-box): fixed-dimension containers never take
// padding — outer insets are margins with explicitly reduced inner sizes.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline } from "../parts";

export function T03LessonReceipt({
  d,
  crop,
  tone = "paper",
}: {
  d: CardData;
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
  const showBody = h >= 700 && d.lessonBody.length > 0;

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
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: qs,
    lineHeight: 1.14,
    letterSpacing: Math.round(qs * -0.015),
    color: p.fg,
    ...clampLines(quoteLines),
  } as CSSProperties;
  const body = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: qs * 0.42,
    lineHeight: 1.5,
    color: p.muted,
    marginTop: Math.round(qs * 0.35),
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
  const minute: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.1),
    color: SIGNAL,
    lineHeight: 1.4,
  };

  return (
    <div style={root}>
      <div style={inner}>
        <div style={head}>
          <div style={headText}>THE 40 — LESSON</div>
          <div style={headText}>
            {d.storyNumber}/040
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={quote}>“{d.lessonTitle}”</div>
          {showBody ? <div style={body}>{d.lessonBody}</div> : null}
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
              <div style={receipt}>
                {d.cityName ? `${d.cityName.toUpperCase()} · ` : ""}MIN&nbsp;
              </div>
              <div style={minute}>{d.minuteMark}</div>
              <div style={receipt}>{d.personShort ? ` · ${d.personShort}` : ""}</div>
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}
