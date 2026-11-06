"use client";

import { useEffect, useState } from "react";

interface ClockProps {
  /** IANA timezone. Omit for visitor-local time. */
  timeZone?: string;
  label: string;
}

/** Live clock chip. Renders a placeholder until mounted (no hydration mismatch). */
export function Clock({ timeZone, label }: ClockProps) {
  const [now, setNow] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      ...(timeZone ? { timeZone } : {}),
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return (
    <p className="clock">
      <span className="clock-label">{label}</span>
      <span className="clock-time">{now || "--:--:--"}</span>
    </p>
  );
}
