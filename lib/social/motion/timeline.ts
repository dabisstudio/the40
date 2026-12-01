// THE 40 — teaser timeline: 15s vertical proof (1080×1920 @ 24fps).
// Five scenes with 0.5s crossfades; the frame component composites every
// scene with weight > 0 as an absolute layer.

export const TEASER_SECONDS = 15;
export const TEASER_FPS = 24;
export const TEASER_W = 1080;
export const TEASER_H = 1920;

export type SceneId = "opener" | "hook" | "wave" | "question" | "endcard";

export interface SceneDef {
  id: SceneId;
  start: number;
  end: number;
}

export const SCENES: SceneDef[] = [
  { id: "opener", start: 0, end: 2.5 },
  { id: "hook", start: 2.5, end: 6 },
  { id: "wave", start: 6, end: 10 },
  { id: "question", start: 10, end: 12.5 },
  { id: "endcard", start: 12.5, end: 15 },
];

/** Crossfade seconds shared at each scene boundary. */
export const XFADE = 0.5;

export function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Scene opacity: fades in over the shared crossfade (first scene fades up
 * from black instead), holds, fades out over the next crossfade. The last
 * scene holds to the final frame.
 */
export function sceneWeight(t: number, s: SceneDef, first: boolean, last: boolean): number {
  const fin = first ? clamp01(t / 0.6) : clamp01((t - (s.start - XFADE)) / XFADE);
  if (last) return fin;
  const fout = 1 - clamp01((t - (s.end - XFADE)) / XFADE);
  return Math.min(fin, fout);
}

/** Local scene time in seconds (0 at scene start). */
export function sceneLocal(t: number, s: SceneDef): number {
  return Math.max(0, t - s.start);
}

/** REC blink: full for ~60% of each 1.6s cycle, dim otherwise. */
export function recOpacity(t: number): number {
  return t % 1.6 < 1.0 ? 1 : 0.15;
}
