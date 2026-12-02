import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getCities } from "@/lib/content";

export const metadata: Metadata = {
  title: "Cities",
  description: "The forty cities of THE 40 — from Marrakech to London and everywhere the road leads.",
  ...pageShareMeta("cities", "THE 40 — Cities"),
};

export default async function CitiesIndexPage() {
  const cities = await getCities();

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="The map"
        title="Cities"
        lede="Forty cities, forty ways of living. Each one gives the series a person, a story, and a lesson to carry onward."
      />
      <section className="city-index-grid" aria-label="All cities">
        {cities.map((city) => (
          <Link key={city.slug} className="city-index-card" href={`/cities/${city.slug}`}>
            <div className="city-index-image">
              <Image src={city.image} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" />
            </div>
            <div className="city-index-body">
              <p className="story-number">
                CITY {city.number} · {city.country.toUpperCase()}
              </p>
              <h2>{city.name}</h2>
              <p className="city-index-tagline">{city.tagline}</p>
              <span className="story-card-link">
                Explore {city.name} <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
