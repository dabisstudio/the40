"use client";

// THE 40 — site-wide passport progress (header). Mount-gated so SSR emits
// nothing: a hairline bar at the header edge plus a mini count linking to
// the passport. Refreshes on same-tab saves and cross-tab storage events.

import Link from "next/link";
import { useEffect, useState } from "react";
import { ATLAS_SIZE, browserStore, loadPassport, stampCount } from "@/lib/passport";

function useStampCount(): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setCount(stampCount(loadPassport(browserStore())));
    update();
    window.addEventListener("the40:passport", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("the40:passport", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return count;
}

/** Slim count link for the header actions row. Hidden until stamped. */
export function PassportMini() {
  const count = useStampCount();
  if (!count) return null;
  return (
    <Link
      className="passport-mini"
      href="/passport"
      aria-label={`${count} of ${ATLAS_SIZE} cities stamped. Open your passport.`}
    >
      {String(count).padStart(2, "0")}/{ATLAS_SIZE}
    </Link>
  );
}

/** Progress hairline pinned to the header's bottom edge. */
export function PassportHairline() {
  const count = useStampCount();
  if (!count) return null;
  const pct = Math.min(100, Math.round((count / ATLAS_SIZE) * 100));
  return (
    <div className="header-progress" aria-hidden="true">
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
