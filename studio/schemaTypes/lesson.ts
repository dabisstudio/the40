// THE 40 — Sanity schema: lesson

import { defineField, defineType } from "sanity";

export const lesson = defineType({
  name: "lesson",
  title: "Lesson",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
    }),
    defineField({ name: "number", title: "Lesson number", type: "string", description: 'e.g. "01" of 40' }),
    defineField({ name: "body", title: "Body", type: "text", rows: 4 }),
    defineField({ name: "story", title: "Source story", type: "reference", to: [{ type: "story" }] }),
  ],
  orderings: [{ title: "Lesson number", name: "numberAsc", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { title: "title", number: "number" },
    prepare: ({ title, number }) => ({
      title: number ? `${number} — ${title}` : title,
    }),
  },
});
