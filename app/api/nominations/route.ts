import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited, validEmail } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";
import { defaultVisibility, parseVisibility } from "@/lib/visibility";

const MAX_LEN = 2000;

/** Required trimmed text, or null when missing/invalid. */
function text(value: unknown, max = MAX_LEN): string | null {
  if (typeof value !== "string") return null;
  const t = value.trim();
  if (!t || t.length > max) return null;
  return t;
}

/** Optional trimmed text: undefined when absent/blank, null when invalid. */
function optText(value: unknown, max: number): string | undefined | null {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") return null;
  const t = value.trim();
  if (!t) return undefined;
  if (t.length > max) return null;
  return t;
}

/** Optional string list: undefined when absent/empty, null when invalid. */
function optList(value: unknown, maxItems: number, maxLen: number): string[] | undefined | null {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const t = item.trim();
    if (!t || t.length > maxLen) return null;
    out.push(t);
  }
  return out.length > 0 ? out : undefined;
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
  const title = optText(body.title, 120);
  const summary = optText(body.summary, 280);
  const photoStorageId = optText(body.photoStorageId, 128);
  const promptIds = optList(body.promptIds, 4, 32);
  const keywords = optList(body.keywords, 8, 40);
  const visibility =
    body.visibility === undefined || body.visibility === null
      ? defaultVisibility()
      : parseVisibility(body.visibility);
  const releaseAccepted = body.releaseAccepted === undefined || body.releaseAccepted === null
    ? false
    : typeof body.releaseAccepted === "boolean"
      ? body.releaseAccepted
      : null;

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
  if (title === null) {
    return NextResponse.json(
      { ok: false, error: "Please keep the title under 120 characters." },
      { status: 400 }
    );
  }
  if (summary === null) {
    return NextResponse.json(
      { ok: false, error: "Please keep the summary under 280 characters." },
      { status: 400 }
    );
  }
  if (photoStorageId === null) {
    return NextResponse.json(
      { ok: false, error: "That photo upload did not work — please try another file." },
      { status: 400 }
    );
  }
  if (promptIds === null) {
    return NextResponse.json(
      { ok: false, error: "Please pick a prompt from the list, or write in your own words." },
      { status: 400 }
    );
  }
  if (keywords === null) {
    return NextResponse.json(
      { ok: false, error: "Please use up to 8 keywords, each under 40 characters." },
      { status: 400 }
    );
  }
  if (visibility === null) {
    return NextResponse.json(
      { ok: false, error: "Please choose who can see your submission." },
      { status: 400 }
    );
  }
  if (releaseAccepted === null) {
    return NextResponse.json(
      { ok: false, error: "Please answer the publishing permission question." },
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
      title,
      summary,
      photoStorageId,
      promptIds,
      keywords,
      visibility,
      releaseAccepted,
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
