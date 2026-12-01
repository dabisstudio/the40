// THE 40 — shared social-card primitives.
// Satori-safe: no textTransform (uppercase in JS), no shadows, no webfonts.

import type { CSSProperties, ReactNode } from "react";
import { MONO, SIGNAL, palette, type Tone } from "./tokens";

export function RecDot({ size }: { size: number }) {
  const s: CSSProperties = {
    width: size,
    height: size,
    borderRadius: 999,
    backgroundColor: SIGNAL,
    flexShrink: 0,
  };
  return <div style={s} />;
}

export function Kicker({
  tone,
  size,
  rec = true,
  color,
  children,
}: {
  tone: Tone;
  size: number;
  rec?: boolean;
  color?: string;
  children: ReactNode;
}) {
  const p = palette(tone);
  const row: CSSProperties = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: Math.round(size * 0.6),
  };
  const text: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: size,
    letterSpacing: Math.round(size * 0.14),
    color: color ?? p.muted,
    lineHeight: 1,
  };
  return (
    <div style={row}>
      {rec ? <RecDot size={Math.max(8, Math.round(size * 0.55))} /> : null}
      <div style={text}>{children}</div>
    </div>
  );
}

export function Bug({ tone, size }: { tone: Tone; size: number }) {
  const p = palette(tone);
  const s: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 700,
    fontSize: size,
    letterSpacing: Math.round(size * 0.12),
    color: p.fg,
    lineHeight: 1,
  };
  return <div style={s}>THE 40</div>;
}

export function Hairline({ tone }: { tone: Tone }) {
  const p = palette(tone);
  return <div style={{ height: 1, backgroundColor: p.line }} />;
}

export function MonoLine({
  tone,
  size,
  color,
  children,
}: {
  tone: Tone;
  size: number;
  color?: string;
  children: ReactNode;
}) {
  const p = palette(tone);
  const s: CSSProperties = {
    fontFamily: MONO,
    fontWeight: 400,
    fontSize: size,
    letterSpacing: Math.round(size * 0.1),
    color: color ?? p.muted,
    lineHeight: 1.4,
  };
  return <div style={s}>{children}</div>;
}
