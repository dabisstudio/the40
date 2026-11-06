import Link from "next/link";
import {
  getCities,
  getExperiments,
  getJournalPosts,
  getPeople,
  getStories,
} from "@/lib/content";

interface Entry {
  href: string;
  text: string;
  date: string;
}

/** Dense timestamped log of everything published, newest first. */
export async function FieldLog() {
  const [stories, journal, experiments, cities, people] = await Promise.all([
    getStories(),
    getJournalPosts(),
    getExperiments(),
    getCities(),
    getPeople(),
  ]);
  const cityBySlug = new Map(cities.map((c) => [c.slug, c]));
  const personBySlug = new Map(people.map((p) => [p.slug, p]));
  const year = (iso: string) => `’${iso.slice(2, 4)}`;

  const entries: Entry[] = [
    ...stories.map((s) => ({
      href: `/stories/${s.slug}`,
      text: `${cityBySlug.get(s.citySlug)?.name ?? "Somewhere"} — ${personBySlug.get(s.personSlug)?.name.split(" ")[0] ?? "Someone"}. ${s.title}.`,
      date: year(s.publishedAt),
    })),
    ...journal.map((j) => ({
      href: `/journal/${j.slug}`,
      text: `Field note — ${j.title}.`,
      date: year(j.publishedAt),
    })),
    ...experiments.map((e) => ({
      href: `/experiments/${e.slug}`,
      text: `Experiment ${e.number} — ${e.title}. ${e.status === "complete" ? "Complete." : "Ongoing."}`,
      date: "’26",
    })),
  ];

  return (
    <section className="field-log" aria-label="Field log">
      <p className="field-log-head">
        Field log <span>{entries.length} entries + counting</span>
      </p>
      <ul>
        {entries.map((e) => (
          <li key={e.href}>
            <Link href={e.href}>
              <span className="field-date">{e.date}</span>
              <span className="field-text">{e.text}</span>
              <span className="field-go" aria-hidden="true">
                Open
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
