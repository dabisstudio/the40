// THE 40 — passport stamp engine (client-safe).
// Stamps live in localStorage until accounts arrive; all helpers are pure
// over an injected store so they stay testable outside the browser.

export interface PassportStamp {
  citySlug: string;
  storySlug: string;
  /** Epoch ms of the claim. */
  at: number;
}

export interface Passport {
  v: 1;
  createdAt: number;
  stamps: Record<string, PassportStamp>;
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
  return { v: 1, createdAt: Date.now(), stamps: {} };
}

export function loadPassport(store?: StorageLike | null): Passport {
  if (!store) return fresh();
  try {
    const raw = store.getItem(PASSPORT_KEY);
    if (!raw) return fresh();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return fresh();
    const stamps = (parsed as Passport).stamps;
    if (typeof stamps !== "object" || stamps === null) return fresh();
    const clean: Record<string, PassportStamp> = {};
    for (const [k, v] of Object.entries(stamps)) {
      if (typeof v === "object" && v !== null && typeof (v as PassportStamp).at === "number") {
        clean[k] = {
          citySlug: typeof (v as PassportStamp).citySlug === "string" ? (v as PassportStamp).citySlug : k,
          storySlug: typeof (v as PassportStamp).storySlug === "string" ? (v as PassportStamp).storySlug : "",
          at: (v as PassportStamp).at,
        };
      }
    }
    return { v: 1, createdAt: Date.now(), stamps: clean };
  } catch {
    return fresh();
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

/** Claim a city's stamp (idempotent — first claim wins). */
export function stampCity(p: Passport, citySlug: string, storySlug: string): Passport {
  if (p.stamps[citySlug]) return p;
  return {
    ...p,
    stamps: { ...p.stamps, [citySlug]: { citySlug, storySlug, at: Date.now() } },
  };
}

export function hasStamp(p: Passport, citySlug: string): boolean {
  return Boolean(p.stamps[citySlug]);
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
