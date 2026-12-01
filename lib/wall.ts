// THE 40 — shared wall logic (pure: fully testable).
// Validation + live/local merge shared by the API routes and the wall UI.

export const WALL_MAX_TEXT = 140;
export const WALL_MAX_NAME = 40;
export const WALL_PAGE_SIZE = 40;

export interface WallPost {
  id: string;
  name: string;
  text: string;
  at: number;
  /** True for entries living only in this browser. */
  local?: boolean;
}

export interface WallValidation {
  ok: boolean;
  name: string;
  text: string;
  error?: string;
}

export function validateWallPost(name: unknown, text: unknown): WallValidation {
  const cleanText = typeof text === "string" ? text.trim().slice(0, WALL_MAX_TEXT) : "";
  if (!cleanText) {
    return { ok: false, name: "", text: "", error: "Write an answer first." };
  }
  const cleanName =
    typeof name === "string" && name.trim()
      ? name.trim().slice(0, WALL_MAX_NAME)
      : "Anonymous";
  return { ok: true, name: cleanName, text: cleanText };
}

/** Live entries first (newest), then device-only entries, all newest-first. */
export function mergeWallEntries(live: WallPost[], local: WallPost[]): WallPost[] {
  const liveIds = new Set(live.map((e) => e.id));
  const onlyLocal = local
    .filter((e) => !liveIds.has(e.id))
    .map((e) => ({ ...e, local: true as const }));
  return [...live, ...onlyLocal]
    .sort((a, b) => b.at - a.at)
    .slice(0, WALL_PAGE_SIZE);
}
