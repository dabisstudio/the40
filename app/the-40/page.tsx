import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "The 40",
  description: "The philosophy behind THE 40 — why forty cities, forty people, and forty minutes.",
};

const TENETS = [
  {
    n: "40",
    title: "Forty cities",
    body: "Not capitals alone — harbours, medinas, night-bus routes. The series goes where life is lived at full volume and at full quiet.",
  },
  {
    n: "40",
    title: "Forty people",
    body: "One person per city, chosen for depth rather than fame. Dyers, drivers, fishermen, founders — anyone with a life worth sitting inside for forty minutes.",
  },
  {
    n: "40",
    title: "Forty minutes",
    body: "Every conversation runs forty unbroken minutes. Long enough to get past performance; short enough to demand honesty.",
  },
  {
    n: "01",
    title: "One question",
    body: "Every episode closes with the same question: what is worth your 40? Forty answers become a portrait of what humans value.",
  },
];

export default function The40Page() {
  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="Philosophy"
        title="The 40"
        lede="A manifesto in four numbers: forty cities, forty people, forty minutes, one question."
      />
      <section className="manifesto" aria-label="The manifesto">
        {TENETS.map((t, i) => (
          <div key={t.title} className="manifesto-row">
            <span className="lesson-index" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <Eyebrow tone="light" rule>
                {t.n}
              </Eyebrow>
              <h2>{t.title}</h2>
              <p>{t.body}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="stories-more">
        <p>
          Read the stories —{" "}
          <Link href="/stories">start with Story 001</Link>.
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
