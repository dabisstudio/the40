// THE 40 — deterministic seeded-wave helpers, shared by the static T-10
// card and the animated teaser. Same seed ⇒ same bytes, every run.

/** FNV-1a hash → uint32 seed. */
export function seedFrom(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Deterministic PRNG (mulberry32). */
export function createRng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable per-bar base heights in [0.18, 1]. */
export function waveBases(seedKey: string, count: number): number[] {
  const rand = createRng(seedFrom(seedKey));
  return Array.from({ length: count }, () => 0.18 + rand() * 0.82);
}
