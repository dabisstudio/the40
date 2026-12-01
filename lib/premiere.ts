// THE 40 — living premiere helpers (pure: fully testable).
// Countdown math + validation shared by the city page and the API route.

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True at or after the premiere moment. */
  passed: boolean;
}

/** Parse an ISO premiere moment to epoch ms, or null when invalid. */
export function parsePremiereAt(iso: string | undefined): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

export function remaining(targetMs: number, nowMs: number): Countdown {
  const diff = targetMs - nowMs;
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    passed: false,
  };
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/** "Dakar" + ISO → "FRI 19 DEC 2026" (UTC, deterministic for tests). */
export function formatPremiereDate(iso: string): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  const days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  return `${days[d.getUTCDay()]} ${d.getUTCDate().toString().padStart(2, "0")} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
