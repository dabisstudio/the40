import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";
import { isPublicRow } from "../lib/visibility";

// Shared wall: live + public answers, newest first. Posting auto-publishes;
// moderation flips status to "hidden" (dashboard or a future admin UI) and
// non-public visibility always stays off public surfaces.
export const list = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 40, 1), 100);
    const rows = await ctx.db
      .query("wallAnswers")
      .withIndex("by_status_time", (q) => q.eq("status", "live"))
      .order("desc")
      .collect();
    return rows
      .filter(isPublicRow)
      .slice(0, limit)
      .map((r) => ({ id: r._id, name: r.name, text: r.text, at: r.createdAt }));
  },
});

export const count = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("wallAnswers")
      .withIndex("by_status_time", (q) => q.eq("status", "live"))
      .collect();
    return { count: rows.filter(isPublicRow).length };
  },
});

export const post = mutation({
  args: { name: v.string(), text: v.string() },
  handler: async (ctx, args) => {
    const name = args.name.trim().slice(0, 40) || "Anonymous";
    const text = args.text.trim().slice(0, 140);
    if (!text) throw new Error("Empty answer.");
    const id = await ctx.db.insert("wallAnswers", {
      name,
      text,
      status: "live",
      createdAt: Date.now(),
    });
    return { id };
  },
});
