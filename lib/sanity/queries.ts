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
  featured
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

export const citiesQuery = groq`
  *[_type == "city"] | order(number asc) {
    "slug": slug.current,
    name,
    country,
    number,
    "image": image.asset->url,
    tagline,
    status,
    "coordinates": coordinates { "lat": lat, "lon": lng },
    timezone,
    premiereAt
  }
`;

export const cityBySlugQuery = groq`
  *[_type == "city" && slug.current == $slug][0] {
    "slug": slug.current,
    name,
    country,
    number,
    "image": image.asset->url,
    tagline,
    status,
    "coordinates": coordinates { "lat": lat, "lon": lng },
    timezone,
    premiereAt
  }
`;
