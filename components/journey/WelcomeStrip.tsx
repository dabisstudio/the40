"use client";

// THE 40 — homepage welcome strip. Renders after mount only (SSR emits
// nothing, so no hydration mismatch): greets returnees with their stamp
// count, orients first-timers toward the first story.

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserStore as passportStore, loadPassport, stampCount } from "@/lib/passport";
import { browserStore as visitStore, hasVisited, loadVisits } from "@/lib/visits";

export function WelcomeStrip() {
  const [mounted, setMounted] = useState(false);
  const [stamps, setStamps] = useState(0);
  const [visited, setVisited] = useState(false);

  useEffect(() => {
    setMounted(true);
    setStamps(stampCount(loadPassport(passportStore())));
    setVisited(hasVisited(loadVisits(visitStore())));
  }, []);

  if (!mounted) return null;
  const returning = visited || stamps > 0;

  return (
    <div className="welcome-strip" role="status">
      {returning ? (
        <p>
          Welcome back — {String(stamps).padStart(2, "0")}/40 stamped.{" "}
          <Link href="#continue">Continue →</Link>
        </p>
      ) : (
        <p>
          New to THE 40?{" "}
          <Link href="/stories">Start with the first story →</Link>
        </p>
      )}
    </div>
  );
}
