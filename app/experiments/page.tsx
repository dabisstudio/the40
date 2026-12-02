import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { getExperiments } from "@/lib/content";

export const metadata: Metadata = {
  title: "Experiments",
  description: "Small field experiments from the road — THE 40 testing attention, one city at a time.",
  ...pageShareMeta("experiments", "THE 40 — Experiments"),
};

export default async function ExperimentsIndexPage() {
  const experiments = await getExperiments();

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Field notes"
        title="Experiments"
        lede="Small provocations we run in each city — illustrative placeholders for the series' living laboratory."
      />
      <section className="prose-list" aria-label="All experiments">
        {experiments.map((exp) => (
          <Link key={exp.slug} className="next-story" href={`/experiments/${exp.slug}`}>
            <span className="next-kicker">
              Experiment {exp.number} · {exp.status === "ongoing" ? "Ongoing" : "Complete"}{" "}
              <ArrowRight size={14} />
            </span>
            <span className="next-title">{exp.title}</span>
            <span className="prose-list-standfirst">{exp.premise}</span>
          </Link>
        ))}
      </section>
      <SiteFooter />
    </main>
  );
}
