import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

// Premiere notify-me. Stub mode (CONVEX_URL unset): in-memory watchers so
// local dev behaves honestly. Set CONVEX_URL for real persistence.
const stubWatchers = new Map<string, Set<string>>();

function stubCount(citySlug: string): number {
  return stubWatchers.get(citySlug)?.size ?? 0;
}

function validCitySlug(raw: unknown): raw is string {
  return typeof raw === "string" && raw.trim().length > 0 && raw.trim().length <= 96;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const citySlug = (searchParams.get("citySlug") ?? "").trim();
  if (!citySlug) {
    return NextResponse.json({ ok: false, error: "Missing citySlug." }, { status: 400 });
  }
  const convex = getConvex();
  if (!convex) return NextResponse.json({ ok: true, count: stubCount(citySlug), stub: true });
  try {
    const result = (await convex.query(makeFunctionReference<"query">("premieres:count"), {
      citySlug,
    })) as { count?: unknown };
    const count = typeof result?.count === "number" ? result.count : 0;
    return NextResponse.json({ ok: true, count });
  } catch (error) {
    console.error("[premiere-watch] convex query failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load watcher count." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (isRateLimited(`premiere-watch:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  let body: { citySlug?: unknown; email?: unknown };
  try {
    body = (await request.json()) as { citySlug?: unknown; email?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  if (!validCitySlug(body.citySlug)) {
    return NextResponse.json({ ok: false, error: "Missing city." }, { status: 400 });
  }
  if (!validEmail(body.email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const citySlug = body.citySlug.trim();
  const email = (body.email as string).trim().toLowerCase();
  const convex = getConvex();

  if (!convex) {
    const set = stubWatchers.get(citySlug) ?? new Set<string>();
    if (set.has(email)) {
      console.log(`[premiere-watch] duplicate (stub): ${email} @ ${citySlug}`);
      return NextResponse.json({
        ok: true,
        duplicate: true,
        count: set.size,
        message: "You're already on the list — see you at premiere.",
      });
    }
    set.add(email);
    stubWatchers.set(citySlug, set);
    console.log(`[premiere-watch] new watcher (stub): ${email} @ ${citySlug}`);
    return NextResponse.json({
      ok: true,
      duplicate: false,
      count: set.size,
      message: "You're on the list — see you at premiere.",
    });
  }

  try {
    const result = (await convex.mutation(makeFunctionReference<"mutation">("premieres:watch"), {
      citySlug,
      email,
    })) as { duplicate?: unknown };
    if (result?.duplicate === true) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        message: "You're already on the list — see you at premiere.",
      });
    }
    return NextResponse.json({
      ok: true,
      duplicate: false,
      message: "You're on the list — see you at premiere.",
    });
  } catch (error) {
    console.error("[premiere-watch] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 502 }
    );
  }
}
