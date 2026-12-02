// THE 40 — public paths for generated social art.
// Runtime-safe (pure strings, no fs): metadata wiring references these.

import type { Metadata } from "next";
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
  | "t10"
  | "ogs"
  | "ogp"
  | "ogc"
  | "oge";

export function socialImage(template: SocialTemplate, crop: CropName, slug: string): string {
  return `/social/${crop}/${template}-${slug}.png`;
}

/** Default share image for a story page (System 1 cinematic). */
export function storyOgImage(slug: string): string {
  return socialImage("ogs", "og", slug);
}

/** Default share image for a person page (System 2 portrait). */
export function personOgImage(slug: string): string {
  return socialImage("ogp", "og", slug);
}

/** Default share image for a city page (System 2 portrait). */
export function cityOgImage(slug: string): string {
  return socialImage("ogc", "og", slug);
}

/** Share image for an index/utility page (System 3 editorial). */
export function pageOgImage(key: string): string {
  return socialImage("oge", "og", key);
}

/** Metadata fragment wiring a page to its System 3 card (1200x630). */
export function pageShareMeta(key: string, alt: string): Pick<Metadata, "openGraph" | "twitter"> {
  const images = [{ url: pageOgImage(key), width: 1200, height: 630, alt }];
  return {
    openGraph: { images },
    twitter: { card: "summary_large_image", images },
  };
}

/** 15s vertical teaser MP4 for a story slug. */
export function teaserVideo(slug: string): string {
  return `/social/teaser/t15-${slug}.mp4`;
}
