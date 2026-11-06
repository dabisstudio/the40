"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface StoryHit {
  slug: string;
  title: string;
  standfirst: string;
  number: string;
}
interface PersonHit {
  slug: string;
  name: string;
  role: string;
  intro: string;
}
interface CityHit {
  slug: string;
  name: string;
  country: string;
  tagline: string;
}

interface Props {
  initialQuery: string;
  stories: StoryHit[];
  people: PersonHit[];
  cities: CityHit[];
}

export function SearchClient({ initialQuery, stories, people, cities }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  const q = query.trim().toLowerCase();
  const matchedStories = useMemo(
    () =>
      q
        ? stories.filter((s) =>
            `${s.title} ${s.standfirst} ${s.number}`.toLowerCase().includes(q)
          )
        : stories,
    [q, stories]
  );
  const matchedPeople = useMemo(
    () =>
      q
        ? people.filter((p) => `${p.name} ${p.role} ${p.intro}`.toLowerCase().includes(q))
        : people,
    [q, people]
  );
  const matchedCities = useMemo(
    () =>
      q
        ? cities.filter((c) =>
            `${c.name} ${c.country} ${c.tagline}`.toLowerCase().includes(q)
          )
        : cities,
    [q, cities]
  );
  const total = matchedStories.length + matchedPeople.length + matchedCities.length;

  return (
    <section className="search-page" aria-label="Search results">
      <form
        className="search-page-box"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = query.trim();
          router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
        }}
      >
        <label className="sr-only" htmlFor="page-search">
          Search stories, people, cities
        </label>
        <input
          id="page-search"
          type="search"
          placeholder="Search stories, people, cities…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="outline-pill">
          Search
        </button>
      </form>

      <p className="search-count" role="status">
        {q ? (
          <>
            {total} result{total === 1 ? "" : "s"} for “{query.trim()}”
          </>
        ) : (
          <>Browse everything — {total} entries.</>
        )}
      </p>

      {matchedStories.length > 0 ? (
        <div className="search-group">
          <h2>Stories</h2>
          <ul>
            {matchedStories.map((s) => (
              <li key={s.slug}>
                <Link href={`/stories/${s.slug}`}>
                  <span className="story-number">STORY {s.number}</span>
                  <span className="search-title">{s.title}</span>
                  <span className="search-snippet">{s.standfirst}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {matchedPeople.length > 0 ? (
        <div className="search-group">
          <h2>People</h2>
          <ul>
            {matchedPeople.map((p) => (
              <li key={p.slug}>
                <Link href={`/people/${p.slug}`}>
                  <span className="story-number">{p.role.toUpperCase()}</span>
                  <span className="search-title">{p.name}</span>
                  <span className="search-snippet">{p.intro}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {matchedCities.length > 0 ? (
        <div className="search-group">
          <h2>Cities</h2>
          <ul>
            {matchedCities.map((c) => (
              <li key={c.slug}>
                <Link href={`/cities/${c.slug}`}>
                  <span className="story-number">{c.country.toUpperCase()}</span>
                  <span className="search-title">{c.name}</span>
                  <span className="search-snippet">{c.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {total === 0 ? (
        <p className="search-empty">
          Nothing found. Try a city (“Dakar”), a name (“Yasmine”), or a word (“patience”).
        </p>
      ) : null}
    </section>
  );
}
