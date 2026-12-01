import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

// Anonymous presence: heartbeats counted fresh (<90s server-side).
// Stub mode (CONVEX_URL unset): in-memory map, same semantics.
const FRESH_MS = 90_000;
const stubPresence = new Map<string, { citySlug?: string; lastSeen: number }>();

function stubCount(citySlug?: string): number {
  const cutoff = Date.now() - FRESH_MS;
  let n = 0;
  for (const row of stubPresence.values()) {
    if (row.lastSeen < cutoff) continue;
    if (citySlug && row.citySlug !== citySlug) continue;
    n++;
  }
  return n;
}

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`presence:get:${ip}`, 30)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const { searchParams } = new URL(request.url);
  const citySlug = searchParams.get("citySlug") ?? undefined;
  const convex = getConvex();
  if (!convex) {
    return NextResponse.json({ ok: true, stub: true, count: stubCount(citySlug) });
  }
  try {
    const result = (await convex.query(makeFunctionReference<"query">("presence:count"), {
      citySlug,
    })) as { count?: unknown };
    const count = typeof result?.count === "number" ? result.count : 0;
    return NextResponse.json({ ok: true, count });
  } catch (error) {
    console.error("[presence] convex query failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load presence." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`presence:beat:${ip}`, 30)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  let body: { sessionId?: unknown; citySlug?: unknown };
  try {
    body = (await request.json()) as { sessionId?: unknown; citySlug?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  if (typeof body.sessionId !== "string" || body.sessionId.length === 0 || body.sessionId.length > 64) {
    return NextResponse.json({ ok: false, error: "Invalid session." }, { status: 400 });
  }
  const citySlug =
    typeof body.citySlug === "string" && body.citySlug.length <= 96 ? body.citySlug : undefined;
  const convex = getConvex();
  if (!convex) {
    stubPresence.set(body.sessionId, { citySlug, lastSeen: Date.now() });
    return NextResponse.json({ ok: true, stub: true });
  }
  try {
    await convex.mutation(makeFunctionReference<"mutation">("presence:beat"), {
      sessionId: body.sessionId,
      citySlug,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[presence] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 502 }
    );
  }
}
