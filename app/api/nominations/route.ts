import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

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

  const convex = getConvex();
  const successMessage =
    kind === "nominate"
      ? "Thank you — your nomination is with our editors."
      : "Thank you — your guest enquiry is with our editors.";

  if (!convex) {
    console.log(
      `[nominations] (stub) kind=${kind} name=${name} nominee=${nominee} city=${city} email=${email} at=${new Date().toISOString()}`
    );
    return NextResponse.json({ ok: true, message: successMessage });
  }

  try {
    await convex.mutation(makeFunctionReference<"mutation">("nominations:submit"), {
      kind,
      name,
      nominee,
      city,
      email,
      story,
    });
    return NextResponse.json({ ok: true, message: successMessage });
  } catch (error) {
    console.error("[nominations] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong saving your enquiry. Please try again." },
      { status: 502 }
    );
  }
}
