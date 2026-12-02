// THE 40 — visit + reading-progress engine (client-safe).
// Powers the remembering homepage: what you read, where you left off,
// what to continue. Same storage discipline as the passport: versioned,
// corrupt-tolerant, saves report failure instead of silently dropping.

export interface StoryVisit {
  at: number;
  /** Max scroll depth 0..1. */
  progress: number;
}

export interface CityVisit {
  at: number;
}

export interface VisitLog {
  v: 1;
  stories: Record<string, StoryVisit>;
  cities: Record<string, CityVisit>;
}

export const VISITS_KEY = "the40-visits";

export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function browserStore(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** True when the store accepts writes (self-test for the disabled case). */
export function storageWorks(store?: StorageLike | null): boolean {
  if (!store) return false;
  try {
    store.setItem("__the40_probe", "1");
    store.removeItem("__the40_probe");
    return true;
  } catch {
    return false;
  }
}

function fresh(): VisitLog {
  return { v: 1, stories: {}, cities: {} };
}

function asNumber(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function loadVisits(store?: StorageLike | null): VisitLog {
  if (!store) return fresh();
  try {
    const raw = store.getItem(VISITS_KEY);
    if (!raw) return fresh();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return fresh();
    const out = fresh();
    const stories = (parsed as VisitLog).stories;
    if (stories && typeof stories === "object") {
      for (const [k, v] of Object.entries(stories)) {
        if (typeof v !== "object" || v === null) continue;
        const at = asNumber((v as StoryVisit).at);
        const progress = asNumber((v as StoryVisit).progress);
        if (at === null || progress === null) continue;
        out.stories[k] = { at, progress: Math.min(1, Math.max(0, progress)) };
      }
    }
    const cities = (parsed as VisitLog).cities;
    if (cities && typeof cities === "object") {
      for (const [k, v] of Object.entries(cities)) {
        if (typeof v !== "object" || v === null) continue;
        const at = asNumber((v as CityVisit).at);
        if (at === null) continue;
        out.cities[k] = { at };
      }
    }
    return out;
  } catch {
    return fresh();
  }
}

export function saveVisits(log: VisitLog, store?: StorageLike | null): boolean {
  if (!store) return false;
  try {
    store.setItem(VISITS_KEY, JSON.stringify(log));
    return true;
  } catch {
    return false;
  }
}

export function recordStoryVisit(log: VisitLog, slug: string): VisitLog {
  const prev = log.stories[slug];
  return {
    ...log,
    stories: { ...log.stories, [slug]: { at: Date.now(), progress: prev?.progress ?? 0 } },
  };
}

export function recordStoryProgress(log: VisitLog, slug: string, progress: number): VisitLog {
  const prev = log.stories[slug];
  const best = Math.max(prev?.progress ?? 0, Math.min(1, Math.max(0, progress)));
  return {
    ...log,
    stories: { ...log.stories, [slug]: { at: prev?.at ?? Date.now(), progress: best } },
  };
}

export function recordCityVisit(log: VisitLog, slug: string): VisitLog {
  return { ...log, cities: { ...log.cities, [slug]: { at: Date.now() } } };
}

export function storyProgress(log: VisitLog, slug: string): number {
  return log.stories[slug]?.progress ?? 0;
}

/** Has this browser ever opened anything? (first-visit detection.) */
export function hasVisited(log: VisitLog): boolean {
  return Object.keys(log.stories).length + Object.keys(log.cities).length > 0;
}

export interface ResumeCandidate {
  slug: string;
  progress: number;
  at: number;
}

/** Most recent story left meaningfully unfinished (5%..95%). */
export function resumeCandidate(log: VisitLog): ResumeCandidate | null {
  const cands = Object.entries(log.stories)
    .filter(([, v]) => v.progress >= 0.05 && v.progress < 0.95)
    .map(([slug, v]) => ({ slug, progress: v.progress, at: v.at }))
    .sort((a, b) => b.at - a.at);
  return cands[0] ?? null;
}

export interface NextCity {
  slug: string;
  name: string;
  number: string;
  status: string;
  tagline: string;
  image: string;
  mode: "continue" | "premiere" | "complete" | "watchlist";
}

/**
 * What to show next: lowest-numbered wanted + showing city, else the
 * lowest-numbered showing city without a stamp, else the next premiere
 * on the horizon, else the completed state (null).
 */
export function nextCity(
  cities: Array<{ slug: string; name: string; number: string; status: string; tagline: string; image: string }>,
  stampedSlugs: ReadonlySet<string>,
  wantSlugs?: ReadonlySet<string>,
): NextCity | null {
  const ordered = [...cities].sort((a, b) => a.number.localeCompare(b.number));
  if (wantSlugs && wantSlugs.size > 0) {
    const wanted = ordered.find(
      (c) => c.status === "now-showing" && wantSlugs.has(c.slug) && !stampedSlugs.has(c.slug),
    );
    if (wanted) return { ...wanted, mode: "watchlist" };
  }
  const nextUp = ordered.find((c) => c.status === "now-showing" && !stampedSlugs.has(c.slug));
  if (nextUp) return { ...nextUp, mode: "continue" };
  const horizon = ordered.find((c) => !stampedSlugs.has(c.slug));
  if (horizon) return { ...horizon, mode: "premiere" };
  return null;
}
