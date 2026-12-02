// THE 40 — Story/City/Person → CardData adapter.
// Pure copy decisions: hooks, receipts, fallbacks. Image bytes are resolved
// by the export script and passed in (never fetched here).

import type { City, Person, Story } from "@/types/content";
import type { CardData, CardImages, CityData, GuestData, GuestImages, PortraitData } from "./types";

export function formatCoordinates(lat: number, lon: number): string {
  const la = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"}`;
  const lo = `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
  return `${la} — ${lo}`;
}

export function statusLabel(status: City["status"]): string {
  switch (status) {
    case "now-showing":
      return "NOW SHOWING";
    case "in-production":
      return "IN PRODUCTION";
    case "coming-soon":
      return "COMING SOON";
  }
}

/** "Yasmine El Fassi" → "YASMINE F.". */
export function personShort(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].toUpperCase();
  const first = parts[0];
  const last = parts[parts.length -1];
  return `${first} ${last.charAt(0)}.`.toUpperCase();
}

function firstWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords).join(" ")}…`;
}

/** On-image hook: explicit socialHook wins, else short title, else standfirst. */
export function hookFor(story: Story): string {
  if (story.socialHook && story.socialHook.trim().length > 0) return story.socialHook.trim();
  const titleWords = story.title.trim().split(/\s+/).filter(Boolean);
  if (titleWords.length <= 7) return story.title.trim();
  if (story.standfirst.trim().length > 0) return firstWords(story.standfirst, 7);
  return story.title.trim();
}

/** Minute mark: explicit hookMinute wins, else a mid-film chapter time. */
export function minuteFor(story: Story): string {
  if (story.hookMinute && story.hookMinute.trim().length > 0) return story.hookMinute.trim();
  const chapters = story.episode?.chapters ?? [];
  return chapters[Math.min(2, chapters.length - 1)]?.time || chapters[0]?.time || "20:00";
}

/**
 * Normalize a person quote for render: strips the sample-data
 * "Illustrative placeholder:" prefix and surrounding literal quotes so
 * sample renders read like real guest answers.
 */
export function cleanQuote(raw: string): string {
  let q = raw.trim().replace(/^Illustrative placeholder:\s*/i, "").trim();
  if (
    (q.startsWith('"') && q.endsWith('"')) ||
    (q.startsWith("\u201c") && q.endsWith("\u201d"))
  ) {
    q = q.slice(1, -1).trim();
  }
  return q;
}

export function toCardData(
  story: Story,
  city: City | undefined,
  person: Person | undefined,
  images: CardImages,
): CardData {
  const lesson = story.lessons[0];
  return {
    slug: story.slug,
    storyNumber: story.number || "000",
    storyTitle: story.title,
    hook: hookFor(story),
    standfirst: story.standfirst || "",
    lessonTitle: lesson?.title || person?.quote || story.title,
    lessonBody: lesson?.body || "",
    lessons: (story.lessons ?? []).map((l) => ({ title: l.title, body: l.body })),
    cityName: city?.name || "",
    cityNumber: city?.number || "00",
    country: city?.country || "",
    coordinates: city ? formatCoordinates(city.coordinates.lat, city.coordinates.lon) : "",
    status: city ? statusLabel(city.status) : "",
    personName: person?.name || "",
    personShort: person ? personShort(person.name) : "",
    personRole: person?.role || "",
    minuteMark: minuteFor(story),
    publishedAt: story.publishedAt,
    filmMinutes: `${parseInt(story.episode?.duration ?? "40", 10) || 40}`,
    chapterCount: story.episode?.chapters?.length ?? 0,
    lessonCount: story.lessons?.length ?? 0,
    questionCount: story.questions?.length ?? 0,
    cover: images.cover,
    portrait: images.portrait,
    portraitThumb: images.portraitThumb || images.portrait,
    focal: person?.portraitHotspot,
  };
}

/** Whole days from today (UTC midnights) to an ISO date. */
export function daysUntil(isoDate: string, todayIso?: string): number {
  const dayMs = 86_400_000;
  const target = Date.parse(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const ref = todayIso ? Date.parse(`${todayIso.slice(0, 10)}T00:00:00Z`) : Date.now();
  const todayMidnight = Math.floor(ref / dayMs) * dayMs;
  return Math.ceil((target - todayMidnight) / dayMs);
}

/** "2026-02-12" → "12 FEB 2026". */
export function formatLogDate(isoDate: string): string {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  const mi = Math.min(11, Math.max(0, parseInt(m ?? "1", 10) - 1));
  return `${d ?? "01"} ${months[mi]} ${y ?? ""}`.trim();
}

export function toCityData(
  city: City,
  guest: Person | undefined,
  still: string,
  launchDate?: string,
  daysOverride?: number,
): CityData {
  const date = (launchDate ?? "").slice(0, 10);
  return {
    slug: city.slug,
    name: city.name,
    country: city.country,
    number: city.number || "00",
    tagline: city.tagline || "",
    status: statusLabel(city.status),
    coordinates: formatCoordinates(city.coordinates.lat, city.coordinates.lon),
    guestShort: guest ? personShort(guest.name) : "",
    still,
    daysOut: daysOverride ?? (date ? daysUntil(date) : null),
    launchDate: date,
  };
}

/** GuestData → OG System 2 portrait input (person pages). */
export function guestToPortrait(g: GuestData): PortraitData {
  const bits = [g.cityName ? g.cityName.toUpperCase() : "", g.minuteMark || ""].filter(Boolean);
  return {
    slug: g.slug,
    kicker: `GUEST ${g.guestNumber}/40`,
    name: g.name,
    sub: g.role,
    body: g.answer,
    receipt: bits.join(" · "),
    image: g.portrait,
    focal: undefined,
    quote: true,
  };
}

/** CityData → OG System 2 portrait input (city pages). */
export function cityToPortrait(c: CityData): PortraitData {
  return {
    slug: c.slug,
    kicker: `CITY ${c.number}${c.country ? ` — ${c.country.toUpperCase()}` : ""}`,
    name: c.name,
    sub: c.country,
    body: c.tagline,
    receipt: [c.status, c.coordinates].filter(Boolean).join(" · "),
    image: c.still,
    quote: false,
  };
}

/** Person/City/Story → GuestData. Story is optional (unfilmed guests). */
export function toGuestData(
  person: Person,
  city: City | undefined,
  story: Story | undefined,
  images: GuestImages,
): GuestData {
  const answer = cleanQuote(person.quote) || (story ? hookFor(story) : person.role);
  return {
    slug: person.slug,
    guestNumber: city?.number ?? "00",
    name: person.name,
    short: personShort(person.name),
    role: person.role,
    answer,
    cityName: city?.name ?? "",
    cityNumber: city?.number ?? "00",
    country: city?.country ?? "",
    status: city ? statusLabel(city.status) : "",
    storyNumber: story?.number ?? "",
    storySlug: story?.slug ?? "",
    storyTitle: story?.title ?? "",
    minuteMark: story ? minuteFor(story) : "",
    portrait: images.portrait,
    portraitThumb: images.portraitThumb || images.portrait,
    cityStill: images.cityStill,
    focal: person.portraitHotspot,
  };
}
