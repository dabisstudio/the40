import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { PassportBook } from "@/components/passport/PassportBook";
import { getCities, getStories } from "@/lib/content";

export const metadata: Metadata = {
  title: "Passport",
  description:
    "Your THE 40 passport — stamp every city as its story premieres and carry 40 proof marks home.",
  ...pageShareMeta("passport", "THE 40 — Passport"),
};

export default async function PassportPage() {
  const [cities, stories] = await Promise.all([getCities(), getStories()]);
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="The collection"
        title="Passport"
        lede="Forty cities, forty stamps. Claim each one as its story premieres — this book lives in your browser until accounts arrive."
      />
      <section className="passport-wrap" aria-label="Passport stamp book">
        <PassportBook
          cities={cities.map((c) => ({
            slug: c.slug,
            name: c.name,
            country: c.country,
            number: c.number,
            status: c.status,
          }))}
          stories={stories.map((s) => ({ slug: s.slug, title: s.title, citySlug: s.citySlug }))}
        />
      </section>
      <SiteFooter />
    </main>
  );
}
