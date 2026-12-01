"use client";

// THE 40 — passport claim button. Single-instance per page (story/city
// detail): owns its passport load, claims once, surfaces storage failures.

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  browserStore,
  claimable,
  hasStamp,
  loadPassport,
  savePassport,
  stampCity,
  type Passport,
} from "@/lib/passport";

export function StampButton({
  citySlug,
  cityName,
  status,
  storySlug,
}: {
  citySlug: string;
  cityName: string;
  status: string;
  storySlug: string;
}) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [failed, setFailed] = useState(false);
  const [justStamped, setJustStamped] = useState(false);

  useEffect(() => {
    setPassport(loadPassport(browserStore()));
  }, []);

  if (!claimable(status)) {
    return (
      <p className="stamp-note" role="status">
        {cityName} stamps unlock at its premiere — the passport waits.
      </p>
    );
  }
  if (!passport) return null;

  if (hasStamp(passport, citySlug)) {
    const at = passport.stamps[citySlug]?.at;
    const date = at
      ? new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" })
      : "";
    return (
      <p className="stamp-note stamped" role="status">
        Stamped ✓{date ? ` — ${date}` : ""} ·{" "}
        <Link href="/passport">View passport</Link>
      </p>
    );
  }

  const claim = () => {
    const next = stampCity(passport, citySlug, storySlug);
    if (!savePassport(next, browserStore())) {
      setFailed(true);
      return;
    }
    setPassport(next);
    setFailed(false);
    setJustStamped(true);
  };

  return (
    <div className="stamp-claim">
      <button type="button" className="cta primary" onClick={claim}>
        {justStamped ? "Stamped ✓" : "Stamp your passport"}
      </button>
      {failed && (
        <p className="stamp-note warn" role="alert">
          Storage is blocked in this browser — your stamp was not saved.
        </p>
      )}
    </div>
  );
}
