import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getStories, getCity, getPerson } from "@/lib/content";

export const metadata: Metadata = {
  title: "Stories",
  description:
    "40 Cities. 40 People. 40 Stories. 40 Lessons. Explore every story from THE 40.",
  ...pageShareMeta("stories", "THE 40 — Stories"),
};

export default async function StoriesIndexPage() {
  const stories = await getStories();
  const cards = await Promise.all(
    stories.map(async (story) => ({
      story,
      city: await getCity(story.citySlug),
      person: await getPerson(story.personSlug),
    }))
  );
  return (
    <main>
      <SiteHeader />
      <section className="stories-hero">
        <Eyebrow tone="light" rule>
          The archive
        </Eyebrow>
        <h1>Stories</h1>
        <p className="stories-lede">
          Forty cities, forty people — each story a forty-minute conversation
          about what a life well spent looks like.
        </p>
      </section>

      <section className="stories-grid" aria-label="All stories">
        {cards.map(({ story, city, person }) => {
          return (
            <Link
              key={story.slug}
              className="story-card"
              href={`/stories/${story.slug}`}
            >
              <div className="story-card-image">
                <Image
                  src={story.cover}
                  alt=""
                  fill
                  sizes="(max-width: 900px) 100vw, 50vw"
                />
              </div>
              <div className="story-card-body">
                <p className="story-number">
                  THE 40 / STORY {story.number}
                  {city ? ` · ${city.name.toUpperCase()}` : ""}
                </p>
                <h2>{story.title}</h2>
                <p className="story-card-standfirst">{story.standfirst}</p>
                <p className="story-card-meta">
                  {person ? `Featuring ${person.name}` : ""}
                  {person ? " · " : ""}
                  {story.episode.duration} · {story.readingMinutes} min read
                </p>
                <span className="story-card-link">
                  Read the story <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="stories-more">
        <p>
          More cities are on the road —{" "}
          <Link href="/#join">
            join the journey <ArrowUpRight size={13} />
          </Link>{" "}
          to hear them first.
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
