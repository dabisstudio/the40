// THE 40 — public paths for generated social art.
// Runtime-safe (pure strings, no fs): metadata wiring references these.

import type { CropName } from "./tokens";

export type SocialTemplate =
  | "t01"
  | "t02"
  | "t03"
  | "thumba"
  | "g1"
  | "g2"
  | "g3"
  | "g4"
  | "t04"
  | "t05"
  | "t06"
  | "t07"
  | "t08"
  | "t09"
  | "t10";

export function socialImage(template: SocialTemplate, crop: CropName, slug: string): string {
  return `/social/${crop}/${template}-${slug}.png`;
}

/** Default share image for a story page (T-01 OG crop). */
export function storyOgImage(slug: string): string {
  return socialImage("t01", "og", slug);
}

/** Default share image for a person page (G-1 OG crop). */
export function personOgImage(slug: string): string {
  return socialImage("g1", "og", slug);
}

/** Default share image for a city page (T-06 OG crop). */
export function cityOgImage(slug: string): string {
  return socialImage("t06", "og", slug);
}

/** 15s vertical teaser MP4 for a story slug. */
export function teaserVideo(slug: string): string {
  return `/social/teaser/t15-${slug}.mp4`;
}
