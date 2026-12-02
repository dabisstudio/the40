import type { Metadata } from "next";
import { pageShareMeta } from "@/lib/social/paths";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getPerson } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: "The mission of THE 40 and its host, Alieu Jagne — a 40MinFit Original.",
  ...pageShareMeta("about", "THE 40 — About"),
};

export default async function AboutPage() {
  const host = await getPerson("alieu-jagne");

  return (
    <main>
      <SiteHeader />
      <PageHero
        eyebrow="About"
        title="Forty cities. One question."
        lede="THE 40 is a documentary series about people, places, movement, and the experiences that make us human. A 40MinFit Original."
      />

      <section className="article-body" aria-label="Our mission">
        <Eyebrow tone="light" rule>
          The mission
        </Eyebrow>
        <p>
          We travel to forty cities and sit with forty people for forty unbroken minutes each —
          asking how they live, what they carry, and what they would keep if they could keep only
          what matters.
        </p>
        <p>
          Every episode ends with one question — <em>what is worth your 40?</em> — and every answer
          joins an archive of human values: forty stories, forty lessons, one shared portrait.
        </p>
      </section>

      {host ? (
        <section className="person-card" aria-label="Your host">
          <div className="person-portrait">
            <Image
              src={host.portrait}
              alt={`Portrait of ${host.name} (editorial placeholder)`}
              fill
              sizes="(max-width: 700px) 100vw, 280px"
            />
          </div>
          <div className="person-copy">
            <Eyebrow tone="light" rule>
              Your host
            </Eyebrow>
            <h2>{host.name}</h2>
            <p className="person-role">{host.role}</p>
            <p>
              Alieu travels from city to city asking one question of everyone he meets: what is a
              life well spent? <em>(Profile and portrait are editorial placeholders.)</em>
            </p>
            <p>
              <Link className="text-link" href={`/people/${host.slug}`}>
                View host profile →
              </Link>
            </p>
          </div>
        </section>
      ) : null}

      <section className="stories-more">
        <p>
          Want to be part of it? <Link href="/participate">Participate →</Link>
        </p>
      </section>
      <SiteFooter />
    </main>
  );
}
