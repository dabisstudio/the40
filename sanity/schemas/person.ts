// THE 40 — Sanity schema: person
// People featured in stories. Sample/starter content must stay clearly
// illustrative — never fake claims about real people.

import { defineField, defineType } from "sanity";

export const person = defineType({
  name: "person",
  title: "Person",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "role", title: "Role / descriptor", type: "string" }),
    defineField({ name: "city", title: "City", type: "reference", to: [{ type: "city" }] }),
    defineField({
      name: "portrait",
      title: "Portrait",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({ name: "intro", title: "Short intro", type: "text", rows: 3 }),
    defineField({ name: "quote", title: "Featured quote", type: "text", rows: 2 }),
    defineField({ name: "bio", title: "Full bio", type: "array", of: [{ type: "block" }] }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Meta title", type: "string" }),
        defineField({ name: "description", title: "Meta description", type: "text", rows: 2 }),
      ],
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "role", media: "portrait" },
  },
});
