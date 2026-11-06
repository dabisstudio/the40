"use client";

import { useEffect, useState } from "react";
import { useRhythm } from "../motion/RhythmContext";

/** Hero word cycler. Static first word when motion is reduced. */
export function CyclingWord({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const { reduced } = useRhythm();
  useEffect(() => {
    if (reduced || words.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2400);
    return () => window.clearInterval(id);
  }, [reduced, words.length]);
  return <span className="cycling-word">{reduced ? words[0] : words[index]}</span>;
}
