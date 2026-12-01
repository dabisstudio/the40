import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

// Fan card gallery API. Reads are public; publishing needs a stored file
// (upload URL first). No stub gallery — files need the real backend, so
// local dev reports the gallery as unavailable instead of faking it.

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`fan-cards:get:${ip}`, 30)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const convex = getConvex();
  if (!convex) {
    return NextResponse.json({ ok: true, stub: true, items: [] });
  }
  try {
    const items = await convex.query(makeFunctionReference<"query">("fanCards:gallery"), { limit: 12 });
    return NextResponse.json({ ok: true, items });
  } catch (error) {
    console.error("[fan-cards] convex query failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load the gallery." }, { status: 502 });
  }
}

function validPublish(body: {
  storageId?: unknown;
  name?: unknown;
  city?: unknown;
  answer?: unknown;
}): body is { storageId: string; name: string; city: string; answer: string } {
  return (
    typeof body.storageId === "string" &&
    body.storageId.length > 0 &&
    body.storageId.length <= 128 &&
    typeof body.answer === "string" &&
    body.answer.trim().length > 0 &&
    body.answer.trim().length <= 140 &&
    (body.name === undefined || (typeof body.name === "string" && body.name.length <= 40)) &&
    (body.city === undefined || (typeof body.city === "string" && body.city.length <= 24))
  );
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`fan-cards:publish:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }
  let body: { storageId?: unknown; name?: unknown; city?: unknown; answer?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  if (!validPublish(body)) {
    return NextResponse.json({ ok: false, error: "Invalid card data." }, { status: 400 });
  }
  const convex = getConvex();
  if (!convex) {
    return NextResponse.json(
      { ok: false, error: "The community gallery opens with the live backend." },
      { status: 503 }
    );
  }
  try {
    const result = (await convex.mutation(makeFunctionReference<"mutation">("fanCards:publish"), {
      storageId: body.storageId,
      name: body.name ?? "",
      city: body.city ?? "",
      answer: body.answer.trim(),
    })) as { id?: unknown };
    return NextResponse.json({ ok: true, id: String(result?.id ?? "") });
  } catch (error) {
    console.error("[fan-cards] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 502 }
    );
  }
}
