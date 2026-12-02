import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// THE 40 transactional backend. Editorial content lives in Sanity;
// everything a visitor SUBMITS lives here.
export default defineSchema({
  newsletterSubscribers: defineTable({
    email: v.string(),
    status: v.string(), // "pending" | "confirmed" | "unsubscribed"
    source: v.optional(v.string()),
    consentAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  nominations: defineTable({
    kind: v.string(), // "nominate" | "guest"
    name: v.string(),
    nominee: v.string(),
    city: v.string(),
    email: v.string(),
    story: v.string(),
    // Metadata-at-save (all optional): title/summary/photo + prompt ids +
    // keywords (array) with a joined lowercase copy for keyword discovery.
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    photoStorageId: v.optional(v.string()),
    promptIds: v.optional(v.array(v.string())),
    keywords: v.optional(v.array(v.string())),
    keywordsText: v.optional(v.string()),
    visibility: v.optional(v.string()), // "public" | "community" | "private"
    releaseAccepted: v.optional(v.boolean()),
    releaseAt: v.optional(v.number()),
    status: v.string(), // "new" | "reviewed" | "accepted" | "archived"
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  contactMessages: defineTable({
    kind: v.string(), // "contact" | "partnership"
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
    status: v.string(), // "new" | "replied" | "archived"
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  premiereWatchers: defineTable({
    citySlug: v.string(),
    email: v.string(),
    notified: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_city", ["citySlug"])
    .index("by_city_email", ["citySlug", "email"]),

  wallAnswers: defineTable({
    name: v.string(),
    text: v.string(),
    status: v.string(), // "live" | "hidden" (moderation)
    visibility: v.optional(v.string()), // "public" | "community" | "private" (absent = public)
    createdAt: v.number(),
  }).index("by_status_time", ["status", "createdAt"]),

  fanCards: defineTable({
    storageId: v.string(),
    name: v.string(),
    city: v.string(),
    answer: v.string(),
    status: v.string(), // "live" | "hidden" (moderation)
    visibility: v.optional(v.string()), // "public" | "community" | "private" (absent = public)
    createdAt: v.number(),
  }).index("by_status_time", ["status", "createdAt"]),

  presence: defineTable({
    sessionId: v.string(),
    citySlug: v.optional(v.string()),
    lastSeen: v.number(),
  })
    .index("by_session", ["sessionId"])
    .index("by_city", ["citySlug"]),
});
