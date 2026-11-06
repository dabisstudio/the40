// THE 40 — Sanity schema: mediaAsset
// Curated photography / video stills with licensing metadata.

import { defineField, defineType } from "sanity";

export const mediaAsset = defineType({
  name: "mediaAsset",
  title: "Media asset",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string" }),
        defineField({ name: "credit", title: "Credit", type: "string" }),
        defineField({ name: "license", title: "License / usage notes", type: "string" }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({ name: "city", title: "Related city", type: "reference", to: [{ type: "city" }] }),
    defineField({ name: "story", title: "Related story", type: "reference", to: [{ type: "story" }] }),
  ],
  preview: {
    select: { title: "title", subtitle: "caption", media: "image" },
  },
});
