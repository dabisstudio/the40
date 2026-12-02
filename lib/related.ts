// THE 40 — geographic + thematic relations (client-safe, pure).
// Nearby cities via haversine over Sanity geopoints; related stories via
// shared lesson titles. Both degrade to empty arrays on thin corpora —
// callers hide empty rails instead of rendering placeholders.

export interface GeoPoint {
  lat: number;
  lon: number;
}

export interface NearbyCity {
  slug: string;
  name: string;
  country: string;
  number: string;
  tagline: string;
  image: string;
  status: string;
  coordinates: GeoPoint;
}

export interface RelatedStory {
  slug: string;
  number: string;
  title: string;
  lessons: Array<{ title: string }>;
  publishedAt: string;
}

export interface NearbyResult {
  city: NearbyCity;
  /** Great-circle distance in km, rounded. */
  km: number;
}

export interface RelatedResult {
  story: RelatedStory;
  /** Shared lesson titles (display form, from the other story). */
  topics: string[];
}

/** Great-circle distance between two coordinates, in km. */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** Nearest cities to the origin slug, excluding the origin itself. */
export function nearbyCities(
  cities: NearbyCity[],
  originSlug: string,
  max = 3,
): NearbyResult[] {
  const origin = cities.find((c) => c.slug === originSlug);
  if (!origin) return [];
  return cities
    .filter((c) => c.slug !== originSlug)
    .map((city) => ({ city, km: Math.round(haversineKm(origin.coordinates, city.coordinates)) }))
    .sort((a, b) => a.km - b.km || a.city.number.localeCompare(b.city.number))
    .slice(0, Math.max(0, max));
}

/** Normalize a lesson title for comparison. */
export function normalizeTopic(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, " ");
}

/** URL/anchor-safe slug for a topic, e.g. "begin-before-you-feel-ready". */
export function topicSlug(title: string): string {
  return normalizeTopic(title)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Stories sharing at least one lesson title with the given story,
 * most shared topics first, newest first on ties. Excludes self.
 */
export function relatedStories(
  stories: RelatedStory[],
  story: RelatedStory,
  max = 3,
): RelatedResult[] {
  const mine = new Set(story.lessons.map((l) => normalizeTopic(l.title)));
  return stories
    .filter((s) => s.slug !== story.slug)
    .map((other) => ({
      story: other,
      topics: other.lessons.map((l) => l.title).filter((t) => mine.has(normalizeTopic(t))),
    }))
    .filter((r) => r.topics.length > 0)
    .sort(
      (a, b) =>
        b.topics.length - a.topics.length || b.story.publishedAt.localeCompare(a.story.publishedAt),
    )
    .slice(0, Math.max(0, max));
}

/**
 * Stories related to any of the given city stories (for city pages),
 * deduplicated, excluding the city's own stories.
 */
export function relatedToCity(
  stories: RelatedStory[],
  cityStories: RelatedStory[],
  max = 3,
): RelatedResult[] {
  const own = new Set(cityStories.map((s) => s.slug));
  const bySlug = new Map<string, RelatedResult>();
  for (const s of cityStories) {
    for (const r of relatedStories(stories, s, max)) {
      if (own.has(r.story.slug) || bySlug.has(r.story.slug)) continue;
      bySlug.set(r.story.slug, r);
    }
  }
  return [...bySlug.values()]
    .sort(
      (a, b) =>
        b.topics.length - a.topics.length || b.story.publishedAt.localeCompare(a.story.publishedAt),
    )
    .slice(0, Math.max(0, max));
}
