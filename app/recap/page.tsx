import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { RecapExperience } from "@/components/recap/RecapExperience";
import { getCities, getStories } from "@/lib/content";
import { filmMinutesFor } from "@/lib/recap";

export const metadata: Metadata = {
  title: "Season recap",
  description:
    "Your season in 40 — stamps, minutes, rank, and your own answer, told back to you.",
  ...pageShareMeta("recap", "THE 40 — Season recap"),
};

export default async function RecapPage() {
  const [cities, stories] = await Promise.all([getCities(), getStories()]);
  const filmMinutes: Record<string, number> = {};
  for (const s of stories) filmMinutes[s.slug] = filmMinutesFor(s.episode.duration);
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Wrapped for the journey"
        title="Recap"
        lede="Everything you stamped, watched, and answered this season — counted up and handed back."
      />
      <section className="recap-wrap" aria-label="Season recap">
        <RecapExperience
          cities={cities.map((c) => ({ slug: c.slug, name: c.name, number: c.number }))}
          filmMinutes={filmMinutes}
        />
      </section>
      <SiteFooter />
    </main>
  );
}
