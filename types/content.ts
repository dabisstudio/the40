// THE 40 editorial content model.
// All sample content built on these types is illustrative placeholder copy —
// never claims about real people.

export interface City {
  slug: string;
  name: string;
  country: string;
  number: string; // e.g. "01"
  image: string;
  tagline: string;
  /** Publication status for the atlas (menu flags, globe fill). */
  status: "now-showing" | "in-production" | "coming-soon";
  /** Real-world map position for the atlas globe. */
  coordinates: { lat: number; lon: number };
  /** IANA timezone for the city's live clock, e.g. "Africa/Dakar". */
  timezone: string;
  /** Premiere moment ISO, e.g. "2026-12-19T12:00:00Z". Drives the living countdown. */
  premiereAt?: string;
  /** About narrative paragraphs (Sanity overview blocks, flattened). */
  overview?: string[];
  /** Practical tips ("know before you go"). */
  practicalInfo?: string[];
  /** Source links with labels. */
  sources?: CitySource[];
}

export interface CitySource {
  label: string;
  url: string;
}

export interface Person {
  slug: string;
  name: string;
  role: string;
  citySlug: string;
  portrait: string;
  /** Optional Sanity hotspot focal point (0..1) for face-aware crops. */
  portraitHotspot?: { x: number; y: number };
  /** Short editorial intro shown on the person card. */
  intro: string;
  /** Illustrative placeholder quote — not attributed to a real person. */
  quote: string;
}

export interface Episode {
  id: string;
  title: string;
  /** Display duration, e.g. "40 min". */
  duration: string;
  /** Placeholder video URL; empty string means "coming soon". */
  videoUrl: string;
  chapters: { time: string; title: string }[];
}

export interface StoryChapter {
  heading: string;
  paragraphs: string[];
}

export interface Lesson {
  title: string;
  body: string;
}

export interface Question {
  text: string;
  /** The signature closing question, e.g. "What is worth your 40?" */
  signature?: boolean;
}

export interface JournalPost {
  slug: string;
  title: string;
  standfirst: string;
  cover: string;
  publishedAt: string; // ISO date
  readingMinutes: number;
  /** Illustrative placeholder paragraphs. */
  body: string[];
}

export interface Experiment {
  slug: string;
  number: string; // e.g. "E01"
  title: string;
  /** One-line illustrative premise. */
  premise: string;
  body: string[];
  status: "ongoing" | "complete";
}

export interface Credit {
  role: string;
  name: string;
}

export interface Story {
  slug: string;
  number: string; // e.g. "001"
  title: string;
  standfirst: string;
  /** Film credits (role + name), rendered under the player. */
  credits?: Credit[];
  /** Optional on-image social hook (<=7 words). Falls back to title/standfirst. */
  socialHook?: string;
  /** Optional hook minute mark, e.g. "22:30". Falls back to a mid-film chapter. */
  hookMinute?: string;
  cover: string;
  citySlug: string;
  personSlug: string;
  episode: Episode;
  chapters: StoryChapter[];
  lessons: Lesson[];
  questions: Question[];
  publishedAt: string; // ISO date
  readingMinutes: number;
}
