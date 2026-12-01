// T-10 Audio Wave — audio teaser card (story-kind, ink).
// Deterministic seeded waveform (stable bytes across runs) with a signal
// playhead bar at the clip minute. Signal: the playhead bar ONLY — the
// kicker carries no REC dot and the receipt stays muted.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";
import { waveBases } from "../motion/wave";

function Waveform({
  seedKey,
  width,
  height,
  barColor,
  playheadAt,
}: {
  seedKey: string;
  width: number;
  height: number;
  barColor: string;
  playheadAt: number;
}) {
  const barW = Math.max(4, Math.round(width / 160));
  const gap = Math.max(3, Math.round(barW * 0.7));
  const count = Math.max(8, Math.floor(width / (barW + gap)));
  const bases = waveBases(seedKey, count);
  const playhead = Math.min(count - 1, Math.floor(count * playheadAt));
  const bars = Array.from({ length: count }, (_, i) => {
    const v = bases[i];
    const h = Math.max(barW, Math.round(height * v));
    const isHead = i === playhead;
    return (
      <div
        key={i}
        style={{
          width: barW,
          height: isHead ? height : h,
          backgroundColor: isHead ? SIGNAL : barColor,
          marginLeft: i === 0 ? 0 : gap,
          flexShrink: 0,
        }}
      />
    );
  });
  return (
    <div style={{ width, height, display: "flex", flexDirection: "row", alignItems: "center" }}>
      {bars}
    </div>
  );
}

export function T10AudioWave({
  d,
  crop,
  tone = "ink",
}: {
  d: CardData;
  crop: CropName;
  tone?: Tone;
}) {
  const p = palette(tone);
  const spec = CROPS[crop];
  const { w, h } = spec;
  const portrait = h > w;
  const ks = portrait ? w * 0.024 : Math.max(14, w * 0.015);
  const hs = portrait ? w * 0.068 : Math.min(w * 0.05, h * 0.085);
  const rs = portrait ? w * 0.022 : Math.max(13, w * 0.014);
  const plotH = Math.round(h * (portrait ? 0.2 : 0.3));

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
  const clipTag: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: ks,
    letterSpacing: Math.round(ks * 0.12),
    color: p.muted,
    lineHeight: 1,
  };
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.08,
    letterSpacing: Math.round(hs * -0.02),
    color: p.fg,
    ...clampLines(portrait ? 3 : 2),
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
      <div style={inner}>
        <div style={head}>
          <Kicker tone={tone} size={ks} rec={false}>
            THE 40 — AUDIO TEASER
          </Kicker>
          <div style={clipTag}>0:40 CLIP</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={hook}>{d.hook}</div>
          <div style={{ marginTop: Math.round(hs * 0.5) }}>
            <Waveform
              seedKey={`${d.slug}:wave`}
              width={w - spec.inset * 2}
              height={plotH}
              barColor={tone === "ink" ? "#d8d5cc" : "#55564f"}
              playheadAt={0.62}
            />
          </div>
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
            <div style={receipt}>
              {d.minuteMark ? `MIN ${d.minuteMark} · ` : ""}
              FULL 40 MIN — LINK IN BIO
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}
