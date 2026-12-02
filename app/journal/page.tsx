import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getJournalPosts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the road — the making of THE 40, in the crew's own words.",
  ...pageShareMeta("journal", "THE 40 — Journal"),
};

export default async function JournalIndexPage() {
  const posts = await getJournalPosts();

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Notes from the road"
        title="Journal"
        lede="The making of the series — methods, mistakes, and marginalia. Sample entries are editorial placeholders."
      />
      <section className="stories-grid" aria-label="All journal entries">
        {posts.map((post) => (
          <Link key={post.slug} className="story-card" href={`/journal/${post.slug}`}>
            <div className="story-card-image">
              <Image
                src={post.cover}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            </div>
            <div className="story-card-body">
              <p className="story-number">
                JOURNAL ·{" "}
                {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <h2>{post.title}</h2>
              <p className="story-card-standfirst">{post.standfirst}</p>
              <p className="story-card-meta">{post.readingMinutes} min read</p>
              <span className="story-card-link">
                Read the entry <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
