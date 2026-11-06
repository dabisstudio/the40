import { NextResponse } from "next/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";

const MAX_LEN = 2000;

function text(value: unknown, max = MAX_LEN): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  if (!t || t.length > max) return null;
  return t;
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (isRateLimited(`nominations:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const kindRaw = typeof body.kind === "string" ? body.kind : "";
  const kind = ["nominate", "guest"].includes(kindRaw) ? kindRaw : null;
  const name = text(body.name, 120);
  const nominee = kind === "nominate" ? text(body.nominee, 120) : "self";
  const city = text(body.city, 120);
  const email = validEmail(body.email) ? (body.email as string).trim().toLowerCase() : null;
  const story = text(body.story);

  if (!kind) {
    return NextResponse.json(
      { ok: false, error: "Please choose a valid enquiry type." },
      { status: 400 }
    );
  }
  if (!name) {
    return NextResponse.json(
      { ok: false, error: "Please tell us your name." },
      { status: 400 }
    );
  }
  if (!nominee) {
    return NextResponse.json(
      { ok: false, error: "Please name the person you are nominating." },
      { status: 400 }
    );
  }
  if (!city) {
    return NextResponse.json({ ok: false, error: "Please name a city." }, { status: 400 });
  }
  if (!email) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (!story) {
    return NextResponse.json(
      { ok: false, error: "Please share a few words about the story." },
      { status: 400 }
    );
  }

  // TODO: persist via provider (Resend notification email / Supabase table) — see .env.example.
  console.log(
    `[nominations] kind=${kind} name=${name} nominee=${nominee} city=${city} email=${email} at=${new Date().toISOString()}`
  );

  return NextResponse.json({
    ok: true,
    message:
      kind === "nominate"
        ? "Thank you — your nomination is with our editors."
        : "Thank you — your guest enquiry is with our editors.",
  });
}
