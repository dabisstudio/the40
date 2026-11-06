"use client";

import { useEffect, useState } from "react";
import { Clapperboard } from "lucide-react";

const KEY = "the40-letterbox";

/** Cinema-bars toggle. Persists; bars animate via atlas.css. */
export function LetterboxToggle() {
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    setMounted(true);
    let saved = false;
    try {
      saved = window.localStorage.getItem(KEY) === "on";
    } catch {
      /* ignore */
    }
    if (saved) {
      document.documentElement.dataset.letterbox = "on";
      setOn(true);
    }
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) document.documentElement.dataset.letterbox = "on";
    else delete document.documentElement.dataset.letterbox;
    try {
      window.localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
  };

  if (!mounted) return null;
  return (
    <>
      <div className="letterbox-bar letterbox-top" aria-hidden="true" />
      <div className="letterbox-bar letterbox-bottom" aria-hidden="true" />
      <button
        type="button"
        className={on ? "letterbox-toggle active" : "letterbox-toggle"}
        aria-pressed={on}
        onClick={toggle}
      >
        <Clapperboard size={14} />
        <span>Letterbox</span>
        <span className="letterbox-dot" aria-hidden="true" />
      </button>
    </>
  );
}
