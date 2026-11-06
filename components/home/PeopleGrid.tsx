import Image from "next/image";
import Link from "next/link";
import { getCities, getPeople, getStories } from "@/lib/content";

/**
 * Image-led portrait grid: pure imagery until hover/focus reveals
 * name, role, city and lesson. Captions always visible on touch.
 */
export async function PeopleGrid() {
  const [people, cities, stories] = await Promise.all([
    getPeople(),
    getCities(),
    getStories(),
  ]);
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  // Homepage display strips the sample-data honesty prefix for typographic
  // cleanliness; the full marked roles remain on the /people detail pages.
  const cleanRole = (role: string) => role.replace(/^Illustrative character\s*·\s*/, "");
  const lessonByPerson = new Map(
    stories
      .filter((s) => s.lessons[0])
      .map((s) => [s.personSlug, s.lessons[0].title])
  );

  return (
    <ol className="people-grid-home">
      {people.map((p, i) => {
        const city = cityBySlug.get(p.citySlug);
        return (
          <li key={p.slug}>
            <Link href={`/people/${p.slug}`} className="person-figure">
              <Image
                src={p.portrait}
                alt=""
                fill
                sizes="(max-width: 620px) 100vw, (max-width: 1100px) 50vw, 25vw"
                className="person-img"
              />
              <span className="person-veil" aria-hidden="true" />
              <span className="person-num">{String(i + 1).padStart(2, "0")}/40</span>
              <span className="person-caption">
                <strong>{p.name}</strong>
                <small>{cleanRole(p.role)}</small>
                <small className="person-lesson">
                  {city ? `${city.name} · ` : ""}
                  {lessonByPerson.get(p.slug) ?? "Story in production"}
                </small>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
