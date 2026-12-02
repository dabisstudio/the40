#!/usr/bin/env node
/**
 * THE 40 — API proof harness.
 *
 * Invokes route handlers directly in Node (stub mode: CONVEX_URL forced
 * empty): wall post/list, validation, rate limits, fan-cards gallery
 * and publish guards. Run: npm run social:proof:api
 */
import { GET as wallGET, POST as wallPOST } from "../app/api/wall/route";
import {
  GET as cardsGET,
  POST as cardsPOST,
} from "../app/api/fan-cards/route";
import { POST as uploadPOST } from "../app/api/fan-cards/upload-url/route";
import { GET as presenceGET, POST as presencePOST } from "../app/api/presence/route";
import { POST as nomPOST } from "../app/api/nominations/route";
import { POST as nomUploadPOST } from "../app/api/nominations/upload-url/route";

// Force stub mode regardless of ambient env (getConvex reads lazily).
delete process.env.CONVEX_URL;

let failures = 0;
function check(name: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  PASS ${name}`);
  } else {
    failures++;
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function req(
  url: string,
  init: { method?: string; ip?: string; body?: unknown; raw?: string } = {},
): Request {
  return new Request(url, {
    method: init.method ?? "GET",
    headers: {
      ...(init.ip ? { "x-forwarded-for": init.ip } : {}),
      ...(init.body !== undefined || init.raw !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body: init.raw !== undefined ? init.raw : init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
}

async function main(): Promise<void> {
  // Wall: valid post → listed with count.
  const posted = await wallPOST(req("http://x/api/wall", { method: "POST", ip: "t1", body: { name: "Amara", text: "Forty honest minutes." } }));
  const postedBody = (await posted.json()) as { ok: boolean; id?: string };
  check("wall POST valid", posted.status === 200 && postedBody.ok === true && typeof postedBody.id === "string");
  const listed = await wallGET(req("http://x/api/wall?x=1", { ip: "t1" }));
  const listedBody = (await listed.json()) as { ok: boolean; items?: Array<{ text: string }>; count?: number; stub?: boolean };
  check(
    "wall GET lists post + count",
    listed.status === 200 && listedBody.ok === true && listedBody.stub === true &&
      (listedBody.items?.length ?? 0) === 1 && listedBody.count === 1,
  );

  // Wall: validation.
  const empty = await wallPOST(req("http://x/api/wall", { method: "POST", ip: "t2", body: { name: "x", text: "   " } }));
  check("wall POST empty → 400", empty.status === 400);
  const badJson = await wallPOST(req("http://x/api/wall", { method: "POST", ip: "t3", raw: "{nope" }));
  check("wall POST bad JSON → 400", badJson.status === 400);

  // Wall: rate limit (5/min/IP).
  let limited = 0;
  for (let i = 0; i < 7; i++) {
    const r = await wallPOST(
      req("http://x/api/wall", { method: "POST", ip: "t-ratelimit", body: { name: "s", text: `spam ${i}` } }),
    );
    if (r.status === 429) limited++;
  }
  check("wall POST rate-limits at 6th", limited === 2, `limited=${limited}`);

  // Fan cards: gallery stub empty, publish/upload guarded.
  const gallery = await cardsGET(req("http://x/api/fan-cards", { ip: "t4" }));
  const galleryBody = (await gallery.json()) as { ok: boolean; stub?: boolean; items?: unknown[] };
  check("gallery stub empty", gallery.status === 200 && galleryBody.ok === true && galleryBody.stub === true && galleryBody.items?.length === 0);
  const badPublish = await cardsPOST(
    req("http://x/api/fan-cards", { method: "POST", ip: "t5", body: { answer: "x" } }),
  );
  check("publish invalid → 400", badPublish.status === 400);
  const stubPublish = await cardsPOST(
    req("http://x/api/fan-cards", {
      method: "POST",
      ip: "t6",
      body: { storageId: "s", name: "n", city: "c", answer: "a" },
    }),
  );
  check("publish stub → honest 503", stubPublish.status === 503);
  const stubUpload = await uploadPOST(req("http://x/api/fan-cards/upload-url", { method: "POST", ip: "t7" }));
  check("upload-url stub → honest 503", stubUpload.status === 503);

  const beat = await presencePOST(
    req("http://x/api/presence", { method: "POST", ip: "p1", body: { sessionId: "s1", citySlug: "london" } }),
  );
  check("presence beat accepted", beat.status === 200);
  await presencePOST(
    req("http://x/api/presence", { method: "POST", ip: "p1", body: { sessionId: "s2", citySlug: "london" } }),
  );
  await presencePOST(
    req("http://x/api/presence", { method: "POST", ip: "p1", body: { sessionId: "s3" } }),
  );
  const counted = await presenceGET(req("http://x/api/presence?citySlug=london", { ip: "p1" }));
  const countedBody = (await counted.json()) as { ok: boolean; count?: number; stub?: boolean };
  check("presence counts city heartbeats", counted.status === 200 && countedBody.count === 2, `count=${countedBody.count}`);
  const badBeat = await presencePOST(
    req("http://x/api/presence", { method: "POST", ip: "p2", body: { sessionId: "" } }),
  );
  check("presence rejects empty session", badBeat.status === 400);

  // Nominations: metadata-at-save validation (stub mode accepts valid).
  const nomBase = { kind: "nominate", name: "A", nominee: "B", city: "Dakar", email: "a@x.co", story: "A story." };
  const nomMeta = await nomPOST(
    req("http://x/api/nominations", {
      method: "POST",
      ip: "n1",
      body: { ...nomBase, title: "T", summary: "S", keywords: ["craft", "dawn"], promptIds: ["p-40"], photoStorageId: "sid" },
    }),
  );
  check("nominations metadata stub-accepted", nomMeta.status === 200);
  const nomLongTitle = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n2", body: { ...nomBase, title: "x".repeat(121) } }),
  );
  check("nominations long title → 400", nomLongTitle.status === 400);
  const nomLongSummary = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n3", body: { ...nomBase, summary: "x".repeat(281) } }),
  );
  check("nominations long summary → 400", nomLongSummary.status === 400);
  const nomBadKw = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n4", body: { ...nomBase, keywords: ["x".repeat(41)] } }),
  );
  check("nominations long keyword → 400", nomBadKw.status === 400);
  const nomBadKwType = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n5", body: { ...nomBase, keywords: "craft" } }),
  );
  check("nominations keyword string → 400", nomBadKwType.status === 400);
  const nomBadPrompt = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n6", body: { ...nomBase, promptIds: "p-40" } }),
  );
  check("nominations prompt string → 400", nomBadPrompt.status === 400);
  const nomBadPhoto = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n7", body: { ...nomBase, photoStorageId: 42 } }),
  );
  check("nominations photo non-string → 400", nomBadPhoto.status === 400);
  const nomUpload = await nomUploadPOST(req("http://x/api/nominations/upload-url", { method: "POST", ip: "n8" }));
  check("nominations upload-url stub → honest 503", nomUpload.status === 503);
  const nomConsent = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n9", body: { ...nomBase, visibility: "public", releaseAccepted: true } }),
  );
  check("nominations consent stub-accepted", nomConsent.status === 200);
  const nomBadVis = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n10", body: { ...nomBase, visibility: "everyone" } }),
  );
  check("nominations bad visibility → 400", nomBadVis.status === 400);
  const nomBadRel = await nomPOST(
    req("http://x/api/nominations", { method: "POST", ip: "n11", body: { ...nomBase, releaseAccepted: "yes" } }),
  );
  check("nominations bad release → 400", nomBadRel.status === 400);

  if (failures > 0) {
    console.error(`\n${failures} proof check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll API proof checks passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
