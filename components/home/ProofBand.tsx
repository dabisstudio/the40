import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCities, getPeople, getStories } from "@/lib/content";
import { Eyebrow } from "../ui/Eyebrow";
import { CountUp } from "./CountUp";

/** Live proof band: exact figures computed from content, each linking to its receipt. */
export async function ProofBand() {
  const [cities, people, stories] = await Promise.all([
    getCities(),
    getPeople(),
    getStories(),
  ]);
  const filmed = cities.filter((c) => c.status === "now-showing").length;
  const lessons = stories.reduce((n, s) => n + s.lessons.length, 0);
  const minutes = stories.length * 40;
  const stats = [
    { value: filmed, brace: "{40}", label: "Cities filmed", href: "/cities" },
    { value: people.length, brace: "{40}", label: "People interviewed", href: "/people" },
    { value: minutes, brace: "{1600}", label: "Minutes of film", href: "/episodes" },
    { value: lessons, brace: "{40}", label: "Lessons published", href: "/stories" },
  ];

  return (
    <section className="proof-band" aria-label="THE 40 in numbers">
      <Eyebrow tone="light" rule>
        Proof, not promises
      </Eyebrow>
      <div className="proof-grid">
        {stats.map((s) => (
          <Link key={s.label} className="proof-stat" href={s.href}>
            <span className="proof-number">
              <CountUp value={s.value} />
              <span className="proof-brace">{s.brace}</span>
            </span>
            <span className="proof-label">{s.label}</span>
            <span className="proof-receipt">
              See the receipt <ArrowUpRight size={12} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
