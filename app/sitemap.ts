import type { MetadataRoute } from "next";
import {
  getCities,
  getExperiments,
  getJournalPosts,
  getPeople,
  getStories,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/stories", priority: 0.9, changeFrequency: "weekly" },
  { path: "/episodes", priority: 0.9, changeFrequency: "weekly" },
  { path: "/people", priority: 0.8, changeFrequency: "weekly" },
  { path: "/cities", priority: 0.8, changeFrequency: "weekly" },
  { path: "/journal", priority: 0.8, changeFrequency: "weekly" },
  { path: "/experiments", priority: 0.7, changeFrequency: "monthly" },
  { path: "/the-40", priority: 0.7, changeFrequency: "yearly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/participate", priority: 0.7, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/search", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [stories, people, cities, journal, experiments] = await Promise.all([
    getStories(),
    getPeople(),
    getCities(),
    getJournalPosts(),
    getExperiments(),
  ]);

  return [
    ...STATIC_ROUTES.map((r) => ({
      url: `${SITE_URL}${r.path}`,
      lastModified: new Date(),
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...stories.map((story) => ({
      url: `${SITE_URL}/stories/${story.slug}`,
      lastModified: new Date(story.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...stories.map((story) => ({
      url: `${SITE_URL}/episodes/${story.slug}`,
      lastModified: new Date(story.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...people.map((person) => ({
      url: `${SITE_URL}/people/${person.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...cities.map((city) => ({
      url: `${SITE_URL}/cities/${city.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...journal.map((post) => ({
      url: `${SITE_URL}/journal/${post.slug}`,
      lastModified: new Date(post.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...experiments.map((exp) => ({
      url: `${SITE_URL}/experiments/${exp.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
