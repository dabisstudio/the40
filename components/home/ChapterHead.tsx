interface ChapterHeadProps {
  id: string;
  index: string; // "01"
  total?: string; // "04"
  kicker: string; // "the cities"
  title: string; // "40 Cities."
  lyric: string; // one lyrical line
  tone?: "ink" | "paper";
}

/** Numbered chapter opening: scene marker + echoed display title + lyric line. */
export function ChapterHead({
  id,
  index,
  total = "04",
  kicker,
  title,
  lyric,
  tone = "ink",
}: ChapterHeadProps) {
  return (
    <div className={tone === "ink" ? "chapter-head" : "chapter-head on-paper"} id={id}>
      <p className="chapter-meta">
        <span className="rec" aria-hidden="true" />
        <span>
          SCENE {index}/{total}
        </span>
        <span aria-hidden="true">·</span>
        <span>
          (chapter {index}) — {kicker}
        </span>
      </p>
      <h2 className="chapter-title" aria-label={title}>
        <span className="chapter-solid" aria-hidden="true">
          {title}
        </span>
        <span className="chapter-echo" aria-hidden="true">
          {title}
        </span>
      </h2>
      <p className="chapter-lyric">{lyric}</p>
    </div>
  );
}
