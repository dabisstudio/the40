import { mutationGeneric as mutation } from "convex/server";
import { v } from "convex/values";

// Newsletter subscribe with duplicate detection.
export const subscribe = mutation({
  args: { email: v.string(), source: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const existing = await ctx.db
      .query("newsletterSubscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();
    if (existing) return { duplicate: true as const };
    const now = Date.now();
    await ctx.db.insert("newsletterSubscribers", {
      email,
      status: "pending",
      source: args.source,
      consentAt: now,
      createdAt: now,
    });
    return { duplicate: false as const };
  },
});
