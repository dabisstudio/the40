// THE 40 — Sanity schema registry.
// Imported by a standalone Studio (see README "Sanity CMS setup").
// Kept dependency-free at runtime: the Next.js app never imports this.

import { story } from "./story";
import { person } from "./person";
import { city } from "./city";
import { series } from "./series";
import { season } from "./season";
import { experiment } from "./experiment";
import { lesson } from "./lesson";
import { mediaAsset } from "./mediaAsset";
import { siteSettings } from "./siteSettings";

export const schemaTypes = [
  story,
  person,
  city,
  series,
  season,
  experiment,
  lesson,
  mediaAsset,
  siteSettings,
];

export { story, person, city, series, season, experiment, lesson, mediaAsset, siteSettings };
