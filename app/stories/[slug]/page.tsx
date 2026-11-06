import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import {
  getStories,
  getStory,
  getPerson,
  getCity,
  getNextStory,
} from "@/lib/content";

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
  if (!story) return { title: "Story not found" };
  const city = await getCity(story.citySlug);
  return {
    title: story.title,
    description: story.standfirst,
    openGraph: {
      type: "article",
      title: `${story.title} | THE 40`,
      description: story.standfirst,
      url: `https://the40.cc/stories/${story.slug}`,
      publishedTime: story.publishedAt,
      images: [{ url: story.cover }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${story.title} | THE 40`,
      description: story.standfirst,
      images: [story.cover],
    },
    keywords: ["THE 40", story.title, city?.name ?? "", "documentary"],
  };
}

export default async function StoryDetailPage({ params }: Props) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) notFound();

  const [person, city, next] = await Promise.all([
    getPerson(story.personSlug),
    getCity(story.citySlug),
    getNextStory(story.slug),
  ]);
  const shareUrl = `https://the40.cc/stories/${story.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.standfirst,
    image: [story.cover],
    datePublished: story.publishedAt,
    author: { "@type": "Organization", name: "THE 40", url: "https://the40.cc" },
    publisher: {
      "@type": "Organization",
      name: "THE 40",
      url: "https://the40.cc",
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      {/* (a) Breadcrumb + title hero + metadata */}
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
            <Link href="/stories">Stories</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{story.title}</span>
          </nav>
          <Eyebrow tone="light" rule>
            THE 40 / Story {story.number}
            {city ? ` · ${city.name}` : ""}
          </Eyebrow>
          <h1>{story.title}</h1>
          <p className="story-standfirst">{story.standfirst}</p>
          <p className="story-meta">
            {new Date(story.publishedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            {" · "}
            {story.episode.duration} film · {story.readingMinutes} min read
          </p>
        </div>
      </section>

      {/* (b) Featured-person intro card */}
      {person ? (
        <section className="person-card" aria-label="Featured person">
          <div className="person-portrait">
            <Image
              src={person.portrait}
              alt={`Portrait of ${person.name} (editorial placeholder)`}
              fill
              sizes="(max-width: 700px) 100vw, 280px"
            />
          </div>
          <div className="person-copy">
            <Eyebrow tone="light" rule>
              Featured person
            </Eyebrow>
            <h2>{person.name}</h2>
            <p className="person-role">{person.role}</p>
            <p>{person.intro}</p>
            <blockquote>“{person.quote}”</blockquote>
          </div>
        </section>
      ) : null}

      {/* (c) Documentary player placeholder + chapters */}
      <section className="episode" aria-label="Documentary episode">
        <Eyebrow tone="light" rule>
          The film · {story.episode.duration}
        </Eyebrow>
        <h2>{story.episode.title}</h2>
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
      </section>

      {/* (d) Long-form editorial chapters */}
      <article className="longform">
        <Eyebrow tone="light" rule>
          The story
        </Eyebrow>
        {story.chapters.map((ch) => (
          <section key={ch.heading}>
            <h2>{ch.heading}</h2>
            {ch.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        ))}
      </article>

      {/* (e) Lessons list */}
      <section className="lessons" aria-label="Lessons from this story">
        <Eyebrow tone="light" rule>
          Lessons · {story.lessons.length} of 40
        </Eyebrow>
        <h2>What this story teaches</h2>
        <ol>
          {story.lessons.map((lesson, i) => (
            <li key={lesson.title}>
              <span className="lesson-index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{lesson.title}</h3>
                <p>{lesson.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* (f) Questions incl. signature */}
      <section className="questions" aria-label="Questions to sit with">
        <Eyebrow tone="light" rule>
          Questions
        </Eyebrow>
        <h2>Questions to sit with</h2>
        <ul>
          {story.questions.map((q) => (
            <li key={q.text} className={q.signature ? "signature" : undefined}>
              {q.signature ? (
                <p className="signature-question">“{q.text}”</p>
              ) : (
                <p>{q.text}</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* (g) Explore further */}
      <section className="explore" aria-label="Explore further">
        <Eyebrow tone="light" rule>
          Explore further
        </Eyebrow>
        <div className="explore-cards">
          {person ? (
            <div className="explore-card">
              <p className="story-number">THE PERSON</p>
              <h3>{person.name}</h3>
              <p>{person.role}</p>
            </div>
          ) : null}
          {city ? (
            <div className="explore-card">
              <p className="story-number">THE CITY · {city.number}</p>
              <h3>{city.name}</h3>
              <p>{city.tagline}</p>
            </div>
          ) : null}
        </div>

        <Link className="next-story" href={`/stories/${next.slug}`}>
          <span className="next-kicker">
            Next story · {next.number} <ArrowRight size={14} />
          </span>
          <span className="next-title">{next.title}</span>
        </Link>

        <div className="share-row">
          <span>Share this story</span>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(story.title)}`}
            target="_blank"
            rel="noreferrer"
          >
            X
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noreferrer"
          >
            Facebook
          </a>
          <a href={`mailto:?subject=${encodeURIComponent(story.title)}&body=${encodeURIComponent(shareUrl)}`}>
            Email
          </a>
        </div>

        <div className="story-newsletter">
          <h3>Get the next story first</h3>
          <NewsletterForm />
        </div>

        <Link className="back-link" href="/stories">
          <ArrowLeft size={14} /> All stories
        </Link>
      </section>

      <SiteFooter />
    </main>
  );
}
