"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useRhythm } from "../motion/RhythmContext";

/**
 * Buttery inertia scrolling (Lenis). Never initialized under reduced motion;
 * rebuilt when the rhythm changes. In-page anchors glide via scrollTo.
 */
export function SmoothScroll() {
  const { rhythm, reduced } = useRhythm();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: rhythm === "cinematic" ? 1.35 : 1.1,
      smoothWheel: true,
    });
    let raf = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    });
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest?.('a[href^="#"]');
      if (!anchor) return;
      const id = anchor.getAttribute("href");
      if (!id || id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [rhythm, reduced]);

  return null;
}
