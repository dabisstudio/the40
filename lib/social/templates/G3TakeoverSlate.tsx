// G-3 Takeover Slate — story-sized guest-hosted day slate (story crop).
// Full-bleed portrait under letterbox bars: REC + TAKEOVER up top,
// city + host above the bottom bar. Signal: the REC dot.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, palette, type CropName } from "../tokens";
import type { GuestData } from "../types";
import { RecDot } from "../parts";

const PAPER = "#f2f0e9";
const BAR = 150;

export function G3TakeoverSlate({ g, crop = "story" }: { g: GuestData; crop?: CropName }) {
  const p = palette("ink");
  const { w, h } = CROPS[crop];
  const inset = 80;
  const tagSize = Math.max(22, w * 0.024);
  const citySize = w * 0.115;
  const hostSize = w * 0.034;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const barRow: CSSProperties = {
    width: w - inset * 2,
    height: BAR,
    marginLeft: inset,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  };
  const tag: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: tagSize,
    letterSpacing: Math.round(tagSize * 0.14),
    color: PAPER,
    lineHeight: 1,
  };
  const tagDim: CSSProperties = { ...tag, color: p.muted };
  const city: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: citySize,
    lineHeight: 1,
    letterSpacing: Math.round(citySize * -0.02),
    color: PAPER,
  };
  const host: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: hostSize,
    letterSpacing: Math.round(hostSize * 0.12),
    color: PAPER,
    lineHeight: 1.3,
    marginTop: 18,
  };
  const storyRef = g.storyNumber ? `STORY ${g.storyNumber}` : g.status || "SOON";

  return (
    <div style={root}>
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
            backgroundColor: "#171919",
          }}
        >
          <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: w * 0.4, color: "#2a2b2a", lineHeight: 1 }}>
            {g.guestNumber}
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: Math.round(h * 0.3),
          background: "linear-gradient(180deg, rgba(5,6,6,0.65) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: w,
          height: Math.round(h * 0.45),
          background: "linear-gradient(0deg, rgba(5,6,6,0.92) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: BAR, backgroundColor: "#000" }}>
        <div style={barRow}>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 14 }}>
            <RecDot size={Math.max(10, Math.round(tagSize * 0.55))} />
            <div style={tag}>TAKEOVER</div>
          </div>
          <div style={tagDim}>{storyRef}</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          bottom: BAR + 72,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {g.cityName ? <div style={city}>{g.cityName}</div> : null}
        <div style={host}>HOSTED BY {g.name.toUpperCase()}</div>
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: w, height: BAR, backgroundColor: "#000" }}>
        <div style={barRow}>
          <div style={tag}>THE 40</div>
          <div style={tagDim}>GUEST {g.guestNumber}/40</div>
        </div>
      </div>
    </div>
  );
}
