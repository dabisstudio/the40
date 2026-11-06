"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const CHAPTERS = [
  { id: "chapter-01", label: "01 Cities" },
  { id: "chapter-02", label: "02 People" },
  { id: "chapter-03", label: "03 Stories" },
  { id: "chapter-04", label: "04 Lessons" },
];

/** Sticky scroll-spy chapter rail (desktop) + thin scroll progress bar. */
export function ChapterRail() {
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = CHAPTERS.findIndex((c) => c.id === e.target.id);
            if (i >= 0) setActive(i);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    for (const c of CHAPTERS) {
      const el = document.getElementById(c.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
      <nav className="chapter-rail" aria-label="Homepage chapters">
        {CHAPTERS.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            className={i === active ? "rail-link active" : "rail-link"}
            aria-current={i === active ? "true" : undefined}
          >
            <span className="rail-dot" aria-hidden="true" />
            <span className="rail-label">{c.label}</span>
          </a>
        ))}
        <p className="rail-count" aria-hidden="true">
          0{active + 1}/04
        </p>
      </nav>
    </>
  );
}
