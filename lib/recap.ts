// THE 40 — season recap stats (pure: fully testable outside the browser).
// Turns a passport + wall answers + catalog data into the "Wrapped for
// the journey" numbers the recap page and share card render.

import { ATLAS_SIZE, rankFor, type Passport } from "./passport";

export interface WallAnswer {
  id: string;
  name: string;
  text: string;
  at: number;
}

export interface RecapCity {
  slug: string;
  name: string;
  number: string;
}

export interface RecapStamp {
  n: string;
  name: string;
  at: number;
  minutes: number;
  storySlug: string;
}

export interface RecapStats {
  count: number;
  total: number;
  pct: number;
  rank: string;
  minutes: number;
  /** Whole days from first to last stamp (0 when fewer than 2). */
  spanDays: number;
  answers: number;
  latestAnswer: string;
  latestName: string;
  stamps: RecapStamp[];
  /** True when there is nothing to recap yet. */
  empty: boolean;
}

/** Stamps required to unlock the shareable season card. */
export const SHARE_UNLOCK_STAMPS = 3;

/** True when the passport holds enough stamps for the share card. */
export function shareUnlocked(stats: Pick<RecapStats, "count">): boolean {
  return stats.count >= SHARE_UNLOCK_STAMPS;
}

/** "40 min" → 40. Exported for server components building minute maps. */
export function filmMinutesFor(duration: string | undefined): number {
  const n = parseInt(duration ?? "40", 10);
  return Number.isFinite(n) && n > 0 ? n : 40;
}

function parseMinutes(duration: string | undefined): number {
  return filmMinutesFor(duration);
}

export function buildRecap(
  passport: Passport | null,
  wall: WallAnswer[],
  cities: RecapCity[],
  filmMinutesBySlug: Record<string, number> = {},
): RecapStats {
  const stamps: RecapStamp[] = [];
  if (passport) {
    const bySlug = new Map(cities.map((c) => [c.slug, c]));
    for (const s of Object.values(passport.stamps)) {
      const city = bySlug.get(s.citySlug);
      if (!city) continue;
      stamps.push({
        n: city.number,
        name: city.name,
        at: s.at,
        minutes: filmMinutesBySlug[s.storySlug] ?? parseMinutes(undefined),
        storySlug: s.storySlug,
      });
    }
    stamps.sort((a, b) => a.at - b.at);
  }
  const count = stamps.length;
  const minutes = stamps.reduce((sum, s) => sum + s.minutes, 0);
  const spanDays =
    stamps.length >= 2
      ? Math.max(0, Math.round((stamps[stamps.length - 1].at - stamps[0].at) / 86_400_000))
      : 0;
  const sortedWall = [...wall].sort((a, b) => b.at - a.at);
  const latest = sortedWall[0];
  return {
    count,
    total: ATLAS_SIZE,
    pct: Math.round((count / ATLAS_SIZE) * 100),
    rank: rankFor(count),
    minutes,
    spanDays,
    answers: wall.length,
    latestAnswer: latest?.text ?? "",
    latestName: latest?.name ?? "",
    stamps,
    empty: count === 0 && wall.length === 0,
  };
}
