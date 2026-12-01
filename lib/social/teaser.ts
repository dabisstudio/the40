// THE 40 — teaser manifest lookup.
// The teaser manifest is committed (public/social/teaser/manifest.json) and
// refreshed by `npm run social:teaser`, so this import never touches the
// filesystem at runtime and stays safe on the Workers build.

import manifest from "@/public/social/teaser/manifest.json";
import { teaserVideo } from "./paths";

export interface TeaserRef {
  url: string;
  seconds: number;
}

/** MP4 teaser for a story slug, or null when no teaser was rendered yet. */
export function teaserFor(slug: string): TeaserRef | null {
  const hit = manifest.items.find((i) => i.slug === slug);
  if (!hit) return null;
  return { url: teaserVideo(slug), seconds: hit.seconds };
}
