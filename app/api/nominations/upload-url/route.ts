import { NextResponse } from "next/server";
import { makeFunctionReference } from "convex/server";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { getConvex } from "@/lib/convex";

// Mint a one-shot Convex file-storage upload URL for a nomination photo.
export async function POST(request: Request) {
  const ip = clientIp(request);
  if (isRateLimited(`nominations:upload:${ip}`)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a minute." },
      { status: 429 }
    );
  }
  const convex = getConvex();
  if (!convex) {
    return NextResponse.json(
      { ok: false, error: "Photo uploads open with the live backend." },
      { status: 503 }
    );
  }
  try {
    const result = (await convex.mutation(makeFunctionReference<"mutation">("nominations:generateUploadUrl"), {})) as {
      url?: unknown;
    };
    if (typeof result?.url !== "string") throw new Error("No upload URL returned.");
    return NextResponse.json({ ok: true, url: result.url });
  } catch (error) {
    console.error("[nominations] upload URL failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 502 }
    );
  }
}
