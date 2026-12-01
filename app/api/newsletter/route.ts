import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

// Stub-mode store (CONVEX_URL unset): repeat signups get a duplicate-aware
// message. Set CONVEX_URL for real persistence — see .env.example.
const subscribed = new Set<string>();

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (isRateLimited(`newsletter:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  let raw: unknown;
  try {
    const body = (await request.json()) as { email?: unknown };
    raw = body.email;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request body." },
      { status: 400 }
    );
  }

  if (!validEmail(raw)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const email = raw.trim().toLowerCase();
  const consentedAt = new Date().toISOString();
  const convex = getConvex();

  if (!convex) {
    if (subscribed.has(email)) {
      console.log(`[newsletter] duplicate subscription (stub): ${email}`);
      return NextResponse.json({
        ok: true,
        duplicate: true,
        message: "You're already on the list — we'll be in touch.",
      });
    }
    subscribed.add(email);
    console.log(`[newsletter] new subscription (stub): ${email} consentedAt=${consentedAt}`);
    return NextResponse.json({
      ok: true,
      duplicate: false,
      message: "Welcome aboard — please check your inbox to confirm.",
    });
  }

  try {
    const result = (await convex.mutation(
      makeFunctionReference<"mutation">("newsletter:subscribe"),
      { email }
    )) as { duplicate?: unknown };
    if (result?.duplicate === true) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        message: "You're already on the list — we'll be in touch.",
      });
    }
    return NextResponse.json({
      ok: true,
      duplicate: false,
      message: "Welcome aboard — please check your inbox to confirm.",
    });
  } catch (error) {
    console.error("[newsletter] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong saving your subscription. Please try again." },
      { status: 502 }
    );
  }
}
