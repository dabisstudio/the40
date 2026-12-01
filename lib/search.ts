// THE 40 — command palette search core (pure: fully testable).
// Subsequence fuzzy matching with word-start/consecutive/prefix bonuses,
// grouped ranked results over a build-time index.

import type { City, Person, Story } from "@/types/content";

export type SearchKind = "action" | "story" | "person" | "city" | "lesson";

export interface SearchEntry {
  kind: SearchKind;
  id: string;
  title: string;
  sub: string;
  href: string;
  keywords: string;
}

export interface SearchIndex {
  entries: SearchEntry[];
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Subsequence fuzzy score in (0, ~4]. 0 when the query is not a
 * subsequence of the text. Rewards prefixes, word starts, and runs.
 */
export function fuzzyScore(query: string, text: string): number {
  const q = norm(query.trim());
  const t = norm(text);
  if (!q) return 0;
  if (t.startsWith(q)) return 3 + q.length / Math.max(t.length, 1);
  let qi = 0;
  let score = 0;
  let run = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      const wordStart = ti === 0 || /[\s\-_/:]/.test(t[ti - 1]);
      run += 1;
      score += 1 + (wordStart ? 0.6 : 0) + Math.min(run * 0.12, 0.6);
      qi++;
    } else {
      run = 0;
    }
  }
  if (qi < q.length) return 0;
  return score / (t.length * 0.5 + q.length);
}

export interface RankedEntry {
  entry: SearchEntry;
  score: number;
}

export function rankEntries(index: SearchIndex, query: string): RankedEntry[] {
  const q = query.trim();
  if (!q) return [];
  const out: RankedEntry[] = [];
  for (const entry of index.entries) {
    const score =
      fuzzyScore(q, entry.title) * 2 + fuzzyScore(q, entry.sub) + fuzzyScore(q, entry.keywords) * 0.7;
    if (score > 0) out.push({ entry, score });
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}

const GROUP_ORDER: SearchKind[] = ["action", "story", "person", "city", "lesson"];
const GROUP_CAPS: Record<SearchKind, number> = { action: 4, story: 3, person: 2, city: 2, lesson: 2 };

/** Ranked results grouped for display (fixed kind order, per-group caps). */
export function searchGrouped(index: SearchIndex, query: string): Array<{ kind: SearchKind; items: SearchEntry[] }> {
  const ranked = rankEntries(index, query);
  const groups = new Map<SearchKind, SearchEntry[]>();
  for (const r of ranked) {
    const list = groups.get(r.entry.kind) ?? [];
    if (list.length < GROUP_CAPS[r.entry.kind]) {
      list.push(r.entry);
      groups.set(r.entry.kind, list);
    }
  }
  return GROUP_ORDER.filter((k) => groups.has(k)).map((k) => ({ kind: k, items: groups.get(k)! }));
}

export function buildSearchIndex(stories: Story[], people: Person[], cities: City[]): SearchIndex {
  const entries: SearchEntry[] = [];
  for (const s of stories) {
    entries.push({
      kind: "story",
      id: `story:${s.slug}`,
      title: s.title,
      sub: `Story ${s.number}`,
      href: `/stories/${s.slug}`,
      keywords: `${s.standfirst} ${s.number}`,
    });
    for (const [i, lesson] of (s.lessons ?? []).entries()) {
      if (!lesson.title) continue;
      entries.push({
        kind: "lesson",
        id: `lesson:${s.slug}:${i}`,
        title: lesson.title,
        sub: `Lesson · ${s.title}`,
        href: `/stories/${s.slug}`,
        keywords: lesson.body ?? "",
      });
    }
  }
  for (const p of people) {
    entries.push({
      kind: "person",
      id: `person:${p.slug}`,
      title: p.name,
      sub: p.role,
      href: `/people/${p.slug}`,
      keywords: `${p.intro} ${p.quote}`,
    });
  }
  for (const c of cities) {
    entries.push({
      kind: "city",
      id: `city:${c.slug}`,
      title: c.name,
      sub: `${c.country} · ${c.number}/40`,
      href: `/cities/${c.slug}`,
      keywords: `${c.tagline} ${c.number}`,
    });
  }
  return { entries };
}
