// T-09 Carousel — swipeable lesson set (story-kind, portrait only).
// Slide 1: hook opener. Middle slides: one lesson each (max 4).
// Last slide: CTA to the full story. Tones alternate ink/paper.
// Signal per slide: the REC dot (opener/bodies) or the URL (CTA, Signal).

import type { CSSProperties } from "react";
import { CROPS, MONO, SERIF, SIGNAL, clampLines, palette, type CropName, type Tone } from "../tokens";
import type { CardData, CarouselSlide } from "../types";
import { Bug, Hairline, Kicker } from "../parts";

export function buildSlides(d: CardData): CarouselSlide[] {
  const bodies = d.lessons.slice(0, 4);
  const total = bodies.length + 2;
  return [
    { index: 0, total, kind: "opener", lessonTitle: "", lessonBody: "", lessonNo: 0 },
    ...bodies.map((l, i) => ({
      index: i + 1,
      total,
      kind: "body" as const,
      lessonTitle: l.title,
      lessonBody: l.body,
      lessonNo: i + 1,
    })),
    { index: total - 1, total, kind: "cta", lessonTitle: "", lessonBody: "", lessonNo: 0 },
  ];
}

function slideTone(slide: CarouselSlide): Tone {
  if (slide.kind === "cta") return "paper";
  return slide.index % 2 === 0 ? "ink" : "paper";
}

function OpenerBody({ d, w }: { d: CardData; w: number }) {
  const p = palette("ink");
  const hs = w * 0.095;
  const hook = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: hs,
    lineHeight: 1.06,
    letterSpacing: Math.round(hs * -0.02),
    color: p.fg,
    ...clampLines(3),
  } as CSSProperties;
  return <div style={hook}>{d.hook}</div>;
}

function LessonBody({ slide, w, tone }: { slide: CarouselSlide; w: number; tone: Tone }) {
  const p = palette(tone);
  const ts = w * 0.075;
  const bs = ts * 0.44;
  const title = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: ts,
    lineHeight: 1.08,
    letterSpacing: Math.round(ts * -0.02),
    color: p.fg,
    ...clampLines(3),
  } as CSSProperties;
  const body = {
    fontFamily: SERIF,
    fontWeight: 500,
    fontSize: bs,
    lineHeight: 1.5,
    color: p.muted,
    marginTop: Math.round(ts * 0.35),
    ...clampLines(6),
  } as CSSProperties;
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={title}>{slide.lessonTitle}</div>
      {slide.lessonBody ? <div style={body}>{slide.lessonBody}</div> : null}
    </div>
  );
}

function CtaBody({ d, w }: { d: CardData; w: number }) {
  const p = palette("paper");
  const inset = 72;
  const url = `THE40.CC/STORIES/${d.slug.toUpperCase()}`;
  const us = Math.min(30, Math.floor((w - inset * 2) / (url.length * 0.62)));
  const hs = w * 0.085;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
      }}
    >
      <div
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontWeight: 500,
          fontSize: hs,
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
          marginTop: 28,
        }}
      >
        {url}
      </div>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 400,
          fontSize: 20,
          letterSpacing: 2,
          color: p.muted,
          lineHeight: 1,
          marginTop: 20,
          textAlign: "center",
        }}
      >
        LINK IN BIO · {d.storyNumber}/040
      </div>
    </div>
  );
}

export function T09Slide({
  d,
  slide,
  crop = "portrait",
}: {
  d: CardData;
  slide: CarouselSlide;
  crop?: CropName;
}) {
  const tone = slideTone(slide);
  const p = palette(tone);
  const spec = CROPS[crop];
  const { w, h } = spec;
  const ks = w * 0.024;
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
  const foot: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: rs,
    letterSpacing: Math.round(rs * 0.1),
    color: slide.kind === "cta" ? p.muted : p.fg,
    lineHeight: 1,
  };
  const kickerText =
    slide.kind === "opener"
      ? `STORY ${d.storyNumber}${d.cityName ? ` — ${d.cityName.toUpperCase()}` : ""}`
      : slide.kind === "body"
        ? `LESSON ${slide.lessonNo}`
        : "THE 40 — FULL STORY";

  return (
    <div style={root}>
      <div style={inner}>
        <div style={head}>
          <Kicker tone={tone} size={ks} rec={slide.kind !== "cta"}>
            {kickerText}
          </Kicker>
          <Bug tone={tone} size={ks} />
        </div>
        {slide.kind === "opener" ? (
          <OpenerBody d={d} w={w} />
        ) : slide.kind === "body" ? (
          <LessonBody slide={slide} w={w} tone={tone} />
        ) : (
          <CtaBody d={d} w={w} />
        )}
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
            <div style={foot}>
              {slide.index + 1} / {slide.total}
            </div>
            <div style={foot}>{slide.kind === "cta" ? (d.cityName || "").toUpperCase() : "SWIPE ›"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
