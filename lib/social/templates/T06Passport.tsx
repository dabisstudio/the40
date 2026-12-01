// T-06 City Passport — city stamp card (city-kind, ink).
// Photo still ~3/5, official stamp block with number, name, coordinates,
// status pill. Signal element: the giant city number.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, palette, type CropName, type Tone } from "../tokens";
import type { CityData } from "../types";

function T06Row({ c, w, h, tone }: { c: CityData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const insetY = w >= 1500 ? 64 : 48;
  const stillW = Math.round(w * 0.62);
  const gap = Math.round(w * 0.02);
  const pad = 28;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "row",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const stillBox: CSSProperties = { width: stillW, height: h, flexShrink: 0, position: "relative" };
  const stampOuter: CSSProperties = {
    width: w - stillW - gap - inset,
    height: h - insetY * 2,
    marginTop: insetY,
    marginLeft: gap,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: p.line,
  };
  const inner: CSSProperties = {
    width: w - stillW - gap - inset - pad * 2,
    height: h - insetY * 2 - pad * 2,
    marginTop: pad,
    marginLeft: pad,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const kicker: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 15,
    letterSpacing: 2,
    color: p.muted,
    lineHeight: 1,
  };
  const numberStyle: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 104,
    letterSpacing: -2,
    color: SIGNAL,
    lineHeight: 1,
  };
  const name: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: 34,
    lineHeight: 1.1,
    color: p.fg,
    marginTop: 6,
  };
  const coords: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: 14,
    letterSpacing: 1,
    color: p.muted,
    lineHeight: 1.4,
    marginTop: 10,
  };
  const pill: CSSProperties = {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: p.fg,
    borderRadius: 999,
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 16,
    paddingRight: 16,
  };
  const pillText: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 14,
    letterSpacing: 2,
    color: p.fg,
    lineHeight: 1,
  };
  const guest: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: 13,
    letterSpacing: 1,
    color: p.muted,
    lineHeight: 1,
    marginTop: 12,
  };

  return (
    <div style={root}>
      <div style={stillBox}>
        {c.still ? (
          <img src={c.still} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", backgroundColor: "#171919" }} />
        )}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: Math.round(stillW * 0.25),
            height: h,
            background: `linear-gradient(270deg, ${p.scrimSolid} 0%, ${p.scrimClear} 100%)`,
          }}
        />
      </div>
      <div style={stampOuter}>
        <div style={inner}>
          <div style={kicker}>CITY PASSPORT</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={numberStyle}>{c.number}</div>
            <div style={name}>{c.name}</div>
            {c.coordinates ? <div style={coords}>{c.coordinates}</div> : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {c.status ? (
              <div style={pill}>
                <div style={pillText}>{c.status}</div>
              </div>
            ) : null}
            {c.guestShort ? <div style={guest}>FEATURING {c.guestShort}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function T06Column({ c, w, h, tone }: { c: CityData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const topGap = 16;
  const imgH = Math.round(h * 0.54);
  const pad = 40;

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  const stampOuter: CSSProperties = {
    width: w - inset * 2,
    height: h - imgH - topGap - insetBottom,
    marginTop: topGap,
    marginLeft: inset,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: p.line,
  };
  const inner: CSSProperties = {
    width: w - inset * 2 - pad * 2,
    height: h - imgH - topGap - insetBottom - pad * 2,
    marginTop: pad,
    marginLeft: pad,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const kicker: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 24,
    letterSpacing: 3,
    color: p.muted,
    lineHeight: 1,
  };
  const numberStyle: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 150,
    letterSpacing: -3,
    color: SIGNAL,
    lineHeight: 1,
  };
  const name: CSSProperties = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: 46,
    lineHeight: 1.1,
    color: p.fg,
  };
  const coords: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: 20,
    letterSpacing: 2,
    color: p.muted,
    lineHeight: 1.4,
    marginTop: 12,
  };
  const pill: CSSProperties = {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: p.fg,
    borderRadius: 999,
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 24,
    paddingRight: 24,
  };
  const pillText: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 20,
    letterSpacing: 2,
    color: p.fg,
    lineHeight: 1,
  };
  const guest: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: 19,
    letterSpacing: 2,
    color: p.muted,
    lineHeight: 1,
  };

  return (
    <div style={root}>
      <div style={{ width: w, height: imgH, position: "relative" }}>
        {c.still ? (
          <img src={c.still} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", backgroundColor: "#171919" }} />
        )}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: w,
            height: Math.round(imgH * 0.3),
            background: `linear-gradient(0deg, ${p.scrimSolid} 0%, ${p.scrimClear} 100%)`,
          }}
        />
      </div>
      <div style={stampOuter}>
        <div style={inner}>
          <div style={kicker}>CITY PASSPORT</div>
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
            <div style={numberStyle}>{c.number}</div>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 28 }}>
              <div style={name}>{c.name}</div>
              {c.coordinates ? <div style={coords}>{c.coordinates}</div> : null}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {c.status ? (
              <div style={pill}>
                <div style={pillText}>{c.status}</div>
              </div>
            ) : (
              <div />
            )}
            {c.guestShort ? <div style={guest}>FEATURING {c.guestShort}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function T06Passport({
  c,
  crop,
  tone = "ink",
}: {
  c: CityData;
  crop: CropName;
  tone?: Tone;
}) {
  const { w, h } = CROPS[crop];
  return h > w ? (
    <T06Column c={c} w={w} h={h} tone={tone} />
  ) : (
    <T06Row c={c} w={w} h={h} tone={tone} />
  );
}
