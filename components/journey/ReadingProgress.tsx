"use client";

// THE 40 — story reading progress: thin top bar, records visits + max
// scroll depth, silently resumes mid-story returns (with a brief note).

import { useEffect, useRef, useState } from "react";
import {
  browserStore,
  loadVisits,
  recordStoryProgress,
  recordStoryVisit,
  saveVisits,
} from "@/lib/visits";

function depth(): number {
  const doc = document.documentElement;
  const max = doc.scrollHeight - window.innerHeight;
  if (max <= 0) return 1;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

export function ReadingProgress({ slug }: { slug: string }) {
  const barRef = useRef<HTMLDivElement>(null);
  const [resumed, setResumed] = useState(false);

  useEffect(() => {
    const store = browserStore();
    const log = loadVisits(store);
    const prev = log.stories[slug]?.progress ?? 0;
    saveVisits(recordStoryVisit(log, slug), store);

    // Resume mid-story returns (once now, once after late layout settles).
    if (prev >= 0.05 && prev < 0.95) {
      const jump = () => {
        const doc = document.documentElement;
        window.scrollTo({ top: prev * (doc.scrollHeight - window.innerHeight), behavior: "auto" });
      };
      jump();
      const retry = window.setTimeout(jump, 600);
      setResumed(true);
      const hide = window.setTimeout(() => setResumed(false), 4000);
      const paint = () => {
        if (barRef.current) barRef.current.style.width = `${Math.round(prev * 100)}%`;
      };
      paint();
      const repaint = window.setTimeout(paint, 600);
      return () => {
        window.clearTimeout(retry);
        window.clearTimeout(hide);
        window.clearTimeout(repaint);
      };
    }
    return undefined;
  }, [slug]);

  useEffect(() => {
    let ticking = false;
    let lastSave = 0;
    const persist = () => {
      const now = Date.now();
      if (now - lastSave < 3000) return;
      lastSave = now;
      const store = browserStore();
      saveVisits(recordStoryProgress(loadVisits(store), slug, depth()), store);
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const p = depth();
        if (barRef.current) barRef.current.style.width = `${Math.round(p * 100)}%`;
        persist();
      });
    };
    const flush = () => {
      const store = browserStore();
      saveVisits(recordStoryProgress(loadVisits(store), slug, depth()), store);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [slug]);

  return (
    <>
      <div className="reading-bar" aria-hidden="true">
        <div ref={barRef} />
      </div>
      {resumed && (
        <p className="reading-resumed" role="status">
          Resumed where you left off
        </p>
      )}
    </>
  );
}
