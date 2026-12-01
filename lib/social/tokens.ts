// THE 40 — social card design tokens.
// Single source of truth for the PNG generator (lib/social) AND the Figma
// rebuild spec (docs/social-system.md). Figma style names mirror these
// identifiers exactly: Ink/Paper/Signal/Muted/Line, Display/Hook/Quote/Receipt.

export type CropName = "og" | "portrait" | "story" | "thumb" | "landscape";

export interface CropSpec {
  w: number;
  h: number;
  /** Horizontal safe inset. */
  inset: number;
  insetTop: number;
  insetBottom: number;
}

export const CROPS: Record<CropName, CropSpec> = {
  og: { w: 1200, h: 630, inset: 48, insetTop: 48, insetBottom: 48 },
  portrait: { w: 1080, h: 1350, inset: 72, insetTop: 72, insetBottom: 72 },
  story: { w: 1080, h: 1920, inset: 80, insetTop: 120, insetBottom: 120 },
  thumb: { w: 1280, h: 720, inset: 48, insetTop: 44, insetBottom: 44 },
  landscape: { w: 1600, h: 900, inset: 64, insetTop: 64, insetBottom: 64 },
};

export type Tone = "ink" | "paper";

export const INK = "#101111";
export const PAPER = "#f2f0e9";
/** The only accent. Exactly one signal element per asset. */
export const SIGNAL = "#e4572e";

export interface Palette {
  bg: string;
  fg: string;
  muted: string;
  faint: string;
  line: string;
  /** Opaque scrim stop (for gradients over photography). */
  scrimSolid: string;
  /** Mid scrim stop. */
  scrimMid: string;
  /** Transparent scrim stop. */
  scrimClear: string;
}

export function palette(tone: Tone): Palette {
  return tone === "ink"
    ? {
        bg: INK,
        fg: PAPER,
        muted: "#a5a397",
        faint: "#6f6e66",
        line: "rgba(242,240,233,0.22)",
        scrimSolid: "rgba(16,17,17,1)",
        scrimMid: "rgba(16,17,17,0.55)",
        scrimClear: "rgba(16,17,17,0)",
      }
    : {
        bg: PAPER,
        fg: INK,
        muted: "#55564f",
        faint: "#8a8a82",
        line: "rgba(16,17,17,0.18)",
        scrimSolid: "rgba(242,240,233,1)",
        scrimMid: "rgba(242,240,233,0.55)",
        scrimClear: "rgba(242,240,233,0)",
      };
}

/** Satori font family names — must match the loaded font buffers exactly. */
export const SERIF = "Fraunces";
export const MONO = "Space Mono";

/** The signature closing question every card, guest post, and film ends on. */
export const SIGNATURE_QUESTION = "What is worth your 40?";

/** Rule-of-thirds grid lines for a frame. Eye/target intersections are
 *  (vx[0],hy[0]) (vx[1],hy[0]) (vx[0],hy[1]) (vx[1],hy[1]). */
export function thirds(w: number, h: number): { vx: [number, number]; hy: [number, number] } {
  return { vx: [w / 3, (2 * w) / 3], hy: [h / 3, (2 * h) / 3] };
}

/**
 * Line-clamp for Satori text (display:-webkit-box + WebkitLineClamp).
 * Spread into a text style; keep fontSize/lineHeight on the same node.
 */
export function clampLines(lines: number): Record<string, string | number> {
  return {
    display: "-webkit-box",
    overflow: "hidden",
    WebkitLineClamp: lines,
    WebkitBoxOrient: "vertical",
  };
}
