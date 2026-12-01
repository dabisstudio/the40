// G-1 The Answer Card — guest collab card (ink default).
// Portrait + the guest's answer to "What is worth your 40?", numbered
// GUEST NN/40 by city. Guests post this; their audience meets the format.
// Signal element: the REC dot in the kicker.
//
// SIZING RULE (Satori is content-box): fixed-dimension containers never take
// padding — outer insets are margins with explicitly reduced inner sizes.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNATURE_QUESTION, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { GuestData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";
import { g1PortraitSpec } from "../canvas/g1layout";

export const GUEST_QUESTION = SIGNATURE_QUESTION;

function receiptFor(g: GuestData): string {
  const tail = g.storyNumber ? `STORY ${g.storyNumber}` : g.status;
  return [g.minuteMark ? `MIN ${g.minuteMark}` : "", g.short, tail]
    .filter(Boolean)
    .join(" · ");
}

function kickerFor(g: GuestData): string {
  const city = g.cityName ? g.cityName.toUpperCase() : "";
  return [`GUEST ${g.guestNumber}/40`, city].filter(Boolean).join(" — ");
}

function G1Row({ g, w, h, tone }: { g: GuestData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const insetTop = w >= 1500 ? 64 : 48;
  const insetBottom = w >= 1500 ? 64 : 48;
  const imgW = Math.round(w * 0.38);
  const ml = Math.round(w * 0.02);
  const ks = Math.max(15, w * 0.016);
  const as = Math.min(w * 0.05, h * 0.092);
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
  const question: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.12),
    color: p.muted,
    lineHeight: 1.3,
    marginBottom: 10,
  };
  const answer = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: as,
    lineHeight: 1.12,
    letterSpacing: Math.round(as * -0.015),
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
        {g.portrait ? (
          <img src={g.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
              {g.guestNumber}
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
          {kickerFor(g)}
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={question}>{GUEST_QUESTION.toUpperCase()}</div>
          <div style={answer}>“{g.answer}”</div>
        </div>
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
            <div style={receipt}>{receiptFor(g)}</div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

function G1Column({ g, w, h, tone }: { g: GuestData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  // Geometry shared with the client canvas renderer (g1layout spec).
  const S = g1PortraitSpec(w, h);
  const { inset, insetBottom, topGap, imgH, ks, as, rs } = S;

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
    width: S.contentW,
    height: S.contentH,
    marginTop: topGap,
    marginLeft: inset,
    marginRight: inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const question: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: S.questionTracking,
    color: p.muted,
    lineHeight: S.questionLeading,
    marginBottom: S.questionMarginBottom,
  };
  const answer = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: as,
    lineHeight: S.answerLeading,
    letterSpacing: S.answerTracking,
    color: p.fg,
    ...clampLines(S.answerMaxLines),
  } as CSSProperties;
  const receipt: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: rs,
    letterSpacing: S.receiptTracking,
    color: p.muted,
    lineHeight: S.receiptLeading,
  };

  return (
    <div style={root}>
      <div style={{ width: w, height: imgH, position: "relative" }}>
        {g.portrait ? (
          <img src={g.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
              {g.guestNumber}
            </div>
          </div>
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: w,
            height: S.shadeH,
            background: `linear-gradient(0deg, ${p.scrimSolid} 0%, ${p.scrimClear} 100%)`,
          }}
        />
      </div>
      <div style={content}>
        <Kicker tone={tone} size={ks}>
          {kickerFor(g)}
        </Kicker>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={question}>{GUEST_QUESTION.toUpperCase()}</div>
          <div style={answer}>“{g.answer}”</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Hairline tone={tone} />
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: S.footerMarginTop,
            }}
          >
            <div style={receipt}>{receiptFor(g)}</div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function G1AnswerCard({
  g,
  crop,
  tone = "ink",
}: {
  g: GuestData;
  crop: CropName;
  tone?: Tone;
}) {
  const { w, h } = CROPS[crop];
  return h > w ? (
    <G1Column g={g} w={w} h={h} tone={tone} />
  ) : (
    <G1Row g={g} w={w} h={h} tone={tone} />
  );
}
