import { mutationGeneric as mutation } from "convex/server";
import { v } from "convex/values";

// Guest nomination / guest enquiry intake.
export const submit = mutation({
  args: {
    kind: v.string(),
    name: v.string(),
    nominee: v.string(),
    city: v.string(),
    email: v.string(),
    story: v.string(),
  },
  handler: async (ctx, args) => {
    if (args.kind !== "nominate" && args.kind !== "guest") {
      throw new Error("Invalid nomination kind");
    }
    const id = await ctx.db.insert("nominations", {
      kind: args.kind,
      name: args.name,
      nominee: args.nominee,
      city: args.city,
      email: args.email.trim().toLowerCase(),
      story: args.story,
      status: "new",
      createdAt: Date.now(),
    });
    return { id };
  },
});
