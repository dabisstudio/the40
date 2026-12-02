// THE 40 — Sanity schema: city

import { defineField, defineType } from "sanity";

export const city = defineType({
  name: "city",
  title: "City",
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
    defineField({ name: "country", title: "Country", type: "string" }),
    defineField({ name: "number", title: "City number", type: "string", description: 'e.g. "01"' }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({ name: "tagline", title: "Tagline", type: "string" }),
    defineField({
      name: "status",
      title: "Publication status",
      type: "string",
      options: {
        list: [
          { title: "Now showing", value: "now-showing" },
          { title: "In production", value: "in-production" },
          { title: "Coming soon", value: "coming-soon" },
        ],
      },
      initialValue: "coming-soon",
    }),
    defineField({ name: "coordinates", title: "Map position", type: "geopoint" }),
    defineField({
      name: "timezone",
      title: "Timezone",
      type: "string",
      description: 'IANA timezone, e.g. "Africa/Dakar"',
    }),
    defineField({
      name: "premiereAt",
      title: "Premiere moment",
      type: "datetime",
      description: "Drives the living countdown + notify flow. Leave empty for no countdown.",
    }),
    defineField({ name: "overview", title: "Overview", type: "array", of: [{ type: "block" }] }),
    defineField({
      name: "practicalInfo",
      title: "Know before you go",
      type: "array",
      of: [{ type: "string" }],
      description: "Short practical tips shown on the city page.",
    }),
    defineField({
      name: "sources",
      title: "Sources",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "label", title: "Label", type: "string" }),
            defineField({ name: "url", title: "URL", type: "url" }),
          ],
        },
      ],
    }),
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
  orderings: [{ title: "City number", name: "numberAsc", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { title: "name", subtitle: "country", number: "number", media: "image" },
    prepare: ({ title, subtitle, number, media }) => ({
      title: number ? `${number} — ${title}` : title,
      subtitle,
      media,
    }),
  },
});
