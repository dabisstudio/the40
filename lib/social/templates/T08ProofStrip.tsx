// T-08 Proof Strip — story-in-numbers card (story-kind, ink).
// Four derived stats: film length, chapters, lessons, questions.
// Row of four on landscape, stacked ledger on tall crops.
// Signal element: the REC dot in the kicker.

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

interface Stat {
  value: string;
  label: string;
}

function statsFor(d: CardData): Stat[] {
  return [
    { value: d.filmMinutes, label: "MINUTES" },
    { value: String(d.chapterCount).padStart(2, "0"), label: "CHAPTERS" },
    { value: String(d.lessonCount).padStart(2, "0"), label: "LESSONS" },
    { value: String(d.questionCount).padStart(2, "0"), label: "QUESTIONS" },
  ];
}

function StatCell({
  stat,
  tone,
  valueSize,
  labelSize,
}: {
  stat: Stat;
  tone: Tone;
  valueSize: number;
  labelSize: number;
}) {
  const p = palette(tone);
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: valueSize,
          letterSpacing: Math.round(valueSize * -0.02),
          color: p.fg,
          lineHeight: 1,
        }}
      >
        {stat.value}
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: labelSize,
          letterSpacing: Math.round(labelSize * 0.14),
          color: p.muted,
          lineHeight: 1,
          marginTop: Math.round(valueSize * 0.12),
        }}
      >
        {stat.label}
      </div>
    </div>
  );
}

function T08Row({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1500 ? 64 : 48;
  const ks = Math.max(15, w * 0.016);
  const vs = Math.min(w * 0.075, h * 0.16);
  const ls = Math.max(12, vs * 0.22);
  const ts = Math.max(16, w * 0.02);
  const rs = Math.max(13, w * 0.014);
  const stats = statsFor(d);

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
    width: w - inset * 2,
    height: h - inset * 2,
    marginTop: inset,
    marginLeft: inset,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  };
  const title = {
    fontFamily: SERIF,
    fontStyle: "italic",
    fontWeight: 500,
    fontSize: ts,
    lineHeight: 1.2,
    color: p.muted,
    marginTop: 10,
    ...clampLines(1),
  } as CSSProperties;

  return (
    <div style={root}>
      <div style={inner}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Kicker tone={tone} size={ks}>
            THE 40 — STORY IN NUMBERS
          </Kicker>
          <div style={title}>
            {d.storyTitle} — {d.storyNumber}/040
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          {stats.map((s, i) => (
            <div
              key={s.label}
              style={{
                display: "flex",
                flexDirection: "row",
                flex: 1,
                borderLeftWidth: i === 0 ? 0 : 1,
                borderLeftStyle: "solid",
                borderLeftColor: p.line,
                // Margin, not padding: free space accounts for margins before
                // flex distribution; padding would overflow (content-box).
                marginLeft: i === 0 ? 0 : 28,
              }}
            >
              <StatCell stat={s} tone={tone} valueSize={vs} labelSize={ls} />
            </div>
          ))}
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
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 400,
                fontSize: rs,
                letterSpacing: Math.round(rs * 0.1),
                color: p.muted,
                lineHeight: 1,
              }}
            >
              {d.cityName ? `${d.cityName.toUpperCase()} · ` : ""}EVERY NUMBER VERIFIED
            </div>
            <Bug tone={tone} size={rs} />
          </div>
        </div>
      </div>
    </div>
  );
}

function T08Column({ d, w, h, tone }: { d: CardData; w: number; h: number; tone: Tone }) {
  const p = palette(tone);
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const ks = w * 0.026;
  const vs = w * 0.11;
  const ls = vs * 0.22;
  const ts = w * 0.032;
  const rs = w * 0.022;
  const stats = statsFor(d);

  const root: CSSProperties = {
    width: w,
    height: h,
    display: "flex",
    flexDirection: "column",
    backgroundColor: p.bg,
    position: "relative",
    overflow: "hidden",
  };
  // Header block + ledger rows + footer, margins only (content-box rule).
  // ledger margins (32 + 24) and 1px row dividers are subtracted so the
  // footer lands exactly on the bottom inset.
  const headH = Math.round(ks + 10 + ts * 1.2);
  const footH = Math.round(1 + 14 + rs * 1.4);
  const ledgerH = h - inset - insetBottom - headH - footH - 56 - stats.length;
  const rowH = Math.floor(ledgerH / stats.length);

  return (
    <div style={root}>
      <div style={{ width: w - inset * 2, marginTop: inset, marginLeft: inset }}>
        <Kicker tone={tone} size={ks}>
          THE 40 — STORY IN NUMBERS
        </Kicker>
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: ts,
            lineHeight: 1.2,
            color: p.muted,
            marginTop: 10,
          }}
        >
          {d.storyTitle} — {d.storyNumber}/040
        </div>
      </div>
      <div style={{ width: w - inset * 2, marginLeft: inset, marginTop: 32 }}>
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{
              height: rowH,
              display: "flex",
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              borderTopWidth: 1,
              borderTopStyle: "solid",
              borderTopColor: p.line,
              borderBottomWidth: i === stats.length - 1 ? 1 : 0,
              borderBottomStyle: "solid",
              borderBottomColor: p.line,
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 400,
                fontSize: ls,
                letterSpacing: Math.round(ls * 0.14),
                color: p.muted,
                lineHeight: 1,
              }}
            >
              {s.label}
            </div>
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: vs,
                letterSpacing: Math.round(vs * -0.02),
                color: p.fg,
                lineHeight: 1,
              }}
            >
              {s.value}
            </div>
          </div>
        ))}
      </div>
      <div style={{ width: w - inset * 2, marginLeft: inset, marginTop: 24 }}>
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
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: rs,
              letterSpacing: Math.round(rs * 0.1),
              color: p.muted,
              lineHeight: 1,
            }}
          >
            {d.cityName ? `${d.cityName.toUpperCase()} · ` : ""}EVERY NUMBER VERIFIED
          </div>
          <Bug tone={tone} size={rs} />
        </div>
      </div>
    </div>
  );
}

export function T08ProofStrip({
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
    <T08Column d={d} w={w} h={h} tone={tone} />
  ) : (
    <T08Row d={d} w={w} h={h} tone={tone} />
  );
}
