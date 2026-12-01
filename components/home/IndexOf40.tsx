import Link from "next/link";
import { getCities } from "@/lib/content";
import { FOOTER_LINKS } from "@/lib/site";
import { StampedFlag } from "../passport/StampedFlag";
import { Clock } from "./Clock";

const FLAG: Record<string, string> = {
  "now-showing": "Now showing",
  "in-production": "In production",
  "coming-soon": "Coming soon",
};

/**
 * The sitemap-award moment as a homepage section: every city row with
 * status flags, full navigation, dual live clocks, keyboard hints.
 */
export async function IndexOf40() {
  const cities = await getCities();
  const featured = cities.find((c) => c.status === "now-showing") ?? cities[0];
  const remaining = Math.max(0, 40 - cities.length);

  return (
    <section className="index-40" aria-label="Index of 40">
      <div className="index-head">
        <p className="eyebrow">
          The index <span />
        </p>
        <h2>Every entry has a number. Jump straight in.</h2>
      </div>
      <div className="index-grid">
        <div className="index-cities">
          <ol>
            {cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/cities/${c.slug}`}>
                  <span className="index-num">{c.number}</span>
                  <span className="index-name">{c.name}</span>
                  <span className="index-country">{c.country}</span>
                  <StampedFlag citySlug={c.slug} status={c.status} label={FLAG[c.status] ?? c.status} />
                </Link>
              </li>
            ))}
            <li className="index-more" aria-label={`${remaining} more chapters in production`}>
              <span className="index-num">···</span>
              <span className="index-name">+ {remaining} chapters</span>
              <span className="index-country">In production</span>
              <span className="index-flag coming-soon">Soon</span>
            </li>
          </ol>
        </div>
        <div className="index-side">
          <div className="index-clocks">
            <Clock label="Your time" />
            {featured?.timezone ? (
              <Clock timeZone={featured.timezone} label={`${featured.name} time`} />
            ) : null}
          </div>
          <nav className="index-nav" aria-label="Full site index">
            {FOOTER_LINKS.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="index-hint">
            Tip: the search page answers to names, cities and lessons alike.
          </p>
        </div>
      </div>
    </section>
  );
}
