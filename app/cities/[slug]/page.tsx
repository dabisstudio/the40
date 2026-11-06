import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ShareButtons } from "@/components/ui/ShareButtons";
import { getCities, getCity, getPeople, getStories } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await getCity(slug);
  if (!city) return { title: "City not found" };
  return {
    title: `${city.name}, ${city.country}`,
    description: city.tagline,
    openGraph: {
      type: "article",
      title: `${city.name} | THE 40`,
      description: city.tagline,
      url: `${SITE_URL}/cities/${city.slug}`,
      images: [{ url: city.image }],
    },
  };
}

export default async function CityDetailPage({ params }: Props) {
  const { slug } = await params;
  const city = await getCity(slug);
  if (!city) notFound();

  const [people, stories] = await Promise.all([getPeople(), getStories()]);
  const cityPeople = people.filter((p) => p.citySlug === city.slug);
  const cityStories = stories.filter((s) => s.citySlug === city.slug);
  const shareUrl = `${SITE_URL}/cities/${city.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "City",
    name: city.name,
    description: city.tagline,
    image: [city.image],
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
          src={city.image}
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
            <Link href="/cities">Cities</Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{city.name}</span>
          </nav>
          <Eyebrow tone="light" rule>
            THE 40 / City {city.number} · {city.country}
          </Eyebrow>
          <h1>{city.name}</h1>
          <p className="story-standfirst">{city.tagline}</p>
        </div>
      </section>

      <section className="city-detail" aria-label={`About ${city.name}`}>
        {cityPeople.length > 0 ? (
          <div className="city-block">
            <Eyebrow tone="light" rule>
              People of {city.name}
            </Eyebrow>
            <div className="explore-cards">
              {cityPeople.map((p) => (
                <Link key={p.slug} className="explore-card" href={`/people/${p.slug}`}>
                  <p className="story-number">{p.role.toUpperCase()}</p>
                  <h3>{p.name}</h3>
                  <p>{p.intro}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {cityStories.length > 0 ? (
          <div className="city-block">
            <Eyebrow tone="light" rule>
              Stories from {city.name}
            </Eyebrow>
            {cityStories.map((s) => (
              <Link key={s.slug} className="next-story" href={`/stories/${s.slug}`}>
                <span className="next-kicker">
                  Story {s.number} <ArrowRight size={14} />
                </span>
                <span className="next-title">{s.title}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="city-empty">
            The {city.name} story is still on the road — check back soon.
          </p>
        )}

        <ShareButtons url={shareUrl} title={`${city.name} | THE 40`} label={`Share ${city.name}`} />

        <Link className="back-link" href="/cities">
          <ArrowLeft size={14} /> All cities
        </Link>
      </section>

      <SiteFooter />
    </main>
  );
}
