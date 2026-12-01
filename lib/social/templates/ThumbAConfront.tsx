// Thumbnail A — Confront. Full-bleed portrait, eyes on the upper third,
// giant mono number bottom-left, hook top-right. Signal: the REC dot.
// Tuned for the 1280×720 thumb crop; scales to any landscape frame.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, type CropName } from "../tokens";
import type { CardData } from "../types";
import { RecDot } from "../parts";

const PAPER = "#f2f0e9";
const SOFT = "#d8d5cc";

export function ThumbAConfront({ d, crop = "thumb" }: { d: CardData; crop?: CropName }) {
  const { w, h } = CROPS[crop];
  const inset = Math.round(w * 0.0375);
  const insetY = Math.round(h * 0.061);
  const numSize = h * 0.21;
  const hookSize = Math.min(w * 0.032, h * 0.058);
  const metaSize = Math.max(18, h * 0.031);
  const face = d.portraitThumb || d.portrait;
  // Sanity hotspot wins; otherwise a top bias keeps eyes in frame on 16:9.
  const position = d.focal ? `${d.focal.x * 100}% ${d.focal.y * 100}%` : "50% 15%";

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    backgroundColor: "#101111",
    position: "relative",
    overflow: "hidden",
  };
  const brand: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: metaSize,
    letterSpacing: Math.round(metaSize * 0.14),
    color: PAPER,
    lineHeight: 1,
  };
  const hook = {
    fontFamily: SERIF,
    fontWeight: 600,
    fontSize: hookSize,
    lineHeight: 1.06,
    color: PAPER,
    textAlign: "right",
    ...clampLines(2),
  } as CSSProperties;
  const numberStyle: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: numSize,
    letterSpacing: Math.round(numSize * -0.02),
    color: PAPER,
    lineHeight: 1,
  };
  const cityStyle: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: metaSize,
    letterSpacing: Math.round(metaSize * 0.12),
    color: SOFT,
    lineHeight: 1,
    marginTop: Math.round(metaSize * 0.5),
  };
  const pill: CSSProperties = {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(242,240,233,0.7)",
    borderRadius: 999,
    paddingTop: Math.round(metaSize * 0.45),
    paddingBottom: Math.round(metaSize * 0.45),
    paddingLeft: Math.round(metaSize * 0.9),
    paddingRight: Math.round(metaSize * 0.9),
  };
  const pillText: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: metaSize,
    letterSpacing: Math.round(metaSize * 0.1),
    color: PAPER,
    lineHeight: 1,
  };

  return (
    <div style={root}>
      {face ? (
        <img
          src={face}
          alt=""
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: position }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: SERIF,
              fontWeight: 600,
              fontSize: h * 0.5,
              color: "#2a2b2a",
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
          height: Math.round(h * 0.72),
          background:
            "linear-gradient(0deg, rgba(5,6,6,0.92) 0%, rgba(5,6,6,0.35) 45%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: Math.round(h * 0.34),
          background: "linear-gradient(180deg, rgba(5,6,6,0.6) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          top: insetY,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RecDot size={Math.max(10, Math.round(metaSize * 0.55))} />
          <div style={brand}>THE 40</div>
        </div>
        <div style={{ maxWidth: Math.round(w * 0.46) }}>
          <div style={hook}>{d.hook}</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          bottom: insetY,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={numberStyle}>{d.storyNumber}</div>
          {d.cityName ? (
            <div style={cityStyle}>
              {d.cityName.toUpperCase()}
              {d.country ? ` — ${d.country.toUpperCase()}` : ""}
            </div>
          ) : null}
        </div>
        <div style={pill}>
          <div style={pillText}>40 MIN</div>
        </div>
      </div>
    </div>
  );
}
