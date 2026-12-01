import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";
import { WALL_MAX_TEXT, WALL_PAGE_SIZE, validateWallPost, type WallPost } from "@/lib/wall";

// Shared wall API. Stub mode (CONVEX_URL unset): in-memory list so local
// dev behaves end to end. Set CONVEX_URL for real persistence.
const stubWall: WallPost[] = [];

export async function GET(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`wall:get:${ip}`, 30)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const convex = getConvex();
  if (!convex) {
    return NextResponse.json({
      ok: true,
      stub: true,
      items: [...stubWall].sort((a, b) => b.at - a.at).slice(0, WALL_PAGE_SIZE),
      count: stubWall.length,
    });
  }
  try {
    const [items, counted] = await Promise.all([
      convex.query(makeFunctionReference<"query">("wall:list"), { limit: WALL_PAGE_SIZE }),
      convex.query(makeFunctionReference<"query">("wall:count"), {}),
    ]);
    return NextResponse.json({
      ok: true,
      items: items as WallPost[],
      count: (counted as { count?: number })?.count ?? 0,
    });
  } catch (error) {
    console.error("[wall] convex query failed:", error);
    return NextResponse.json({ ok: false, error: "Could not load the wall." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`wall:post:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }
  let body: { name?: unknown; text?: unknown };
  try {
    body = (await request.json()) as { name?: unknown; text?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const checked = validateWallPost(body.name, body.text);
  if (!checked.ok) {
    return NextResponse.json({ ok: false, error: checked.error }, { status: 400 });
  }
  const convex = getConvex();
  if (!convex) {
    const entry: WallPost = {
      id: `stub-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      name: checked.name,
      text: checked.text.slice(0, WALL_MAX_TEXT),
      at: Date.now(),
    };
    stubWall.unshift(entry);
    console.log(`[wall] new answer (stub): ${entry.name}: ${entry.text.slice(0, 60)}`);
    return NextResponse.json({ ok: true, id: entry.id, stub: true });
  }
  try {
    const result = (await convex.mutation(makeFunctionReference<"mutation">("wall:post"), {
      name: checked.name,
      text: checked.text,
    })) as { id?: unknown };
    return NextResponse.json({ ok: true, id: String(result?.id ?? "") });
  } catch (error) {
    console.error("[wall] convex write failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 502 }
    );
  }
}
