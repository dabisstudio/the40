import { mutationGeneric as mutation } from "convex/server";
import { v } from "convex/values";

// Contact + partnership enquiry intake.
export const submit = mutation({
  args: {
    kind: v.string(),
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    if (args.kind !== "contact" && args.kind !== "partnership") {
      throw new Error("Invalid contact kind");
    }
    const id = await ctx.db.insert("contactMessages", {
      kind: args.kind,
      name: args.name,
      email: args.email.trim().toLowerCase(),
      subject: args.subject,
      message: args.message,
      status: "new",
      createdAt: Date.now(),
    });
    return { id };
  },
});
