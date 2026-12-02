"use client";

// THE 40 — continue-your-journey rail (homepage). Next unstamped city,
// resume-reading card, passport shortcut. Reads passport + visits after
// mount; self-tests storage and says so visibly when saving is broken.

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  browserStore as passportStore,
  loadPassport,
  stampCount,
  type Passport,
} from "@/lib/passport";
import {
  browserStore as visitStore,
  loadVisits,
  nextCity,
  resumeCandidate,
  storageWorks,
  type VisitLog,
} from "@/lib/visits";

export interface RailCity {
  slug: string;
  name: string;
  country: string;
  number: string;
  status: string;
  tagline: string;
  image: string;
}

export interface RailStory {
  slug: string;
  title: string;
  citySlug: string;
}

export function ContinueRail({ cities, stories }: { cities: RailCity[]; stories: RailStory[] }) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [visits, setVisits] = useState<VisitLog | null>(null);
  const [storeOk, setStoreOk] = useState(true);

  useEffect(() => {
    setPassport(loadPassport(passportStore()));
    setVisits(loadVisits(visitStore()));
    setStoreOk(storageWorks(visitStore()));
  }, []);

  if (!passport || !visits) return null;

  const stamped = new Set(Object.keys(passport.stamps));
  const wanted = new Set(Object.keys(passport.want));
  const next = nextCity(cities, stamped, wanted);
  const resume = resumeCandidate(visits);
  const resumeStory = resume ? stories.find((s) => s.slug === resume.slug) : undefined;
  const count = stampCount(passport);

  return (
    <section className="continue-rail" id="continue" aria-label="Continue your journey">
      <div className="continue-head">
        <p className="eyebrow">
          Your journey <span />
        </p>
        <h2>
          {String(count).padStart(2, "0")}/40 — {count === 0 ? "begin anywhere." : "keep going."}
        </h2>
      </div>
      {!storeOk && (
        <p className="passport-warn" role="alert">
          Progress saving is unavailable in this browser — your journey won&apos;t be remembered here.
        </p>
      )}
      <div className="continue-cards">
        {next ? (
          <Link className="continue-card next" href={`/cities/${next.slug}`}>
            <span className="continue-kicker">{next.mode === "watchlist" ? "From your list" : next.mode === "continue" ? "Up next" : "On the horizon"}</span>
            <span className="continue-city">
              <span className="continue-num">{next.number}</span>
              <span className="continue-name">{next.name}</span>
            </span>
            <span className="continue-tag">{next.tagline}</span>
            <span className="continue-cta">{next.mode === "premiere" ? "See what's coming →" : "Visit the city →"}</span>
          </Link>
        ) : (
          <Link className="continue-card next" href="/recap">
            <span className="continue-kicker">Atlas complete</span>
            <span className="continue-city">
              <span className="continue-num">40</span>
              <span className="continue-name">Every stamp claimed</span>
            </span>
            <span className="continue-tag">One of the 40. Wrap the season.</span>
            <span className="continue-cta">See your recap →</span>
          </Link>
        )}
        {resume && resumeStory ? (
          <Link className="continue-card resume" href={`/stories/${resume.slug}`}>
            <span className="continue-kicker">Resume reading</span>
            <span className="continue-title">{resumeStory.title}</span>
            <span className="continue-progress" aria-hidden="true">
              <span style={{ width: `${Math.round(resume.progress * 100)}%` }} />
            </span>
            <span className="continue-cta">Pick up at {Math.round(resume.progress * 100)}% →</span>
          </Link>
        ) : (
          <Link className="continue-card resume" href="/stories">
            <span className="continue-kicker">The archive</span>
            <span className="continue-title">Every story, numbered.</span>
            <span className="continue-cta">Browse stories →</span>
          </Link>
        )}
        <Link className="continue-card passport" href="/passport">
          <span className="continue-kicker">Passport</span>
          <span className="continue-title">
            {String(count).padStart(2, "0")}/40 stamped
          </span>
          <span className="continue-cta">Open the book →</span>
        </Link>
      </div>
    </section>
  );
}
