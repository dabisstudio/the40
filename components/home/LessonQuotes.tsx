import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCities, getStories } from "@/lib/content";

/**
 * Giant lesson pull-quotes as act anchors. Homepage display strips the
 * sample-data honesty prefixes for typographic cleanliness; the full
 * marked copy remains on the story detail pages and in /the-40.
 */
function cleanLessonBody(body: string): string {
  return body.replace(/^Illustrative placeholder lesson:\s*/, "").trim();
}

export async function LessonQuotes() {
  const [stories, cities] = await Promise.all([getStories(), getCities()]);
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const items = stories
    .flatMap((s) =>
      s.lessons.slice(0, 2).map((lesson, i) => ({
        story: s,
        lesson,
        tag: `STORY ${s.number} · ${cityBySlug.get(s.citySlug)?.name.toUpperCase() ?? "THE 40"} · LESSON ${i + 1}`,
      }))
    )
    .slice(0, 3);

  return (
    <div className="lesson-quotes">
      {items.map((it, i) => (
        <figure key={`${it.story.slug}-${i}`} className="lesson-quote">
          <blockquote>“{it.lesson.title}”</blockquote>
          <figcaption>
            <span className="lesson-tag">{it.tag}</span>
            <span className="lesson-body">{cleanLessonBody(it.lesson.body)}</span>
            <Link className="lesson-link" href={`/stories/${it.story.slug}`}>
              Read the story <ArrowRight size={13} />
            </Link>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
