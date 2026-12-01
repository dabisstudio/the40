// G-2 Split Frame — guest × city collab card.
// Left: the guest's world (portrait). Right: the THE 40 city still.
// A 2px paper hairline splits them; the shared question anchors the foot.
// Built for collab posts and remixes. Signal: the REC dot in the top bar.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNATURE_QUESTION as GUEST_QUESTION, palette, type CropName } from "../tokens";
import type { GuestData } from "../types";
import { RecDot } from "../parts";

const PAPER = "#f2f0e9";
const SOFT = "#d8d5cc";

function FallbackPanel({
  w,
  h,
  label,
  sub,
}: {
  w: number;
  h: number;
  label: string;
  sub: string;
}) {
  return (
    <div
      style={{
        width: w,
        height: h,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#171919",
      }}
    >
      <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: Math.min(w, h) * 0.3, color: "#2a2b2a", lineHeight: 1 }}>
        {label}
      </div>
      {sub ? (
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 18, letterSpacing: 2, color: "#6f6e66", marginTop: 12 }}>
          {sub}
        </div>
      ) : null}
    </div>
  );
}

function G2Row({ g, w, h }: { g: GuestData; w: number; h: number }) {
  const p = palette("ink");
  const inset = 48;
  const ks = Math.max(15, w * 0.016);
  const qs = Math.min(w * 0.028, h * 0.055);
  const half = Math.round(w / 2);

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "row",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const topTag: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.14),
    color: PAPER,
    lineHeight: 1,
  };
  const question: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: qs,
    letterSpacing: Math.round(qs * 0.08),
    color: PAPER,
    lineHeight: 1.2,
    textAlign: "center",
  };
  const sub: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: Math.round(qs * 0.58),
    letterSpacing: Math.round(qs * 0.1),
    color: SOFT,
    lineHeight: 1.2,
    textAlign: "center",
    marginTop: 10,
  };

  return (
    <div style={root}>
      {g.portrait ? (
        <img src={g.portrait} alt="" style={{ width: half, height: h, objectFit: "cover" }} />
      ) : (
        <FallbackPanel w={half} h={h} label={g.guestNumber} sub="PORTRAIT SOON" />
      )}
      {g.cityStill ? (
        <img src={g.cityStill} alt="" style={{ width: w - half, height: h, objectFit: "cover" }} />
      ) : (
        <FallbackPanel w={w - half} h={h} label={g.cityNumber} sub="STILL SOON" />
      )}
      <div style={{ position: "absolute", left: half - 1, top: 0, width: 2, height: h, backgroundColor: PAPER }} />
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
          height: Math.round(h * 0.36),
          background: "linear-gradient(0deg, rgba(5,6,6,0.92) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          top: inset,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RecDot size={Math.max(8, Math.round(ks * 0.55))} />
          <div style={topTag}>GUEST {g.guestNumber}/40</div>
        </div>
        <div style={topTag}>THE 40</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          bottom: inset,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={question}>{GUEST_QUESTION.toUpperCase()}</div>
        <div style={sub}>
          {g.short}
          {g.cityName ? ` × ${g.cityName.toUpperCase()}` : ""}
        </div>
      </div>
    </div>
  );
}

function G2Column({ g, w, h }: { g: GuestData; w: number; h: number }) {
  const p = palette("ink");
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const ks = w * 0.026;
  const qs = w * 0.042;
  const half = Math.round(h / 2);

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const topTag: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.14),
    color: PAPER,
    lineHeight: 1,
  };
  const question: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: qs,
    letterSpacing: Math.round(qs * 0.08),
    color: PAPER,
    lineHeight: 1.25,
    textAlign: "center",
  };
  const sub: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: Math.round(qs * 0.58),
    letterSpacing: Math.round(qs * 0.1),
    color: SOFT,
    lineHeight: 1.2,
    textAlign: "center",
    marginTop: 12,
  };

  return (
    <div style={root}>
      {g.portrait ? (
        <img src={g.portrait} alt="" style={{ width: w, height: half, objectFit: "cover" }} />
      ) : (
        <FallbackPanel w={w} h={half} label={g.guestNumber} sub="PORTRAIT SOON" />
      )}
      {g.cityStill ? (
        <img src={g.cityStill} alt="" style={{ width: w, height: h - half, objectFit: "cover" }} />
      ) : (
        <FallbackPanel w={w} h={h - half} label={g.cityNumber} sub="STILL SOON" />
      )}
      <div style={{ position: "absolute", left: 0, top: half - 1, width: w, height: 2, backgroundColor: PAPER }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: Math.round(h * 0.18),
          background: "linear-gradient(180deg, rgba(5,6,6,0.65) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: w,
          height: Math.round(h * 0.24),
          background: "linear-gradient(0deg, rgba(5,6,6,0.92) 0%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          top: h > 1600 ? 120 : 72,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 12 }}>
          <RecDot size={Math.max(8, Math.round(ks * 0.55))} />
          <div style={topTag}>GUEST {g.guestNumber}/40</div>
        </div>
        <div style={topTag}>THE 40</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: inset,
          right: inset,
          bottom: insetBottom,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={question}>{GUEST_QUESTION.toUpperCase()}</div>
        <div style={sub}>
          {g.short}
          {g.cityName ? ` × ${g.cityName.toUpperCase()}` : ""}
        </div>
      </div>
    </div>
  );
}

export function G2SplitFrame({ g, crop }: { g: GuestData; crop: CropName }) {
  const { w, h } = CROPS[crop];
  return h > w ? <G2Column g={g} w={w} h={h} /> : <G2Row g={g} w={w} h={h} />;
}
