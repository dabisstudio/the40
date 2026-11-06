// THE 40 — Sanity schema: siteSettings (singleton)

import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "siteTitle", title: "Site title", type: "string" }),
    defineField({ name: "tagline", title: "Tagline", type: "string" }),
    defineField({ name: "description", title: "Default meta description", type: "text", rows: 2 }),
    defineField({
      name: "ogImage",
      title: "Default social image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "object",
      fields: [
        defineField({ name: "instagram", title: "Instagram URL", type: "url" }),
        defineField({ name: "x", title: "X URL", type: "url" }),
        defineField({ name: "youtube", title: "YouTube URL", type: "url" }),
      ],
    }),
    defineField({
      name: "newsletter",
      title: "Newsletter",
      type: "object",
      fields: [
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({ name: "copy", title: "Copy", type: "text", rows: 2 }),
      ],
    }),
  ],
  preview: { select: { title: "siteTitle", subtitle: "tagline" } },
});
