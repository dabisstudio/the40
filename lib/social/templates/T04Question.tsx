// T-04 The Question — symmetric centered Q+A card (guest-kind, ink).
// The one centered template: confrontation composition for the signature
// question. Circle portrait, question, answer, centered receipt.
// Signal element: the REC dot in the header.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { GuestData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";
import { GUEST_QUESTION } from "./G1AnswerCard";

function receiptFor(g: GuestData): string {
  const tail = g.storyNumber ? `STORY ${g.storyNumber}` : g.status;
  return [g.minuteMark ? `MIN ${g.minuteMark}` : "", g.short, tail]
    .filter(Boolean)
    .join(" · ");
}

export function T04Question({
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
  const sz = Math.round(w * (portrait ? 0.16 : 0.09));
  const ks = portrait ? w * 0.024 : Math.max(14, w * 0.015);
  const as = portrait ? w * 0.07 : Math.min(w * 0.048, h * 0.085);
  const rs = portrait ? w * 0.022 : Math.max(13, w * 0.014);
  const answerLines = h < 700 ? 3 : 4;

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
  const question: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.12),
    color: p.muted,
    lineHeight: 1.3,
    textAlign: "center",
    marginTop: Math.round(sz * 0.18),
  };
  const answer = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: as,
    lineHeight: 1.12,
    letterSpacing: Math.round(as * -0.015),
    color: p.fg,
    textAlign: "center",
    marginTop: Math.round(as * 0.25),
    ...clampLines(answerLines),
  } as CSSProperties;
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.1),
    color: p.muted,
    lineHeight: 1.4,
    textAlign: "center",
    marginTop: 12,
  };

  return (
    <div style={root}>
      <div style={inner}>
        <Kicker tone={tone} size={ks}>
          {`GUEST ${g.guestNumber}/40${g.cityName ? ` — ${g.cityName.toUpperCase()}` : ""}`}
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          {g.portrait ? (
            <div style={{ width: sz, height: sz, borderRadius: 999, overflow: "hidden" }}>
              <img src={g.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ) : (
            <div
              style={{
                width: sz,
                height: sz,
                borderRadius: 999,
                backgroundColor: tone === "ink" ? "#171919" : "#e9e5da",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: sz * 0.4, color: p.faint, lineHeight: 1 }}>
                {g.guestNumber}
              </div>
            </div>
          )}
          <div style={question}>{GUEST_QUESTION.toUpperCase()}</div>
          <div style={answer}>“{g.answer}”</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
          <div style={{ width: "100%" }}>
            <Hairline tone={tone} />
          </div>
          <div style={receipt}>{receiptFor(g)}</div>
          <div style={{ marginTop: 8 }}>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}
