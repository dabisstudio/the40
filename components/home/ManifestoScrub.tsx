"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRhythm } from "../motion/RhythmContext";

const LINES = [
  "40 Cities.",
  "40 People.",
  "40 Stories.",
  "40 Lessons.",
  "What is worth your 40?",
];

function Word({
  progress,
  range,
  floor,
  children,
}: {
  progress: MotionValue<number>;
  range: [number, number];
  /** Resting opacity — must keep ≥3:1 contrast (paper 0.4, signal 0.75). */
  floor: number;
  children: string;
}) {
  const opacity = useTransform(progress, range, [floor, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

/**
 * Full-viewport manifesto interstitial: the brand lines scrub in
 * word-by-word on scroll. Renders in final state when reduced.
 */
export function ManifestoScrub() {
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useRhythm();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const totalWords = LINES.reduce((n, line) => n + line.split(" ").length, 0);
  let cursor = 0;

  return (
    <section className="manifesto-scrub" id="manifesto" ref={ref} aria-label="THE 40 manifesto">
      <a className="skip-link" href="#chapter-01">
        Skip manifesto
      </a>
      <div className="manifesto-sticky">
        <p className="manifesto-lines">
          {LINES.map((line, li) => {
            const lineWords = line.split(" ");
            const start = cursor;
            cursor += lineWords.length;
            return (
              <span
                key={line}
                className={li === LINES.length - 1 ? "manifesto-line question" : "manifesto-line"}
              >
                {lineWords.map((w, wi) => {
                  const i = start + wi;
                  const range: [number, number] = [
                    i / totalWords,
                    Math.min(1, (i + 1.5) / totalWords),
                  ];
                  const floor = li === LINES.length - 1 ? 0.75 : 0.4;
                  return reduced ? (
                    <span key={wi}>{w} </span>
                  ) : (
                    <Word key={wi} progress={scrollYProgress} range={range} floor={floor}>
                      {`${w} `}
                    </Word>
                  );
                })}
              </span>
            );
          })}
        </p>
      </div>
    </section>
  );
}
