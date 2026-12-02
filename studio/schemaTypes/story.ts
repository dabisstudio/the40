// THE 40 — Sanity schema: story
// Long-form editorial story: one city, one person, one 40-minute film.

import { defineField, defineType } from "sanity";

export const story = defineType({
  name: "story",
  title: "Story",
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
    defineField({ name: "number", title: "Story number", type: "string", description: 'e.g. "001"' }),
    defineField({ name: "standfirst", title: "Standfirst", type: "text", rows: 3 }),
    defineField({
      name: "socialHook",
      title: "Social hook",
      type: "string",
      description: "On-image hook for social cards (≤ 7 words). Falls back to the title.",
    }),
    defineField({
      name: "hookMinute",
      title: "Hook minute",
      type: "string",
      description: 'Minute mark for the hook, e.g. "22:30". Falls back to a mid-film chapter.',
    }),
    defineField({
      name: "cover",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "city",
      title: "City",
      type: "reference",
      to: [{ type: "city" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "person",
      title: "Featured person",
      type: "reference",
      to: [{ type: "person" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "series",
      title: "Series",
      type: "reference",
      to: [{ type: "series" }],
    }),
    defineField({
      name: "season",
      title: "Season",
      type: "reference",
      to: [{ type: "season" }],
    }),
    defineField({
      name: "episode",
      title: "Episode",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Episode title", type: "string" }),
        defineField({ name: "duration", title: "Duration", type: "string", description: 'e.g. "40 min"' }),
        defineField({ name: "videoUrl", title: "Video URL", type: "url", description: "Empty means coming soon" }),
        defineField({
          name: "chapters",
          title: "Film chapters",
          type: "array",
          of: [
            {
              type: "object",
              fields: [
                defineField({ name: "time", title: "Timestamp", type: "string" }),
                defineField({ name: "title", title: "Chapter title", type: "string" }),
              ],
            },
          ],
        }),
      ],
    }),
    defineField({
      name: "chapters",
      title: "Editorial chapters",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "heading", title: "Heading", type: "string" }),
            defineField({ name: "body", title: "Body", type: "array", of: [{ type: "block" }] }),
          ],
        },
      ],
    }),
    defineField({
      name: "lessons",
      title: "Lessons",
      type: "array",
      of: [{ type: "reference", to: [{ type: "lesson" }] }],
    }),
    defineField({
      name: "questions",
      title: "Questions",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "text", title: "Question", type: "string" }),
            defineField({ name: "signature", title: "Signature closing question", type: "boolean" }),
          ],
        },
      ],
    }),
    defineField({
      name: "credits",
      title: "Film credits",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            defineField({ name: "role", title: "Role", type: "string" }),
            defineField({ name: "name", title: "Name", type: "string" }),
          ],
        },
      ],
    }),
    defineField({ name: "publishedAt", title: "Published at", type: "datetime" }),
    defineField({ name: "readingMinutes", title: "Reading time (minutes)", type: "number" }),
    defineField({
      name: "featured",
      title: "Featured on homepage",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Meta title", type: "string" }),
        defineField({ name: "description", title: "Meta description", type: "text", rows: 2 }),
        defineField({ name: "keywords", title: "Keywords", type: "array", of: [{ type: "string" }] }),
      ],
    }),
  ],
  orderings: [
    { title: "Published, newest", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] },
    { title: "Story number", name: "numberAsc", by: [{ field: "number", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title", number: "number", media: "cover" },
    prepare: ({ title, number, media }) => ({
      title: number ? `${number} — ${title}` : title,
      media,
    }),
  },
});
