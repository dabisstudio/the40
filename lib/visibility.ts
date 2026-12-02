// THE 40 — visibility tiers (client-safe, pure; imported by Convex too).
// public: listed on public surfaces. community: shared spaces only (reserved).
// private: the author + editors only. Legacy rows without a value read as public.

export type Visibility = "public" | "community" | "private";

export const VISIBILITIES: Visibility[] = ["public", "community", "private"];

/** Strict parse: unknown values are rejected, never coerced. */
export function parseVisibility(value: unknown): Visibility | null {
  return value === "public" || value === "community" || value === "private" ? value : null;
}

/** Default for new submissions: the most restrictive tier. */
export function defaultVisibility(): Visibility {
  return "private";
}

/** True when a stored row may render on public surfaces. */
export function isPublicRow(row: { visibility?: string }): boolean {
  return (row.visibility ?? "public") === "public";
}
