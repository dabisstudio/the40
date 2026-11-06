import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getCities, getPeople, getStories } from "@/lib/content";

const EYEBROW: Record<string, string> = {
  "now-showing": "Latest film",
  "in-production": "In production",
  "coming-soon": "Coming soon",
};

/**
 * Numbered story ledger: No. / City / Person / Lesson rows with a
 * hover/focus cover reveal. Each row is a single stretched link.
 */
export async function StoryTable() {
  const [stories, cities, people] = await Promise.all([
    getStories(),
    getCities(),
    getPeople(),
  ]);
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const personBySlug = new Map(people.map((p) => [p.slug, p]));
  const remaining = Math.max(0, 40 - stories.length);

  return (
    <ol className="story-index" aria-label="Story index">
      {stories.map((story) => {
        const city = cityBySlug.get(story.citySlug);
        const person = personBySlug.get(story.personSlug);
        const lesson = story.lessons[0];
        return (
          <li key={story.slug} className="story-row">
            <Link
              className="story-row-link"
              href={`/stories/${story.slug}`}
              aria-label={`${story.number} — ${story.title}`}
            />
            <span className="story-cell num">
              <strong>{story.number}</strong>
              <small>{city ? (EYEBROW[city.status] ?? "") : ""}</small>
            </span>
            <span className="story-cell city">
              <strong>{city?.name ?? "—"}</strong>
              <small>{city?.country ?? ""}</small>
            </span>
            <span className="story-cell person">{person?.name ?? "—"}</span>
            <span className="story-cell lesson">{lesson?.title ?? "—"}</span>
            <span className="story-cell open" aria-hidden="true">
              <ArrowUpRight size={18} />
            </span>
            <span className="story-reveal" aria-hidden="true">
              {story.cover ? <Image src={story.cover} alt="" width={360} height={225} /> : null}
            </span>
          </li>
        );
      })}
      <li className="story-row more">
        <span className="story-cell num">
          <strong>···</strong>
          <small>In production</small>
        </span>
        <span className="story-cell city">
          <strong>+ {remaining} chapters</strong>
          <small>To be filmed</small>
        </span>
        <span className="story-cell person">The atlas grows</span>
        <span className="story-cell lesson">One city at a time</span>
        <span className="story-cell open" aria-hidden="true">
          <ArrowUpRight size={18} />
        </span>
      </li>
    </ol>
  );
}
