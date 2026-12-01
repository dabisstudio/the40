"use client";

// THE 40 — atlas stamp mark for homepage index rows. Renders the server's
// status flag first (hydration-safe), upgrades to a STAMPED chip after
// mount when the passport holds the city.

import { useEffect, useState } from "react";
import { browserStore, hasStamp, loadPassport } from "@/lib/passport";

export function StampedFlag({
  citySlug,
  status,
  label,
}: {
  citySlug: string;
  status: string;
  label: string;
}) {
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    setStamped(hasStamp(loadPassport(browserStore()), citySlug));
  }, [citySlug]);

  if (stamped) {
    return <span className="index-flag stamped">Stamped ✓</span>;
  }
  return <span className={`index-flag ${status}`}>{label}</span>;
}
