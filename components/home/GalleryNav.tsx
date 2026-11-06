"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";

interface GalleryNavProps {
  targetId: string;
  count: number;
}

/** Arrow controls for the gallery rail. Instant scroll when reduced. */
export function GalleryNav({ targetId, count }: GalleryNavProps) {
  const scrollBy = (dir: 1 | -1) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const reduced =
      document.documentElement.dataset.rhythm === "calm" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: dir * Math.min(el.clientWidth * 0.8, 560),
      behavior: reduced ? "auto" : "smooth",
    });
  };
  return (
    <div className="gallery-nav">
      <p className="gallery-hint">Scroll sideways — {count} cities and counting</p>
      <div className="gallery-btns">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous cities">
          <ArrowLeft size={16} />
        </button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="Next cities">
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
