import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Eyebrow } from "../ui/Eyebrow";
import { OutlinePill } from "../ui/OutlinePill";
import { getFeaturedStory } from "@/lib/content";

/** Split a headline into two balanced lines for the editorial break. */
function splitLines(text: string): [string, string] {
  const words = text.split(" ").filter(Boolean);
  if (words.length < 2) return [text, ""];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

export async function FeaturedStory() {
  const story = await getFeaturedStory();
  const href = `/stories/${story.slug}`;
  const [titleA, titleB] = splitLines(story.title);
  const lede = story.standfirst.split("—")[0].trim();
  const ledeWords = lede.split(" ").filter(Boolean);
  const ledeCut = Math.max(1, ledeWords.length - 2);
  const ledeA = ledeWords.slice(0, ledeCut).join(" ");
  const ledeB = ledeWords.slice(ledeCut).join(" ");

  return (
    <article className="featured-story">
      <Image
        src={story.cover}
        alt=""
        fill
        sizes="(max-width: 900px) 100vw, 50vw"
        className="featured-bg"
      />
      <div className="featured-shade" aria-hidden="true" />
      <div className="feature-copy">
        <Eyebrow tone="light" rule>
          Featured story
        </Eyebrow>
        <p className="story-number">THE 40 / STORY {story.number}</p>
        <h2>
          {titleA}
          {titleB ? (
            <>
              <br />
              {titleB}
            </>
          ) : null}
        </h2>
        <p>
          {ledeA}
          {ledeB ? (
            <>
              <br />
              {ledeB}
            </>
          ) : null}
        </p>
        <OutlinePill href={href}>
          Watch the episode <ArrowRight size={14} />
        </OutlinePill>
        <Link className="all-stories-link" href="/stories">
          View all stories <ArrowRight size={13} />
        </Link>
      </div>
      <Link className="duration-play" href={href} aria-label={`Play featured story, ${story.episode.duration}`}>
        <Play size={18} fill="currentColor" />
        <span>{story.episode.duration}</span>
      </Link>
    </article>
  );
}
