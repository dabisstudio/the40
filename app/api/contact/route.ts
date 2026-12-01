import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

const MAX_LEN = 5000;

function text(value: unknown, max = MAX_LEN): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  if (!t || t.length > max) return null;
  return t;
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (isRateLimited(`contact:${ip}`)) {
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

  const kindRaw = typeof body.kind === "string" ? body.kind : "contact";
  const kind = ["contact", "partnership"].includes(kindRaw) ? kindRaw : null;
  const name = text(body.name, 120);
  const email = validEmail(body.email) ? (body.email as string).trim().toLowerCase() : null;
  const subject = kind === "partnership" ? (text(body.subject, 160) ?? "(no subject)") : "(contact)";
  const message = text(body.message);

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
  if (!email) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (!message) {
    return NextResponse.json(
      { ok: false, error: "Please write a message." },
      { status: 400 }
    );
  }

  const convex = getConvex();
  const successMessage =
    kind === "partnership"
      ? "Thank you — our partnerships team will reply shortly."
      : "Thank you — your message is on its way.";

  if (!convex) {
    console.log(
      `[contact] (stub) kind=${kind} name=${name} email=${email} subject=${subject} at=${new Date().toISOString()}`
    );
    return NextResponse.json({ ok: true, message: successMessage });
  }

  try {
    await convex.mutation(makeFunctionReference<"mutation">("contact:submit"), {
      kind,
      name,
      email,
      subject,
      message,
    });
    return NextResponse.json({ ok: true, message: successMessage });
  } catch (error) {
    console.error("[contact] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong sending your message. Please try again." },
      { status: 502 }
    );
  }
}
