"use client";

import { useEffect, useRef, useState } from "react";
import { useRhythm } from "../motion/RhythmContext";

const SEEN_KEY = "the40-intro-seen";
const BEATS = ["3", "2", "1"];

/**
 * Film-leader intro: countdown + atlas counter + PICTURE START.
 * Once per session, skippable, never shown under reduced motion.
 */
export function Preloader({ filmed }: { filmed: number }) {
  const { reduced } = useRhythm();
  const [mounted, setMounted] = useState(false);
  // 0..2 countdown, 3 = picture start, 4 = gone
  const [beat, setBeat] = useState(0);
  const [progress, setProgress] = useState(0);
  const skipRef = useRef(() => {});

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || reduced) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen) {
      setBeat(4);
      return;
    }
    document.body.style.overflow = "hidden";
    const start = performance.now();
    const DURATION = 2500;
    let raf = 0;
    let doneTimer = 0;
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      setProgress(t);
      setBeat(t < 0.72 ? Math.min(2, Math.floor(t / 0.24)) : 3);
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        doneTimer = window.setTimeout(() => {
          try {
            window.sessionStorage.setItem(SEEN_KEY, "1");
          } catch {
            /* ignore */
          }
          document.body.style.overflow = "";
          setBeat(4);
        }, 450);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = "";
    };
  }, [mounted, reduced]);

  useEffect(() => {
    if (!mounted || reduced || beat === 4) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skipRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mounted, reduced, beat]);

  if (!mounted || reduced || beat === 4) return null;
  const shown = Math.round(progress * filmed);

  const skip = () => {
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    document.body.style.overflow = "";
    setBeat(4);
  };
  skipRef.current = skip;

  return (
    <div className="intro-veil" role="dialog" aria-label="Loading THE 40" onClick={skip}>
      <div className="intro-frame" aria-hidden="true" />
      {beat < 3 ? <p className="intro-num">{BEATS[beat]}</p> : <p className="intro-start">Picture start</p>}
      <p className="intro-count">
        {String(shown).padStart(2, "0")}/{40}
      </p>
      <p className="intro-skip" aria-hidden="true">
        Click anywhere to skip
      </p>
      <button
        type="button"
        className="intro-skip-btn"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
