// T-05 Field Log — logbook card (story-kind, paper).
// Mono date header, serif log line, small still, filed-from receipt.
// Raw and filed, not marketed. Signal element: the log date.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline } from "../parts";
import { formatLogDate } from "../adapters";

function T05Row({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const insetTop = w >= 1500 ? 64 : 48;
  const insetBottom = w >= 1500 ? 64 : 48;
  const stillW = Math.round(w * 0.3);
  const gap = Math.round(w * 0.03);
  const ks = Math.max(14, w * 0.015);
  const hs = Math.min(w * 0.042, h * 0.075);
  const rs = Math.max(13, w * 0.014);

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
    width: w - stillW - gap - inset * 2,
    height: h - insetTop - insetBottom,
    marginTop: insetTop,
    marginLeft: inset,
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
    letterSpacing: Math.round(ks * 0.12),
    color: p.muted,
    lineHeight: 1,
  };
  const date: CSSProperties = { ...headText, color: SIGNAL };
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.1,
    letterSpacing: Math.round(hs * -0.02),
    color: p.fg,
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
      <div style={content}>
        <div style={head}>
          <div style={headText}>FIELD LOG — {d.storyNumber}/040</div>
          <div style={date}>{formatLogDate(d.publishedAt)}</div>
        </div>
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
              FILED FROM {d.cityName ? d.cityName.toUpperCase() : "THE FIELD"}
              {d.coordinates ? ` — ${d.coordinates}` : ""}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
      <div style={{ width: gap, flexShrink: 0 }} />
      <div style={{ width: stillW, height: h, flexShrink: 0, position: "relative" }}>
        {d.cover ? (
          <img src={d.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", backgroundColor: tone === "paper" ? "#e9e5da" : "#171919" }} />
        )}
      </div>
    </div>
  );
}

function T05Column({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const topGap = 16;
  const imgH = Math.round(h * 0.4);
  const ks = w * 0.026;
  const hs = w * 0.075;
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
    letterSpacing: Math.round(ks * 0.12),
    color: p.muted,
    lineHeight: 1,
  };
  const date: CSSProperties = { ...headText, color: SIGNAL };
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.1,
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
      <div style={{ width: w, height: imgH, position: "relative" }}>
        {d.cover ? (
          <img src={d.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", backgroundColor: tone === "paper" ? "#e9e5da" : "#171919" }} />
        )}
      </div>
      <div style={content}>
        <div style={head}>
          <div style={headText}>FIELD LOG — {d.storyNumber}/040</div>
          <div style={date}>{formatLogDate(d.publishedAt)}</div>
        </div>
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
              FILED FROM {d.cityName ? d.cityName.toUpperCase() : "THE FIELD"}
              {d.coordinates ? ` — ${d.coordinates}` : ""}
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function T05FieldLog({
  d,
  crop,
  tone = "paper",
}: {
  d: CardData;
  crop: CropName;
  tone?: Tone;
}) {
  const { w, h } = CROPS[crop];
  return h > w ? (
    <T05Column d={d} w={w} h={h} tone={tone} />
  ) : (
    <T05Row d={d} w={w} h={h} tone={tone} />
  );
}
