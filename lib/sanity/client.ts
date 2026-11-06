// THE 40 — Sanity client. Optional by design:
// returns null when env vars are absent and NEVER throws at build time.
// All Sanity reads go through lib/content.ts, which falls back to sample data.

import { createClient, type SanityClient } from "next-sanity";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2025-01-01";

function getProjectId(): string | null {
  const id = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "").trim();
  return id === "" ? null : id;
}

/** True only when a Sanity project is configured. Safe to call anywhere. */
export function isSanityConfigured(): boolean {
  return getProjectId() !== null;
}

let cached: SanityClient | null | undefined;

/**
 * The configured Sanity client, or null when Sanity is not configured.
 * Never throws: misconfiguration degrades to fallback content.
 */
export function getSanityClient(): SanityClient | null {
  if (cached !== undefined) return cached;
  const projectId = getProjectId();
  if (!projectId) {
    cached = null;
    return null;
  }
  try {
    cached = createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
    });
  } catch {
    cached = null;
  }
  return cached;
}
