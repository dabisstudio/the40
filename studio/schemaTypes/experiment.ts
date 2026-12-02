// THE 40 — Sanity schema: experiment
// Interactive / movement experiments attached to stories or standing alone.

import { defineField, defineType } from "sanity";

export const experiment = defineType({
  name: "experiment",
  title: "Experiment",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "excerpt", title: "Excerpt", type: "text", rows: 3 }),
    defineField({ name: "number", title: "Number", type: "string", description: 'e.g. "E01"' }),
    defineField({ name: "premise", title: "Premise", type: "text", rows: 2 }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: { list: ["ongoing", "complete"], layout: "radio" },
      initialValue: "ongoing",
    }),
    defineField({ name: "story", title: "Related story", type: "reference", to: [{ type: "story" }] }),
    defineField({ name: "city", title: "Related city", type: "reference", to: [{ type: "city" }] }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({ name: "body", title: "Body", type: "array", of: [{ type: "block" }] }),
    defineField({ name: "publishedAt", title: "Published at", type: "datetime" }),
  ],
  preview: { select: { title: "title", subtitle: "excerpt", media: "cover" } },
});
