// THE 40 — GROQ queries. Projections mirror the app content types
// in types/content.ts so results map 1:1 with minimal normalization.

import { groq } from "next-sanity";

const storyProjection = /* groq */ `
  "slug": slug.current,
  number,
  title,
  standfirst,
  socialHook,
  hookMinute,
  "cover": cover.asset->url,
  "citySlug": city->slug.current,
  "personSlug": person->slug.current,
  episode {
    "id": _key,
    title,
    duration,
    videoUrl,
    chapters[] { time, title }
  },
  "chapters": chapters[] {
    heading,
    "paragraphs": body[].children[].text
  },
  "lessons": lessons[]-> { title, body },
  questions[] { text, signature },
  "publishedAt": coalesce(publishedAt, _createdAt),
  readingMinutes,
  featured,
  credits[] { role, name }
`;

export const storiesQuery = groq`
  *[_type == "story"] | order(coalesce(publishedAt, _createdAt) asc) {
    ${storyProjection}
  }
`;

export const storyBySlugQuery = groq`
  *[_type == "story" && slug.current == $slug][0] {
    ${storyProjection}
  }
`;

export const featuredStoryQuery = groq`
  *[_type == "story" && featured == true] | order(coalesce(publishedAt, _createdAt) desc)[0] {
    ${storyProjection}
  }
`;

export const peopleQuery = groq`
  *[_type == "person"] | order(name asc) {
    "slug": slug.current,
    name,
    role,
    "citySlug": city->slug.current,
    "portrait": portrait.asset->url,
    "portraitHotspot": portrait.hotspot { x, y },
    intro,
    quote
  }
`;

export const personBySlugQuery = groq`
  *[_type == "person" && slug.current == $slug][0] {
    "slug": slug.current,
    name,
    role,
    "citySlug": city->slug.current,
    "portrait": portrait.asset->url,
    "portraitHotspot": portrait.hotspot { x, y },
    intro,
    quote
  }
`;

const cityProjection = /* groq */ `
  "slug": slug.current,
  name,
  country,
  number,
  "image": image.asset->url,
  tagline,
  status,
  "coordinates": coordinates { "lat": lat, "lon": lng },
  timezone,
  premiereAt,
  "overview": overview[].children[].text,
  practicalInfo,
  sources[] { label, url }
`;

export const citiesQuery = groq`
  *[_type == "city"] | order(number asc) {
    ${cityProjection}
  }
`;

export const cityBySlugQuery = groq`
  *[_type == "city" && slug.current == $slug][0] {
    ${cityProjection}
  }
`;

const journalProjection = /* groq */ `
  "slug": slug.current,
  title,
  standfirst,
  "cover": cover.asset->url,
  "publishedAt": coalesce(publishedAt, _createdAt),
  readingMinutes,
  "body": body[].children[].text
`;

export const journalPostsQuery = groq`
  *[_type == "journalPost"] | order(coalesce(publishedAt, _createdAt) desc) {
    ${journalProjection}
  }
`;

export const journalPostBySlugQuery = groq`
  *[_type == "journalPost" && slug.current == $slug][0] {
    ${journalProjection}
  }
`;

const experimentProjection = /* groq */ `
  "slug": slug.current,
  number,
  title,
  "premise": coalesce(premise, excerpt),
  "body": body[].children[].text,
  "status": coalesce(status, "ongoing")
`;

export const experimentsQuery = groq`
  *[_type == "experiment"] | order(coalesce(publishedAt, _createdAt) asc) {
    ${experimentProjection}
  }
`;

export const experimentBySlugQuery = groq`
  *[_type == "experiment" && slug.current == $slug][0] {
    ${experimentProjection}
  }
`;
