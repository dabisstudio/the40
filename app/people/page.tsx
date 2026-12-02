import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getCities, getPeople } from "@/lib/content";

export const metadata: Metadata = {
  title: "People",
  description: "The forty people of THE 40 — one life, one city, one conversation at a time.",
  ...pageShareMeta("people", "THE 40 — People"),
};

export default async function PeopleIndexPage() {
  const [people, cities] = await Promise.all([getPeople(), getCities()]);
  const cityName = (slug: string) => cities.find((c) => c.slug === slug)?.name;

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="The cast"
        title="People"
        lede="Forty people across forty cities. Sample profiles below are editorial placeholders — real portraits arrive with the series."
      />
      <section className="people-grid" aria-label="All people">
        {people.map((person) => (
          <Link key={person.slug} className="person-tile" href={`/people/${person.slug}`}>
            <div className="person-tile-image">
              <Image
                src={person.portrait}
                alt={`Portrait of ${person.name} (editorial placeholder)`}
                fill
                sizes="(max-width: 900px) 100vw, 33vw"
              />
            </div>
            <div className="person-tile-body">
              <p className="story-number">
                {person.role.toUpperCase()}
                {cityName(person.citySlug) ? ` · ${cityName(person.citySlug)!.toUpperCase()}` : ""}
              </p>
              <h2>{person.name}</h2>
              <span className="story-card-link">
                Meet {person.name.split(" ")[0]} <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
