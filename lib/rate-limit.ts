// Shared in-memory rate limiter for API routes (per server instance).

const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string, maxRequests = 5): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now >= entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > maxRequests;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MAX_EMAIL_LENGTH = 254;

export function validEmail(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= MAX_EMAIL_LENGTH &&
    EMAIL_RE.test(value.trim())
  );
}
