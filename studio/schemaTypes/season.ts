// THE 40 — Sanity schema: season

import { defineField, defineType } from "sanity";

export const season = defineType({
  name: "season",
  title: "Season",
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
    defineField({ name: "series", title: "Series", type: "reference", to: [{ type: "series" }] }),
    defineField({ name: "number", title: "Season number", type: "number" }),
    defineField({ name: "summary", title: "Summary", type: "text", rows: 3 }),
  ],
  orderings: [{ title: "Season number", name: "numberAsc", by: [{ field: "number", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "summary" } },
});
