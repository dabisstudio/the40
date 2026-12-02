// THE 40 — social card data model.
// CardData is the fully-resolved, render-ready input for every template:
// all copy decided, all images as data URIs ("" when unavailable).

export interface CardData {
  slug: string;
  /** Story number, e.g. "001". */
  storyNumber: string;
  storyTitle: string;
  /** On-image hook, <=7 words. */
  hook: string;
  standfirst: string;
  /** Lesson used by the T-03 receipt card. */
  lessonTitle: string;
  lessonBody: string;
  /** All lessons (T-09 carousel bodies, capped at 4 at render). */
  lessons: Array<{ title: string; body: string }>;
  cityName: string;
  cityNumber: string;
  country: string;
  /** e.g. "31.63°N — 7.99°W" ("" when unknown). */
  coordinates: string;
  /** e.g. "NOW SHOWING". */
  status: string;
  personName: string;
  /** e.g. "YASMINE F.". */
  personShort: string;
  personRole: string;
  /** Hook minute mark, e.g. "22:30". */
  minuteMark: string;
  /** Publish date ISO, e.g. "2026-02-12". */
  publishedAt: string;
  /** Film length in minutes, e.g. "40". */
  filmMinutes: string;
  chapterCount: number;
  lessonCount: number;
  questionCount: number;
  /** Cover art as data URI, or "" when unavailable. */
  cover: string;
  /** Portrait as data URI, or "" when unavailable. */
  portrait: string;
  /** Face-cropped 16:9 portrait variant for thumbnails (falls back to portrait). */
  portraitThumb: string;
  /** Optional focal point (0..1) from the Sanity hotspot. */
  focal?: { x: number; y: number };
}

export interface CardImages {
  cover: string;
  portrait: string;
  portraitThumb: string;
}

export interface GuestImages {
  portrait: string;
  portraitThumb: string;
  cityStill: string;
}

/** Render-ready city input for T-06 (passport) and T-07 (countdown). */
export interface CityData {
  slug: string;
  name: string;
  country: string;
  number: string;
  tagline: string;
  status: string;
  coordinates: string;
  /** Featured guest short name, e.g. "YASMINE F." ("" when unknown). */
  guestShort: string;
  still: string;
  /** Whole days from today (UTC) to launchDate; null when no date given. */
  daysOut: number | null;
  /** Launch date ISO ("" when none). */
  launchDate: string;
}

/** One slide of a T-09 carousel. */
export interface CarouselSlide {
  index: number;
  total: number;
  kind: "opener" | "body" | "cta";
  lessonTitle: string;
  lessonBody: string;
  lessonNo: number;
}

/**
 * Render-ready guest input for the G-1…G-4 collab kit. Guest numbering
 * follows the city (one guest per city): guestNumber "03" → "GUEST 03/40".
 */
/**
 * Normalized portrait input for OG System 2: one layout language fed by
 * guest data (person pages) or city data (city pages).
 */
export interface PortraitData {
  slug: string;
  /** e.g. "GUEST 03/40" or "CITY 03 — SENEGAL". */
  kicker: string;
  name: string;
  /** Role (guest) or country line (city). */
  sub: string;
  /** Answer (guest) or tagline (city). */
  body: string;
  /** Footer receipt, e.g. "DAKAR · 40 MIN". */
  receipt: string;
  /** Portrait or still as data URI, or "" for typographic fallback. */
  image: string;
  focal?: { x: number; y: number };
  /** Render body as a pull-quote (guest answers). False for taglines. */
  quote: boolean;
}

/** Render-ready editorial input for OG System 3 (page/index cards). */
export interface PageData {
  key: string;
  kicker: string;
  title: string;
  standfirst: string;
  receipt: string;
}

export interface GuestData {
  slug: string;
  guestNumber: string;
  name: string;
  short: string;
  role: string;
  /** The guest's answer to "What is worth your 40?" */
  answer: string;
  cityName: string;
  cityNumber: string;
  country: string;
  status: string;
  storyNumber: string;
  storySlug: string;
  storyTitle: string;
  minuteMark: string;
  portrait: string;
  portraitThumb: string;
  cityStill: string;
  focal?: { x: number; y: number };
}
