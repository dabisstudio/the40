// THE 40 — content fetching layer.
// Single entry point for editorial content: tries Sanity when configured,
// otherwise falls back to lib/data/sample-content.ts. Every function resolves
// to the app content types, so pages render identically with no env vars set.

import type { City, Experiment, JournalPost, Person, Story } from "@/types/content";
import { getSanityClient, isSanityConfigured } from "./sanity/client";
import {
  citiesQuery,
  cityBySlugQuery,
  experimentBySlugQuery,
  experimentsQuery,
  featuredStoryQuery,
  journalPostBySlugQuery,
  journalPostsQuery,
  peopleQuery,
  personBySlugQuery,
  storiesQuery,
  storyBySlugQuery,
} from "./sanity/queries";
import {
  cities as sampleCities,
  experiments as sampleExperiments,
  getCity as sampleGetCity,
  getExperiment as sampleGetExperiment,
  getJournalPost as sampleGetJournalPost,
  getNextStory as sampleGetNextStory,
  getPerson as sampleGetPerson,
  getStory as sampleGetStory,
  journal as sampleJournal,
  people as samplePeople,
  stories as sampleStories,
} from "./data/sample-content";

/** Where the current content comes from. "sample" until Sanity is wired up. */
export function contentSource(): "sanity" | "sample" {
  return isSanityConfigured() ? "sanity" : "sample";
}

async function fetchOrNull<T>(query: string, params?: Record<string, string>): Promise<T | null> {
  const client = getSanityClient();
  if (!client) return null;
  try {
    const result = await client.fetch<T>(query, params ?? {});
    return result ?? null;
  } catch {
    return null;
  }
}

function isNonEmpty<T>(value: T[] | null | undefined): value is T[] {
  return Array.isArray(value) && value.length > 0;
}

/** Normalize a Sanity story doc to the app Story shape, tolerating gaps. */
function normalizeStory(raw: Partial<Story> & { slug?: string }): Story | null {
  if (!raw.slug || !raw.title) return null;
  const credits = (raw.credits ?? [])
    .map((c) => ({ role: c.role ?? "", name: c.name ?? "" }))
    .filter((c) => c.role !== "" && c.name !== "");
  return {
    slug: raw.slug,
    number: raw.number ?? "000",
    title: raw.title,
    standfirst: raw.standfirst ?? "",
    socialHook: raw.socialHook ?? undefined,
    hookMinute: raw.hookMinute ?? undefined,
    credits: credits.length > 0 ? credits : undefined,
    cover: raw.cover ?? "",
    citySlug: raw.citySlug ?? "",
    personSlug: raw.personSlug ?? "",
    episode: {
      id: raw.episode?.id ?? `ep-${raw.slug}`,
      title: raw.episode?.title ?? raw.title,
      duration: raw.episode?.duration ?? "40 min",
      videoUrl: raw.episode?.videoUrl ?? "",
      chapters: (raw.episode?.chapters ?? []).map((c) => ({
        time: c.time ?? "",
        title: c.title ?? "",
      })),
    },
    chapters: (raw.chapters ?? []).map((c) => ({
      heading: c.heading ?? "",
      paragraphs: (c.paragraphs ?? []).filter((p): p is string => typeof p === "string"),
    })),
    lessons: (raw.lessons ?? []).map((l) => ({ title: l.title ?? "", body: l.body ?? "" })),
    questions: (raw.questions ?? []).map((q) => ({ text: q.text ?? "", signature: q.signature })),
    publishedAt:
      typeof raw.publishedAt === "string" ? raw.publishedAt.slice(0, 10) : "2026-01-01",
    readingMinutes: raw.readingMinutes ?? 5,
  };
}

// ---- Stories ----

export async function getStories(): Promise<Story[]> {
  const remote = await fetchOrNull<Array<Partial<Story> & { slug?: string }>>(storiesQuery);
  if (isNonEmpty(remote)) {
    const normalized = remote
      .map(normalizeStory)
      .filter((s): s is Story => s !== null);
    if (normalized.length > 0) return normalized;
  }
  return sampleStories;
}

export async function getStory(slug: string): Promise<Story | undefined> {
  const remote = await fetchOrNull<Partial<Story> & { slug?: string } | null>(storyBySlugQuery, {
    slug,
  });
  if (remote) return normalizeStory(remote) ?? undefined;
  return sampleGetStory(slug);
}

export async function getFeaturedStory(): Promise<Story> {
  const remote = await fetchOrNull<Partial<Story> & { slug?: string } | null>(featuredStoryQuery);
  if (remote) {
    const story = normalizeStory(remote);
    if (story) return story;
  }
  const stories = await getStories();
  return stories[0] ?? sampleStories[0];
}

export async function getNextStory(slug: string): Promise<Story> {
  const stories = await getStories();
  if (stories === sampleStories) return sampleGetNextStory(slug);
  const i = stories.findIndex((s) => s.slug === slug);
  return stories[(i + 1) % stories.length] ?? sampleStories[0];
}

// ---- People ----

export async function getPeople(): Promise<Person[]> {
  const remote = await fetchOrNull<Person[]>(peopleQuery);
  if (isNonEmpty(remote)) return remote;
  return samplePeople;
}

export async function getPerson(slug: string): Promise<Person | undefined> {
  const remote = await fetchOrNull<Person | null>(personBySlugQuery, { slug });
  if (remote) return remote;
  return sampleGetPerson(slug);
}

// ---- Cities ----

export async function getCities(): Promise<City[]> {
  const remote = await fetchOrNull<City[]>(citiesQuery);
  if (isNonEmpty(remote)) return remote;
  return sampleCities;
}

export async function getCity(slug: string): Promise<City | undefined> {
  const remote = await fetchOrNull<City | null>(cityBySlugQuery, { slug });
  if (remote) return remote;
  return sampleGetCity(slug);
}

// ---- Journal & experiments (Sanity-first with sample fallback) ----

/** Normalize a Sanity journalPost doc to the app JournalPost shape. */
function normalizeJournalPost(raw: Partial<JournalPost> & { slug?: string }): JournalPost | null {
  if (!raw.slug || !raw.title) return null;
  return {
    slug: raw.slug,
    title: raw.title,
    standfirst: raw.standfirst ?? "",
    cover: raw.cover ?? "",
    publishedAt:
      typeof raw.publishedAt === "string" ? raw.publishedAt.slice(0, 10) : "2026-01-01",
    readingMinutes: raw.readingMinutes ?? 5,
    body: (raw.body ?? []).filter((p): p is string => typeof p === "string"),
  };
}

/** Normalize a Sanity experiment doc to the app Experiment shape. */
function normalizeExperiment(raw: Partial<Experiment> & { slug?: string }): Experiment | null {
  if (!raw.slug || !raw.title) return null;
  return {
    slug: raw.slug,
    number: raw.number ?? "E00",
    title: raw.title,
    premise: raw.premise ?? "",
    body: (raw.body ?? []).filter((p): p is string => typeof p === "string"),
    status: raw.status === "complete" ? "complete" : "ongoing",
  };
}

export async function getJournalPosts(): Promise<JournalPost[]> {
  const remote = await fetchOrNull<Array<Partial<JournalPost> & { slug?: string }>>(
    journalPostsQuery,
  );
  if (isNonEmpty(remote)) {
    const normalized = remote
      .map(normalizeJournalPost)
      .filter((p): p is JournalPost => p !== null);
    if (normalized.length > 0) return normalized;
  }
  return sampleJournal;
}

export async function getJournalPost(slug: string): Promise<JournalPost | undefined> {
  const remote = await fetchOrNull<Partial<JournalPost> & { slug?: string } | null>(
    journalPostBySlugQuery,
    { slug },
  );
  if (remote) return normalizeJournalPost(remote) ?? undefined;
  return sampleGetJournalPost(slug);
}

export async function getExperiments(): Promise<Experiment[]> {
  const remote = await fetchOrNull<Array<Partial<Experiment> & { slug?: string }>>(
    experimentsQuery,
  );
  if (isNonEmpty(remote)) {
    const normalized = remote
      .map(normalizeExperiment)
      .filter((e): e is Experiment => e !== null);
    if (normalized.length > 0) return normalized;
  }
  return sampleExperiments;
}

export async function getExperiment(slug: string): Promise<Experiment | undefined> {
  const remote = await fetchOrNull<Partial<Experiment> & { slug?: string } | null>(
    experimentBySlugQuery,
    { slug },
  );
  if (remote) return normalizeExperiment(remote) ?? undefined;
  return sampleGetExperiment(slug);
}
