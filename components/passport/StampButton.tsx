"use client";

// THE 40 — passport mark row. Single-instance per page (story/city
// detail): tri-state intent (stamped / want to go / saved) over one
// versioned passport load. Stamp claims once; want/saved toggle.

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  browserStore,
  claimable,
  hasSaved,
  hasStamp,
  hasWant,
  loadPassport,
  notifyPassportChanged,
  savePassport,
  stampCity,
  toggleSaved,
  toggleWant,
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

  useEffect(() => {
    setPassport(loadPassport(browserStore()));
  }, []);

  if (!passport) return null;

  const canClaim = claimable(status);
  const stamped = hasStamp(passport, citySlug);
  const want = hasWant(passport, citySlug);
  const saved = hasSaved(passport, citySlug);

  const apply = (next: Passport) => {
    if (!savePassport(next, browserStore())) {
      setFailed(true);
      return;
    }
    setPassport(next);
    setFailed(false);
    notifyPassportChanged();
  };

  const at = passport.stamps[citySlug]?.at;
  const date = at
    ? new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" })
    : "";

  return (
    <div className="stamp-claim">
      <div className="stamp-row" role="group" aria-label={`Passport marks for ${cityName}`}>
        <button
          type="button"
          className="cta stamp-toggle"
          aria-pressed={stamped}
          disabled={!canClaim && !stamped}
          title={!canClaim ? `${cityName} stamps unlock at its premiere` : undefined}
          onClick={() => apply(stampCity(passport, citySlug, storySlug))}
        >
          {stamped ? "Stamped ✓" : "Stamp"}
        </button>
        <button
          type="button"
          className="cta stamp-toggle"
          aria-pressed={want}
          onClick={() => apply(toggleWant(passport, citySlug, storySlug))}
        >
          {want ? "Want to go ✓" : "Want to go"}
        </button>
        <button
          type="button"
          className="cta stamp-toggle"
          aria-pressed={saved}
          onClick={() => apply(toggleSaved(passport, citySlug, storySlug))}
        >
          {saved ? "Saved ✓" : "Save"}
        </button>
      </div>
      {stamped ? (
        <p className="stamp-note stamped" role="status">
          {date ? `Stamped ${date} · ` : ""}
          <Link href="/passport">View passport</Link>
        </p>
      ) : (
        !canClaim && (
          <p className="stamp-note" role="status">
            {cityName} stamps unlock at its premiere — the passport waits.
          </p>
        )
      )}
      {failed && (
        <p className="stamp-note warn" role="alert">
          Storage is blocked in this browser — your mark was not saved.
        </p>
      )}
    </div>
  );
}
