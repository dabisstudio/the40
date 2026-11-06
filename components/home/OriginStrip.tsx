import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCities, getStories } from "@/lib/content";
import { Eyebrow } from "../ui/Eyebrow";

const STEPS = [
  { n: "01", title: "City", body: "We arrive where life is already happening — no studios, no sets." },
  { n: "02", title: "Person", body: "One human being, met on their own ground, on their own terms." },
  { n: "03", title: "Story", body: "Forty unhurried minutes. One conversation, filmed with patience." },
  {
    n: "04",
    title: "Lesson",
    body: "What survives the edit: the sentence worth carrying to the next city.",
  },
  { n: "05", title: "Your 40", body: "The question comes home. What is worth your 40?" },
];

/** The 5-step method diagram + honest origin note (no invented specifics). */
export async function OriginStrip() {
  const [stories, cities] = await Promise.all([getStories(), getCities()]);
  const first = stories[0];
  const city = first ? cities.find((c) => c.slug === first.citySlug) : undefined;

  return (
    <div className="origin-strip">
      <div className="origin-note">
        <Eyebrow tone="light" rule>
          How a story becomes a lesson
        </Eyebrow>
        <p className="origin-first">
          Interview Nº {first?.number ?? "001"}
          {city ? (
            <>
              {" "}
              — {city.name}, {city.country}
            </>
          ) : null}
          .
        </p>
        <p className="origin-sub">
          Every lesson on this page traces back to a forty-minute conversation.
          Names, faces and field notes on this preview site are illustrative
          placeholders until the real films wrap.
        </p>
        <Link className="text-link light-link" href="/the-40">
          Read the full manifesto <ArrowRight size={15} />
        </Link>
      </div>
      <ol className="origin-steps">
        {STEPS.map((s) => (
          <li key={s.n}>
            <span className="origin-n">{s.n}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
