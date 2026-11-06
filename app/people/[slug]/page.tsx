import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { getCities, getPeople, getPerson, getStories } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const people = await getPeople();
  return people.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) return { title: "Person not found" };
  return {
    title: person.name,
    description: person.intro,
    openGraph: {
      type: "profile",
      title: `${person.name} | THE 40`,
      description: person.intro,
      url: `${SITE_URL}/people/${person.slug}`,
      images: [{ url: person.portrait }],
    },
  };
}

export default async function PersonDetailPage({ params }: Props) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) notFound();

  const [cities, stories] = await Promise.all([getCities(), getStories()]);
  const city = cities.find((c) => c.slug === person.citySlug);
  const personStories = stories.filter((s) => s.personSlug === person.slug);
  const shareUrl = `${SITE_URL}/people/${person.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    description: person.intro,
    image: [person.portrait],
    url: shareUrl,
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <section className="story-hero person-hero">
        <Image
          src={person.portrait}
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
            <Link href="/people">People</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{person.name}</span>
          </nav>
          <Eyebrow tone="light" rule>
            {person.role}
            {city ? ` · ${city.name}` : ""}
          </Eyebrow>
          <h1>{person.name}</h1>
          <p className="story-standfirst">{person.intro}</p>
        </div>
      </section>

      <section className="person-detail" aria-label={`About ${person.name}`}>
        <Eyebrow tone="light" rule>
          In their words
        </Eyebrow>
        <blockquote className="person-quote">“{person.quote}”</blockquote>
        {city ? (
          <p className="person-city-line">
            From{" "}
            <Link href={`/cities/${city.slug}`}>
              {city.name}, {city.country}
            </Link>
          </p>
        ) : null}

        {personStories.length > 0 ? (
          <div className="person-stories">
            <Eyebrow tone="light" rule>
              Stories
            </Eyebrow>
            {personStories.map((s) => (
              <Link key={s.slug} className="next-story" href={`/stories/${s.slug}`}>
                <span className="next-kicker">
                  Story {s.number} <ArrowRight size={14} />
                </span>
                <span className="next-title">{s.title}</span>
              </Link>
            ))}
          </div>
        ) : null}

        <ShareButtons url={shareUrl} title={person.name} label={`Share ${person.name.split(" ")[0]}’s profile`} />

        <Link className="back-link" href="/people">
          <ArrowLeft size={14} /> All people
        </Link>
      </section>

      <SiteFooter />
    </main>
  );
}
