import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getCities, getStories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Episodes",
  description: "Every forty-minute film from THE 40 — one episode, one city, one person.",
  ...pageShareMeta("episodes", "THE 40 — Episodes"),
};

export default async function EpisodesIndexPage() {
  const [stories, cities] = await Promise.all([getStories(), getCities()]);
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name;

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="The films"
        title="Episodes"
        lede="Forty minutes each. One person, one city, one closing question — the documentary heart of THE 40."
      />
      <section className="stories-grid" aria-label="All episodes">
        {stories.map((story) => (
          <Link key={story.slug} className="story-card" href={`/episodes/${story.slug}`}>
            <div className="story-card-image">
              <Image
                src={story.cover}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
              />
              <span className="card-badge">{story.episode.duration}</span>
            </div>
            <div className="story-card-body">
              <p className="story-number">
                THE 40 / EPISODE {story.number}
                {cityName(story.citySlug) ? ` · ${cityName(story.citySlug)!.toUpperCase()}` : ""}
              </p>
              <h2>{story.episode.title}</h2>
              <p className="story-card-standfirst">{story.standfirst}</p>
              <span className="story-card-link">
                Watch the episode <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
