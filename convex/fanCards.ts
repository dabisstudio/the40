import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";
import { isPublicRow } from "../lib/visibility";

// Fan card gallery: PNGs in file storage + captions. Same moderation
// model as the wall (status flip to "hidden"), plus visibility tiers.
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return { url: await ctx.storage.generateUploadUrl() };
  },
});

export const publish = mutation({
  args: {
    storageId: v.string(),
    name: v.string(),
    city: v.string(),
    answer: v.string(),
  },
  handler: async (ctx, args) => {
    const answer = args.answer.trim().slice(0, 140);
    if (!answer) throw new Error("Empty answer.");
    if (!args.storageId) throw new Error("Missing file.");
    const id = await ctx.db.insert("fanCards", {
      storageId: args.storageId,
      name: args.name.trim().slice(0, 40) || "Anonymous",
      city: args.city.trim().slice(0, 24),
      answer,
      status: "live",
      createdAt: Date.now(),
    });
    return { id };
  },
});

export const gallery = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 12, 1), 50);
    const rows = await ctx.db
      .query("fanCards")
      .withIndex("by_status_time", (q) => q.eq("status", "live"))
      .order("desc")
      .collect();
    const items = [];
    for (const r of rows.filter(isPublicRow).slice(0, limit)) {
      const url = await ctx.storage.getUrl(r.storageId);
      if (!url) continue;
      items.push({ id: r._id, url, name: r.name, city: r.city, answer: r.answer, at: r.createdAt });
    }
    return items;
  },
});
