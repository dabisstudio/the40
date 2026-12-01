import {
  actionGeneric as action,
  mutationGeneric as mutation,
  queryGeneric as query,
} from "convex/server";
import { makeFunctionReference } from "convex/server";
import { v } from "convex/values";
import { dueCities, emailBatches, premiereEmail, type FlipCandidate } from "../lib/premiere-flip";

// Premiere notify-me: per-city watcher list with duplicate detection.
export const watch = mutation({
  args: { citySlug: v.string(), email: v.string() },
  handler: async (ctx, args) => {
    const citySlug = args.citySlug.trim().slice(0, 96);
    const email = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("premiereWatchers")
      .withIndex("by_city_email", (q) => q.eq("citySlug", citySlug))
      .filter((q) => q.eq(q.field("email"), email))
      .first();
    if (existing) return { duplicate: true as const };
    await ctx.db.insert("premiereWatchers", {
      citySlug,
      email,
      notified: false,
      createdAt: Date.now(),
    });
    return { duplicate: false as const };
  },
});

export const count = query({
  args: { citySlug: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("premiereWatchers")
      .withIndex("by_city", (q) => q.eq("citySlug", args.citySlug))
      .collect();
    return { count: rows.length };
  },
});

export const pending = query({
  args: { citySlug: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("premiereWatchers")
      .withIndex("by_city", (q) => q.eq("citySlug", args.citySlug))
      .collect();
    return { emails: rows.filter((r) => !r.notified).map((r) => r.email) };
  },
});

export const markNotified = mutation({
  args: { citySlug: v.string(), emails: v.array(v.string()) },
  handler: async (ctx, args) => {
    const targets = new Set(args.emails);
    const rows = await ctx.db
      .query("premiereWatchers")
      .withIndex("by_city", (q) => q.eq("citySlug", args.citySlug))
      .collect();
    let marked = 0;
    for (const row of rows) {
      if (targets.has(row.email) && !row.notified) {
        await ctx.db.patch(row._id, { notified: true });
        marked++;
      }
    }
    return { marked };
  },
});

const SANITY_API_VERSION = "v2025-01-01";

/**
 * Autonomous premiere tick (runs on cron): finds due cities in Sanity,
 * flips them to now-showing, emails unnotified watchers, marks them sent.
 * Missing env fails closed (logs + skips) — never half-flips silently.
 */
export const tick = action({
  args: {},
  handler: async (ctx) => {
    const projectId = (process.env.SANITY_PROJECT_ID ?? "").trim();
    const dataset = (process.env.SANITY_DATASET ?? "production").trim() || "production";
    const readToken = (process.env.SANITY_API_READ_TOKEN ?? "").trim();
    const writeToken = (process.env.SANITY_WRITE_TOKEN ?? "").trim();
    const resendKey = (process.env.RESEND_API_KEY ?? "").trim();
    const from = (process.env.PREMIERE_FROM ?? "").trim();
    const siteUrl = (process.env.SITE_URL ?? "https://the40.cc").trim() || "https://the40.cc";

    // Presence pruning needs no keys — always runs.
    await ctx.runMutation(makeFunctionReference<"mutation">("presence:prune"), {});

    if (!projectId || !writeToken || !resendKey || !from) {
      console.log("[premieres:tick] missing env (SANITY_PROJECT_ID, SANITY_WRITE_TOKEN, RESEND_API_KEY, PREMIERE_FROM); skipping flip+mail.");
      return { flipped: [], mailed: 0, skipped: true as const };
    }

    const readHeaders: Record<string, string> = {};
    if (readToken) readHeaders.Authorization = `Bearer ${readToken}`;
    const groq = encodeURIComponent(
      `*[_type == "city" && defined(premiereAt) && status != "now-showing"]{ _id, "slug": slug.current, name, status, premiereAt, "storySlug": *[_type == "story" && references(^._id)][0].slug.current }`,
    );
    const found = await fetch(
      `https://${projectId}.api.sanity.io/${SANITY_API_VERSION}/data/query/${dataset}?query=${groq}`,
      { headers: readHeaders },
    );
    if (!found.ok) throw new Error(`Sanity query failed: ${found.status}`);
    const payload = (await found.json()) as { result?: FlipCandidate[] };
    const due = dueCities(payload.result ?? [], Date.now());

    const flipped: string[] = [];
    let mailed = 0;
    for (const city of due) {
      const flippedRes = await fetch(
        `https://${projectId}.api.sanity.io/${SANITY_API_VERSION}/data/mutate/${dataset}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${writeToken}` },
          body: JSON.stringify({ mutations: [{ patch: { id: city._id, set: { status: "now-showing" } } }] }),
        },
      );
      if (!flippedRes.ok) {
        console.error(`[premieres:tick] Sanity flip failed for ${city.slug}: ${flippedRes.status}`);
        continue;
      }
      flipped.push(city.slug);
      const pendingRes = (await ctx.runQuery(makeFunctionReference<"query">("premieres:pending"), {
        citySlug: city.slug,
      })) as { emails: string[] };
      const { subject, text } = premiereEmail({
        cityName: city.name,
        citySlug: city.slug,
        storySlug: city.storySlug,
        siteUrl,
      });
      const sent: string[] = [];
      for (const batch of emailBatches(pendingRes.emails, from, subject, text)) {
        const mailedRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
          body: JSON.stringify(batch),
        });
        if (!mailedRes.ok) {
          console.error(`[premieres:tick] Resend failed for ${city.slug}: ${mailedRes.status}`);
          continue;
        }
        sent.push(...batch.to);
      }
      mailed += sent.length;
      await ctx.runMutation(makeFunctionReference<"mutation">("premieres:markNotified"), {
        citySlug: city.slug,
        emails: sent,
      });
    }
    return { flipped, mailed, skipped: false as const };
  },
});
