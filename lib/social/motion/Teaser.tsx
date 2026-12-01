// THE 40 — teaser frame component (1080×1920 @ 24fps, 15s).
// Pure function of (data, frame): every scene with weight > 0 composites as
// an absolute layer. Motion is explicit value math (no transforms).

import type { CSSProperties, ReactNode } from "react";
import { MONO, SERIF, SIGNAL, SIGNATURE_QUESTION as GUEST_QUESTION, clampLines, palette } from "../tokens";
import type { CardData, GuestData } from "../types";
import { Bug, Hairline, Kicker, RecDot } from "../parts";
import { waveBases } from "./wave";
import { SCENES, clamp01, easeOutCubic, recOpacity, sceneLocal, sceneWeight } from "./timeline";
import { TEASER_H, TEASER_W } from "./timeline";

const INSET = 80;
const INSET_Y = 120;
const PAPER_FG = "#f2f0e9";

export interface TeaserData {
  d: CardData;
  g: GuestData | null;
}

function Layer({ weight, children }: { weight: number; children: ReactNode }) {
  if (weight <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: TEASER_W,
        height: TEASER_H,
        opacity: weight,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
}

function StaggerWords({
  text,
  t,
  t0,
  size,
  color,
  step = 0.11,
  fade = 0.3,
}: {
  text: string;
  t: number;
  t0: number;
  size: number;
  color: string;
  step?: number;
  fade?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}>
      {words.map((word, i) => (
        <div
          key={`${i}-${word}`}
          style={{
            fontFamily: SERIF,
            fontWeight: 500,
            fontSize: size,
            lineHeight: 1.08,
            letterSpacing: Math.round(size * -0.02),
            color,
            opacity: clamp01((t - (t0 + i * step)) / fade),
            marginRight: Math.round(size * 0.28),
          }}
        >
          {word}
        </div>
      ))}
    </div>
  );
}

function OpenerLayer({ d, t }: { d: CardData; t: number }) {
  const p = palette("ink");
  const barH = Math.round(150 * easeOutCubic(t / 0.6));
  const tag: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: 26,
    letterSpacing: 4,
    color: PAPER_FG,
    lineHeight: 1,
  };
  return (
    <div style={{ width: TEASER_W, height: TEASER_H, backgroundColor: p.bg, position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: TEASER_W, height: barH, backgroundColor: "#000" }}>
        <div
          style={{
            width: TEASER_W - INSET * 2,
            height: barH,
            marginLeft: INSET,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 14 }}>
            <div style={{ opacity: recOpacity(t) }}>
              <RecDot size={14} />
            </div>
            <div style={tag}>THE 40</div>
          </div>
          <div style={{ ...tag, color: p.muted }}>STORY {d.storyNumber}</div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: INSET,
          right: INSET,
          top: 0,
          height: TEASER_H,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 190,
            letterSpacing: -4,
            color: p.fg,
            lineHeight: 1,
          }}
        >
          {d.storyNumber}
        </div>
        {d.cityName ? (
          <div
            style={{
              fontFamily: SERIF,
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: 64,
              lineHeight: 1.1,
              color: p.fg,
              marginTop: 16,
            }}
          >
            {d.cityName}
          </div>
        ) : null}
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 400,
            fontSize: 22,
            letterSpacing: 3,
            color: p.muted,
            lineHeight: 1,
            marginTop: 28,
          }}
        >
          40 MINUTES · ONE QUESTION
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: TEASER_W, height: barH, backgroundColor: "#000" }}>
        <div
          style={{
            width: TEASER_W - INSET * 2,
            height: barH,
            marginLeft: INSET,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ ...tag, color: p.muted }}>{d.country ? d.country.toUpperCase() : "THE FIELD"}</div>
          <div style={tag}>40 MIN</div>
        </div>
      </div>
    </div>
  );
}

function HookLayer({ d, local }: { d: CardData; local: number }) {
  const p = palette("ink");
  const progress = clamp01(local / 3.5);
  const s = 1 + 0.09 * progress;
  const imgW = Math.round(TEASER_W * s);
  const imgH = Math.round(TEASER_H * s);
  const left = Math.round(-(imgW - TEASER_W) / 2 + 24 * progress);
  const top = Math.round(-(imgH - TEASER_H) / 2 - 16 * progress);
  const rs = 24;
  return (
    <div style={{ width: TEASER_W, height: TEASER_H, backgroundColor: p.bg, position: "relative" }}>
      {d.cover ? (
        <img
          src={d.cover}
          alt=""
          style={{ position: "absolute", left, top, width: imgW, height: imgH, objectFit: "cover" }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: TEASER_W,
          height: Math.round(TEASER_H * 0.62),
          background: "linear-gradient(0deg, rgba(5,6,6,0.94) 0%, rgba(5,6,6,0.45) 55%, rgba(5,6,6,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", left: INSET, top: INSET_Y }}>
        <Kicker tone="ink" size={28}>
          STORY {d.storyNumber}
          {d.cityName ? ` — ${d.cityName.toUpperCase()}` : ""}
        </Kicker>
      </div>
      <div style={{ position: "absolute", left: INSET, right: INSET, bottom: INSET_Y }}>
        <StaggerWords text={d.hook} t={local} t0={0.4} size={92} color={p.fg} />
        <div style={{ marginTop: 36 }}>
          <Hairline tone="ink" />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: rs,
              letterSpacing: 2,
              color: p.muted,
              lineHeight: 1,
            }}
          >
            MIN {d.minuteMark}
            {d.personShort ? ` · ${d.personShort}` : ""}
          </div>
          <Bug tone="ink" size={rs} />
        </div>
      </div>
    </div>
  );
}

function WaveLayer({
  d,
  frame,
  local,
}: {
  d: CardData;
  frame: number;
  local: number;
}) {
  const p = palette("ink");
  const plotW = TEASER_W - INSET * 2;
  const plotH = 430;
  const barW = 7;
  const gap = 5;
  const count = Math.floor(plotW / (barW + gap));
  const bases = waveBases(`${d.slug}:wave`, count);
  const env = clamp01(local / 0.8);
  const headIdx = Math.min(count - 1, Math.floor(count * clamp01(local / 3.8)));
  const rs = 24;
  const bars = bases.map((b, i) => {
    const shimmer = 0.72 + 0.28 * Math.sin(frame * 0.35 + i * 0.45);
    const hgt = i === headIdx ? plotH : Math.max(barW, Math.round(plotH * b * shimmer * env));
    return (
      <div
        key={i}
        style={{
          width: barW,
          height: hgt,
          backgroundColor: i === headIdx ? SIGNAL : "#d8d5cc",
          marginLeft: i === 0 ? 0 : gap,
          flexShrink: 0,
        }}
      />
    );
  });
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: 62,
    lineHeight: 1.08,
    letterSpacing: -1,
    color: p.fg,
    ...clampLines(2),
  } as CSSProperties;

  return (
    <div
      style={{
        width: TEASER_W,
        height: TEASER_H,
        backgroundColor: p.bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ width: plotW, marginTop: INSET_Y, marginLeft: INSET }}>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Kicker tone="ink" size={26} rec={false}>
            THE 40 — AUDIO TEASER
          </Kicker>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 26,
              letterSpacing: 3,
              color: p.muted,
              lineHeight: 1,
            }}
          >
            0:40 CLIP
          </div>
        </div>
      </div>
      <div
        style={{
          flex: 1,
          width: plotW,
          marginLeft: INSET,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={hook}>{d.hook}</div>
        <div style={{ width: plotW, height: plotH, marginTop: 70 }}>
          <div style={{ width: plotW, height: plotH, display: "flex", flexDirection: "row", alignItems: "center" }}>
            {bars}
          </div>
        </div>
      </div>
      <div style={{ width: plotW, marginLeft: INSET, marginBottom: INSET_Y }}>
        <Hairline tone="ink" />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: rs,
              letterSpacing: 2,
              color: p.muted,
              lineHeight: 1,
            }}
          >
            {d.minuteMark ? `MIN ${d.minuteMark} · ` : ""}FULL 40 MIN — LINK IN BIO
          </div>
          <Bug tone="ink" size={rs} />
        </div>
      </div>
    </div>
  );
}

function QuestionLayer({ d, g, local }: { d: CardData; g: GuestData | null; local: number }) {
  const p = palette("ink");
  const answer = g?.answer ?? d.hook;
  const qOp = clamp01(local / 0.5);
  const aOp = clamp01((local - 0.5) / 0.5);
  const sz = 150;
  return (
    <div
      style={{
        width: TEASER_W,
        height: TEASER_H,
        backgroundColor: p.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ opacity: qOp, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {g?.portrait ? (
          <div style={{ width: sz, height: sz, borderRadius: 999, overflow: "hidden" }}>
            <img src={g.portrait} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ) : null}
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: 3,
            color: p.muted,
            lineHeight: 1.3,
            textAlign: "center",
            marginTop: 36,
          }}
        >
          {GUEST_QUESTION.toUpperCase()}
        </div>
      </div>
      <div
        style={
          {
            opacity: aOp,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 76,
            lineHeight: 1.12,
            color: p.fg,
            textAlign: "center",
            marginTop: 28,
            marginLeft: INSET,
            marginRight: INSET,
            ...clampLines(5),
          } as CSSProperties
        }
      >
        “{answer}”
      </div>
      <div
        style={{
          opacity: aOp,
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: 22,
          letterSpacing: 2,
          color: p.muted,
          lineHeight: 1,
          marginTop: 44,
        }}
      >
        {d.personShort || g?.short || ""}
        {d.storyNumber ? ` · STORY ${d.storyNumber}` : ""}
      </div>
    </div>
  );
}

function EndcardLayer({ d }: { d: CardData }) {
  const p = palette("paper");
  const url = `THE40.CC/STORIES/${d.slug.toUpperCase()}`;
  const us = Math.min(30, Math.floor((TEASER_W - INSET * 2) / (url.length * 0.62)));
  return (
    <div
      style={{
        width: TEASER_W,
        height: TEASER_H,
        backgroundColor: p.bg,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          width: TEASER_W - INSET * 2,
          marginTop: INSET_Y,
          marginLeft: INSET,
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Kicker tone="paper" size={26} rec={false}>
          THE 40 — FULL STORY
        </Kicker>
        <Bug tone="paper" size={26} />
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 96,
            lineHeight: 1.1,
            color: p.fg,
            textAlign: "center",
          }}
        >
          Read the full story
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: us,
            letterSpacing: Math.round(us * 0.06),
            color: SIGNAL,
            lineHeight: 1.2,
            textAlign: "center",
            marginTop: 36,
          }}
        >
          {url}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 400,
            fontSize: 22,
            letterSpacing: 2,
            color: p.muted,
            lineHeight: 1,
            marginTop: 26,
          }}
        >
          LINK IN BIO · {d.storyNumber}/040
        </div>
      </div>
      <div style={{ width: TEASER_W - INSET * 2, marginLeft: INSET, marginBottom: INSET_Y }}>
        <Hairline tone="paper" />
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 16,
          }}
        >
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 400,
              fontSize: 24,
              letterSpacing: 2,
              color: p.muted,
              lineHeight: 1,
            }}
          >
            {d.cityName ? d.cityName.toUpperCase() : ""}
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: 2,
              color: p.fg,
              lineHeight: 1,
            }}
          >
            {d.storyNumber}/040
          </div>
        </div>
      </div>
    </div>
  );
}

export function TeaserFrame({
  d,
  g,
  frame,
  fps,
}: {
  d: CardData;
  g: GuestData | null;
  frame: number;
  fps: number;
}) {
  const t = frame / fps;
  const weights = SCENES.map((s, i) => sceneWeight(t, s, i === 0, i === SCENES.length - 1));
  const [wOpener, wHook, wWave, wQuestion, wEnd] = weights;
  return (
    <div style={{ width: TEASER_W, height: TEASER_H, backgroundColor: "#000", position: "relative" }}>
      <Layer weight={wOpener}>
        <OpenerLayer d={d} t={t} />
      </Layer>
      <Layer weight={wHook}>
        <HookLayer d={d} local={sceneLocal(t, SCENES[1])} />
      </Layer>
      <Layer weight={wWave}>
        <WaveLayer d={d} frame={frame} local={sceneLocal(t, SCENES[2])} />
      </Layer>
      <Layer weight={wQuestion}>
        <QuestionLayer d={d} g={g} local={sceneLocal(t, SCENES[3])} />
      </Layer>
      <Layer weight={wEnd}>
        <EndcardLayer d={d} />
      </Layer>
    </div>
  );
}
