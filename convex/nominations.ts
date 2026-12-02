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
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    photoStorageId: v.optional(v.string()),
    promptIds: v.optional(v.array(v.string())),
    keywords: v.optional(v.array(v.string())),
    visibility: v.optional(v.string()),
    releaseAccepted: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    if (args.kind !== "nominate" && args.kind !== "guest") {
      throw new Error("Invalid nomination kind");
    }
    if (
      args.visibility !== undefined &&
      args.visibility !== "public" &&
      args.visibility !== "community" &&
      args.visibility !== "private"
    ) {
      throw new Error("Invalid visibility");
    }
    const keywords = (args.keywords ?? []).map((k) => k.trim()).filter(Boolean).slice(0, 8);
    const now = Date.now();
    const id = await ctx.db.insert("nominations", {
      kind: args.kind,
      name: args.name,
      nominee: args.nominee,
      city: args.city,
      email: args.email.trim().toLowerCase(),
      story: args.story,
      title: args.title || undefined,
      summary: args.summary || undefined,
      photoStorageId: args.photoStorageId || undefined,
      promptIds: args.promptIds?.length ? args.promptIds : undefined,
      keywords: keywords.length ? keywords : undefined,
      keywordsText: keywords.length ? keywords.join(" ").toLowerCase() : undefined,
      visibility: args.visibility ?? "private",
      releaseAccepted: args.releaseAccepted ?? false,
      releaseAt: args.releaseAccepted ? now : undefined,
      status: "new",
      createdAt: now,
    });
    return { id };
  },
});

// Mint a one-shot file-storage upload URL for a nomination photo.
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return { url: await ctx.storage.generateUploadUrl() };
  },
});
