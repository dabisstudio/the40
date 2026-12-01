import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

// Anonymous presence: heartbeat rows counted fresh (<90s). No identities,
// no history — the tick prunes rows older than a day.
const FRESH_MS = 90_000;
const PRUNE_MS = 86_400_000;

export const beat = mutation({
  args: { sessionId: v.string(), citySlug: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const sessionId = args.sessionId.trim().slice(0, 64);
    if (!sessionId) throw new Error("Missing session.");
    const now = Date.now();
    const existing = await ctx.db
      .query("presence")
      .withIndex("by_session", (q) => q.eq("sessionId", sessionId))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, { lastSeen: now, citySlug: args.citySlug });
    } else {
      await ctx.db.insert("presence", { sessionId, citySlug: args.citySlug, lastSeen: now });
    }
    return { ok: true as const };
  },
});

export const count = query({
  args: { citySlug: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const cutoff = Date.now() - FRESH_MS;
    const rows = args.citySlug
      ? await ctx.db
          .query("presence")
          .withIndex("by_city", (q) => q.eq("citySlug", args.citySlug as string))
          .collect()
      : await ctx.db.query("presence").collect();
    return { count: rows.filter((r) => r.lastSeen >= cutoff).length };
  },
});

export const prune = mutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - PRUNE_MS;
    const rows = await ctx.db.query("presence").collect();
    let pruned = 0;
    for (const row of rows) {
      if (row.lastSeen < cutoff) {
        await ctx.db.delete(row._id);
        pruned++;
      }
    }
    return { pruned };
  },
});
