import { NextResponse } from "next/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";

// In-memory store so repeat signups get a duplicate-aware message.
// TODO: replace with a real provider (Resend/Supabase) — see .env.example RESEND_API_KEY.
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

  if (subscribed.has(email)) {
    console.log(`[newsletter] duplicate subscription: ${email}`);
    return NextResponse.json({
      ok: true,
      duplicate: true,
      message: "You're already on the list — we'll be in touch.",
    });
  }

  subscribed.add(email);
  // TODO: persist via newsletter provider (Resend/Supabase) with consent timestamp.
  console.log(`[newsletter] new subscription: ${email} consentedAt=${consentedAt}`);

  return NextResponse.json({
    ok: true,
    duplicate: false,
    message: "Welcome aboard — please check your inbox to confirm.",
  });
}
