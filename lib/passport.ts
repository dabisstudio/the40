// THE 40 — passport stamp engine (client-safe).
// Stamps live in localStorage until accounts arrive; all helpers are pure
// over an injected store so they stay testable outside the browser.

export interface PassportStamp {
  citySlug: string;
  storySlug: string;
  /** Epoch ms of the claim. */
  at: number;
}

/** A lightweight intent mark ("want" or "saved"), keyed by citySlug. */
export interface PassportMark {
  citySlug: string;
  storySlug: string;
  /** Epoch ms of the mark. */
  at: number;
}

export interface Passport {
  v: 2;
  createdAt: number;
  stamps: Record<string, PassportStamp>;
  /** "Want to go" marks. Doubles as the watchlist (auto-cleared on stamp). */
  want: Record<string, PassportMark>;
  /** Saved-for-later marks. Never auto-cleared. */
  saved: Record<string, PassportMark>;
}

export const PASSPORT_KEY = "the40-passport";
export const ATLAS_SIZE = 40;

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function browserStore(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function fresh(): Passport {
  return { v: 2, createdAt: Date.now(), stamps: {}, want: {}, saved: {} };
}

/** Clean one slug-keyed mark map; v1 stores lack want/saved and yield {}. */
function cleanMarks(raw: unknown): Record<string, PassportMark> {
  if (typeof raw !== "object" || raw === null) return {};
  const clean: Record<string, PassportMark> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "object" && v !== null && typeof (v as PassportMark).at === "number") {
      clean[k] = {
        citySlug:
          typeof (v as PassportMark).citySlug === "string" ? (v as PassportMark).citySlug : k,
        storySlug:
          typeof (v as PassportMark).storySlug === "string" ? (v as PassportMark).storySlug : "",
        at: (v as PassportMark).at,
      };
    }
  }
  return clean;
}

export function loadPassport(store?: StorageLike | null): Passport {
  if (!store) return fresh();
  try {
    const raw = store.getItem(PASSPORT_KEY);
    if (!raw) return fresh();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return fresh();
    const p = parsed as Partial<Passport>;
    return {
      v: 2,
      createdAt: typeof p.createdAt === "number" ? p.createdAt : Date.now(),
      stamps: cleanMarks(p.stamps),
      want: cleanMarks(p.want),
      saved: cleanMarks(p.saved),
    };
  } catch {
    return fresh();
  }
}

/** Notify same-tab listeners (header progress) that the passport changed. */
export function notifyPassportChanged(): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent("the40:passport"));
  } catch {
    // Non-fatal: listeners refresh on next navigation.
  }
}

/**
 * Persist the passport. Returns false when storage is unavailable or
 * throws — callers MUST surface that visibly, never silently drop a save.
 */
export function savePassport(p: Passport, store?: StorageLike | null): boolean {
  if (!store) return false;
  try {
    store.setItem(PASSPORT_KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}

/**
 * Claim a city's stamp (idempotent — first claim wins).
 * Stamping always evicts the city from the want list.
 */
export function stampCity(p: Passport, citySlug: string, storySlug: string): Passport {
  const stamped = Boolean(p.stamps[citySlug]);
  const wanted = Boolean(p.want[citySlug]);
  if (stamped && !wanted) return p;
  const stamps = stamped
    ? p.stamps
    : { ...p.stamps, [citySlug]: { citySlug, storySlug, at: Date.now() } };
  const want = { ...p.want };
  delete want[citySlug];
  return { ...p, stamps, want };
}

export function hasStamp(p: Passport, citySlug: string): boolean {
  return Boolean(p.stamps[citySlug]);
}

/** Toggle a "want to go" mark for a city. */
export function toggleWant(p: Passport, citySlug: string, storySlug: string): Passport {
  const want = { ...p.want };
  if (want[citySlug]) {
    delete want[citySlug];
  } else {
    want[citySlug] = { citySlug, storySlug, at: Date.now() };
  }
  return { ...p, want };
}

/** Toggle a saved-for-later mark for a city. */
export function toggleSaved(p: Passport, citySlug: string, storySlug: string): Passport {
  const saved = { ...p.saved };
  if (saved[citySlug]) {
    delete saved[citySlug];
  } else {
    saved[citySlug] = { citySlug, storySlug, at: Date.now() };
  }
  return { ...p, saved };
}

export function hasWant(p: Passport, citySlug: string): boolean {
  return Boolean(p.want[citySlug]);
}

export function hasSaved(p: Passport, citySlug: string): boolean {
  return Boolean(p.saved[citySlug]);
}

export function stampCount(p: Passport): number {
  return Object.keys(p.stamps).length;
}

export function rankFor(count: number): string {
  if (count >= 40) return "One of the 40";
  if (count >= 30) return "Atlas-Bearer";
  if (count >= 20) return "Cartographer";
  if (count >= 10) return "Wayfarer";
  if (count >= 6) return "Pathfinder";
  if (count >= 3) return "Drifter";
  if (count >= 1) return "First Steps";
  return "Unstamped";
}

/** A city can be stamped once its story is showing. */
export function claimable(status: string): boolean {
  return status === "now-showing";
}
