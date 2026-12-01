// THE 40 — autonomous premiere logic (pure: fully testable).
// Decides what flips, who gets emailed, and how payloads batch.
// Executed by the Convex tick action; verified here with fixtures.

export interface FlipCandidate {
  _id: string;
  slug: string;
  name: string;
  status: string;
  premiereAt?: string;
  storySlug?: string;
}

export interface PremiereEmail {
  to: string[];
  subject: string;
  text: string;
}

/** Cities whose moment has come but whose status hasn't flipped. */
export function dueCities(cities: FlipCandidate[], nowMs: number): FlipCandidate[] {
  return cities.filter((c) => {
    if (!c.premiereAt || c.status === "now-showing") return false;
    const t = Date.parse(c.premiereAt);
    return Number.isFinite(t) && t <= nowMs;
  });
}

export function premiereEmail(args: {
  cityName: string;
  citySlug: string;
  storySlug?: string;
  siteUrl: string;
}): { subject: string; text: string } {
  const base = args.siteUrl.replace(/\/$/, "");
  const url = args.storySlug ? `${base}/stories/${args.storySlug}` : `${base}/cities/${args.citySlug}`;
  return {
    subject: `${args.cityName} premieres now — THE 40`,
    text:
      `It's live.\n\n` +
      `${args.cityName} — 40 unbroken minutes. One person. One place. One question.\n\n` +
      `Watch + read: ${url}\n\n` +
      `What is worth your 40?\n— THE 40`,
  };
}

export function chunk<T>(items: T[], size: number): T[][] {
  if (size <= 0) return [items];
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Resend batch payload (≤100 recipients per call). */
export function emailBatches(
  emails: string[],
  from: string,
  subject: string,
  text: string,
): Array<{ from: string; to: string[]; subject: string; text: string }> {
  return chunk(
    [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))],
    100,
  ).map((to) => ({ from, to, subject, text }));
}
