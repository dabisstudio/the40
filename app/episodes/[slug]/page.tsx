import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Play } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { getCities, getPeople, getStories, getStory } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const stories = await getStories();
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) return { title: "Episode not found" };
  return {
    title: story.episode.title,
    description: story.standfirst,
    openGraph: {
      type: "video.episode",
      title: `${story.episode.title} | THE 40`,
      description: story.standfirst,
      url: `${SITE_URL}/episodes/${story.slug}`,
      images: [{ url: story.cover }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${story.episode.title} | THE 40`,
      description: story.standfirst,
      images: [story.cover],
    },
  };
}

export default async function EpisodeDetailPage({ params }: Props) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();

  const [people, cities] = await Promise.all([getPeople(), getCities()]);
  const person = people.find((p) => p.slug === story.personSlug);
  const city = cities.find((c) => c.slug === story.citySlug);
  const shareUrl = `${SITE_URL}/episodes/${story.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TVEpisode",
    name: story.episode.title,
    description: story.standfirst,
    image: [story.cover],
    datePublished: story.publishedAt,
    episodeNumber: story.number,
    partOfSeries: { "@type": "TVSeries", name: "THE 40", url: SITE_URL },
    url: shareUrl,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <section className="story-hero">
        <Image
          src={story.cover}
          alt=""
          fill
          priority
          sizes="100vw"
          className="story-hero-bg"
        />
        <div className="story-hero-shade" aria-hidden="true" />
        <div className="story-hero-content">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/episodes">Episodes</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{story.episode.title}</span>
          </nav>
          <Eyebrow tone="light" rule>
            THE 40 / Episode {story.number}
            {city ? ` · ${city.name}` : ""}
          </Eyebrow>
          <h1>{story.episode.title}</h1>
          <p className="story-standfirst">{story.standfirst}</p>
          <p className="story-meta">
            {story.episode.duration} film
            {person ? ` · Featuring ${person.name}` : ""}
          </p>
        </div>
      </section>

      <section className="episode" aria-label="Documentary episode">
        <Eyebrow tone="light" rule>
          The film · {story.episode.duration}
        </Eyebrow>
        <div className="player" role="img" aria-label="Documentary player coming soon">
          <Image
            src={story.cover}
            alt=""
            fill
            sizes="(max-width: 900px) 100vw, 900px"
            className="player-bg"
          />
          <div className="player-shade" aria-hidden="true" />
          <div className="player-center">
            <span className="player-disc" aria-hidden="true">
              <Play size={20} fill="currentColor" />
            </span>
            <p>Film coming soon</p>
          </div>
          <span className="player-duration">{story.episode.duration}</span>
        </div>
        <ol className="chapter-list">
          {story.episode.chapters.map((ch) => (
            <li key={ch.time}>
              <span className="chapter-time">{ch.time}</span>
              <span>{ch.title}</span>
            </li>
          ))}
        </ol>

        <div className="episode-more">
          <Link className="text-link light-link" href={`/stories/${story.slug}`}>
            Read the full story →
          </Link>
        </div>

        <ShareButtons url={shareUrl} title={story.episode.title} label="Share this episode" />

        <div className="story-newsletter">
          <h3>Get the next episode first</h3>
          <NewsletterForm />
        </div>

        <Link className="back-link" href="/episodes">
          <ArrowLeft size={14} /> All episodes
        </Link>
      </section>

      <SiteFooter />
    </main>
  );
}
