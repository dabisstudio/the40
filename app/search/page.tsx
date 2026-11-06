import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getCities, getPeople, getStories } from "@/lib/content";
import { SearchClient } from "./SearchClient";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the stories, people, and cities of THE 40.",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [stories, people, cities] = await Promise.all([
    getStories(),
    getPeople(),
    getCities(),
  ]);

  return (
    <main>
      <SiteHeader />
      <PageHero eyebrow="Find" title="Search" lede="Search across stories, people, and cities." />
      <SearchClient
        initialQuery={q ?? ""}
        stories={stories.map((s) => ({
          slug: s.slug,
          title: s.title,
          standfirst: s.standfirst,
          number: s.number,
        }))}
        people={people.map((p) => ({ slug: p.slug, name: p.name, role: p.role, intro: p.intro }))}
        cities={cities.map((c) => ({
          slug: c.slug,
          name: c.name,
          country: c.country,
          tagline: c.tagline,
        }))}
      />
      <SiteFooter />
    </main>
  );
}
