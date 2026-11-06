"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Rhythm = "calm" | "standard" | "cinematic";

interface RhythmState {
  rhythm: Rhythm;
  setRhythm: (r: Rhythm) => void;
  /** True when motion must be minimal (OS setting or calm rhythm). */
  reduced: boolean;
  mounted: boolean;
}

const RhythmContext = createContext<RhythmState>({
  rhythm: "standard",
  setRhythm: () => {},
  reduced: false,
  mounted: false,
});

const STORAGE_KEY = "the40-rhythm";

export function RhythmProvider({ children }: { children: ReactNode }) {
  const [rhythm, setRhythmState] = useState<Rhythm>("standard");
  const [osReduced, setOsReduced] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "calm" || saved === "standard" || saved === "cinematic") {
        setRhythmState(saved);
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setRhythmState("calm");
      }
    } catch {
      /* private mode — stay on the default */
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setOsReduced(mq.matches);
    setOsReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.rhythm = rhythm;
    try {
      window.localStorage.setItem(STORAGE_KEY, rhythm);
    } catch {
      /* ignore */
    }
  }, [rhythm]);

  const setRhythm = useCallback((r: Rhythm) => setRhythmState(r), []);
  const reduced = rhythm === "calm" || osReduced;

  return (
    <RhythmContext.Provider value={{ rhythm, setRhythm, reduced, mounted }}>
      {children}
    </RhythmContext.Provider>
  );
}

export function useRhythm(): RhythmState {
  return useContext(RhythmContext);
}

const OPTIONS: { id: Rhythm; label: string }[] = [
  { id: "calm", label: "Calm" },
  { id: "standard", label: "Std" },
  { id: "cinematic", label: "Cine" },
];

/** Fixed motion control + visible reduced-motion notice (never silent). */
export function RhythmControl() {
  const { rhythm, setRhythm, reduced, mounted } = useRhythm();
  if (!mounted) return null;
  return (
    <div className="rhythm-pill" role="group" aria-label="Motion rhythm">
      {reduced ? (
        <p className="rhythm-notice">
          Reduced motion is on. Scrolling responds immediately and parallax is paused.
        </p>
      ) : null}
      <div className="rhythm-options">
        <span className="rhythm-caption">Rhythm</span>
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={rhythm === o.id ? "rhythm-btn active" : "rhythm-btn"}
            aria-pressed={rhythm === o.id}
            onClick={() => setRhythm(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
