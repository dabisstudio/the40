// THE 40 — Convex backend access.
// SERVER-ONLY: import from route handlers, never from client components.
// Returns null when CONVEX_URL is unset (local stub mode for offline dev).

import { ConvexHttpClient } from "convex/browser";

let cached: ConvexHttpClient | null | undefined;

export function getConvex(): ConvexHttpClient | null {
  if (cached !== undefined) return cached;
  const url = (process.env.CONVEX_URL ?? "").trim();
  if (!url) {
    cached = null;
    return null;
  }
  try {
    cached = new ConvexHttpClient(url);
  } catch {
    cached = null;
  }
  return cached;
}
