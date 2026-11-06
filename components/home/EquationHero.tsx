import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { getCity, getFeaturedStory } from "@/lib/content";
import { CyclingWord } from "./CyclingWord";

/**
 * Equation-fork hero: giant wordmark, brand equation with a cycling final
 * word, one deck sentence, dual-track CTAs, scroll cue, coordinate readout.
 */
export async function EquationHero() {
  const story = await getFeaturedStory();
  const city = await getCity(story.citySlug);
  const readout = city?.coordinates
    ? `${Math.abs(city.coordinates.lat).toFixed(2)}°${city.coordinates.lat >= 0 ? "N" : "S"} — ${Math.abs(city.coordinates.lon).toFixed(2)}°${city.coordinates.lon >= 0 ? "E" : "W"} · ${city.name.toUpperCase()} ${city.number}/40`
    : "CITY 01/40";

  return (
    <section className="eq-hero" id="top" aria-label="THE 40 introduction">
      <p className="eq-eyebrow">A 40MinFit Original · A cinematic atlas</p>
      <h1 className="eq-title">
        THE40<span aria-hidden="true">.</span>
      </h1>
      <p className="eq-equation">
        40 Cities <span aria-hidden="true">×</span> 40 People{" "}
        <span aria-hidden="true">=</span> 40{" "}
        <CyclingWord words={["Stories", "Lessons", "Voices", "Questions"]} />
      </p>
      <p className="eq-deck">
        An exploration of people, places, movement and the experiences that make
        us human — one forty-minute encounter at a time.
      </p>
      <div className="cta-row">
        <Link className="cta primary" href="/stories">
          Read the 40 stories <ArrowRight size={15} />
        </Link>
        <Link className="cta" href="/participate">
          What is worth your 40? <ArrowRight size={15} />
        </Link>
      </div>
      <div className="eq-foot">
        <a className="eq-scroll" href="#manifesto">
          Scroll to enter <ArrowDown size={14} />
        </a>
        <p className="eq-readout">{readout}</p>
      </div>
    </section>
  );
}
