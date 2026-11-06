"use client";

import { useEffect, useState } from "react";
import { useRhythm } from "../motion/RhythmContext";

/**
 * Instrument cursor: a live coordinate readout trailing the pointer.
 * Fine pointers only; hidden under reduced motion.
 */
export function CursorReadout() {
  const { reduced } = useRhythm();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [fine, setFine] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setFine(true);
    let raf = 0;
    let pending: { x: number; y: number } | null = null;
    const onMove = (e: MouseEvent) => {
      pending = { x: e.clientX, y: e.clientY };
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (pending) setPos(pending);
        });
      }
    };
    const onLeave = () => setPos(null);
    document.addEventListener("mousemove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!fine || reduced || !pos) return null;
  const lon = ((pos.x / window.innerWidth) * 360 - 180).toFixed(2);
  const lat = (90 - (pos.y / window.innerHeight) * 180).toFixed(2);
  return (
    <p className="cursor-readout" style={{ left: pos.x + 18, top: pos.y + 18 }} aria-hidden="true">
      {lat}° / {lon}°
    </p>
  );
}
