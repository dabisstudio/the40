import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCities, getFeaturedStory } from "@/lib/content";
import { Eyebrow } from "../ui/Eyebrow";
import { Clock } from "./Clock";

/** Closing act: the signature question, dual CTA, city line, giant wordmark. */
export async function Finale() {
  const story = await getFeaturedStory();
  const cities = await getCities();
  const city = cities.find((c) => c.slug === story.citySlug) ?? cities[0];

  return (
    <section className="finale" aria-label="What is worth your 40?">
      <Eyebrow tone="light" rule>
        The closing question
      </Eyebrow>
      <h2 className="finale-question">
        What is worth
        <br />
        <em>your 40?</em>
      </h2>
      <div className="cta-row">
        <Link className="cta primary" href="/stories">
          Start reading <ArrowRight size={15} />
        </Link>
        <Link className="cta" href="/participate">
          Step into the story <ArrowRight size={15} />
        </Link>
      </div>
      <p className="finale-passport">
        <Link href="/passport">Collecting the journey? Open your passport →</Link>
      </p>
      {city ? (
        <div className="finale-meta">
          <p className="finale-city">
            Currently filming — {city.name}, {city.country}
          </p>
          {city.timezone ? <Clock timeZone={city.timezone} label={`${city.name} time`} /> : null}
        </div>
      ) : null}
      <p className="finale-mark" aria-hidden="true">
        THE40.
      </p>
    </section>
  );
}
