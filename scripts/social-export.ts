#!/usr/bin/env tsx
/**
 * THE 40 — social art exporter.
 *
 * Renders T-01 / T-02 / T-03 / Thumb-A PNGs for every story with Satori +
 * resvg (build-time; the Cloudflare Workers runtime never renders images).
 *
 * Usage:
 *   npm run social:build
 *   npm run social:build -- --crops=og,portrait --stories=from-dakar-to-the-world
 *   npm run social:build -- --templates=t01,thumba
 *   npm run social:build -- --guests=yasmine-el-fassi --templates=g1,g3
 *
 * Story templates (t01/t02/t03/thumba/t05/t08/t10/ogs) render per story;
 * guest templates (g1/g2/g3/g4/t04/ogp) render per person; city templates
 * (t06/t07/ogc) render per city; page templates (oge) render per catalog
 * page. T-09 renders a multi-slide carousel per story.
 * With no filters everything renders; --stories/--guests/--cities/--pages
 * restrict their own loop (and skip the other loops unless also filtered).
 * T-07 needs --date=YYYY-MM-DD (countdown target) and --cities to pick cities.
 *
 * Output: public/social/{crop}/{template}-{slug}.png + manifest.json
 * Image cache: .social-cache/ (gitignored)
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React, { type ReactElement } from "react";
import { cityToPortrait, guestToPortrait, toCardData, toCityData, toGuestData } from "../lib/social/adapters";
import { createImageCache } from "../lib/social/images";
import { cityOgImage, pageOgImage, personOgImage, storyOgImage, type SocialTemplate } from "../lib/social/paths";
import { PAGE_CARDS } from "../lib/social/pages";
import { loadFonts, renderSvg, svgToPng, writeCardFiles } from "../lib/social/render";
import { T01NumberDrop } from "../lib/social/templates/T01NumberDrop";
import { T02GazeTitle } from "../lib/social/templates/T02GazeTitle";
import { T03LessonReceipt } from "../lib/social/templates/T03LessonReceipt";
import { ThumbAConfront } from "../lib/social/templates/ThumbAConfront";
import { G1AnswerCard } from "../lib/social/templates/G1AnswerCard";
import { G2SplitFrame } from "../lib/social/templates/G2SplitFrame";
import { G3TakeoverSlate } from "../lib/social/templates/G3TakeoverSlate";
import { G4PullQuote } from "../lib/social/templates/G4PullQuote";
import { T04Question } from "../lib/social/templates/T04Question";
import { T05FieldLog } from "../lib/social/templates/T05FieldLog";
import { T06Passport } from "../lib/social/templates/T06Passport";
import { T07Countdown } from "../lib/social/templates/T07Countdown";
import { T08ProofStrip } from "../lib/social/templates/T08ProofStrip";
import { T09Slide, buildSlides } from "../lib/social/templates/T09Carousel";
import { T10AudioWave } from "../lib/social/templates/T10AudioWave";
import { OGSStoryCinematic } from "../lib/social/templates/OGSStoryCinematic";
import { OGPortrait } from "../lib/social/templates/OGPortrait";
import { OGEEditorial } from "../lib/social/templates/OGEEditorial";
import { CROPS, type CropName } from "../lib/social/tokens";
import type { CardData, CityData, GuestData, PageData } from "../lib/social/types";
import { cities, people, stories } from "../lib/data/sample-content";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = path.join(ROOT, ".social-cache");
const OUT_DIR = path.join(ROOT, "public/social");

// ---- args ----

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return undefined;
  const eq = hit.indexOf("=");
  return eq === -1 ? "" : hit.slice(eq + 1);
}

function listArg(name: string): string[] | undefined {
  const v = arg(name);
  if (v === undefined) return undefined;
  return v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

// ---- render matrix ----

interface StoryTemplateDef {
  kind: "story";
  crops: CropName[];
  element: (d: CardData, crop: CropName) => ReactElement;
}

interface GuestTemplateDef {
  kind: "guest";
  crops: CropName[];
  element: (g: GuestData, crop: CropName) => ReactElement;
}

interface CityTemplateDef {
  kind: "city";
  crops: CropName[];
  element: (c: CityData, crop: CropName) => ReactElement;
}

interface PageTemplateDef {
  kind: "page";
  crops: CropName[];
  element: (p: PageData, crop: CropName) => ReactElement;
}

type TemplateDef = StoryTemplateDef | GuestTemplateDef | CityTemplateDef | PageTemplateDef;

// T-09 is handled separately (multi-slide carousel per story).
const TEMPLATES: Partial<Record<SocialTemplate, TemplateDef>> = {
  t01: {
    kind: "story",
    crops: ["og", "portrait", "story", "landscape"],
    element: (d, crop) => React.createElement(T01NumberDrop, { d, crop, tone: "ink" }),
  },
  t02: {
    kind: "story",
    crops: ["og", "portrait", "story"],
    element: (d, crop) => React.createElement(T02GazeTitle, { d, crop, tone: "ink" }),
  },
  t03: {
    kind: "story",
    crops: ["og", "portrait", "story"],
    element: (d, crop) => React.createElement(T03LessonReceipt, { d, crop, tone: "paper" }),
  },
  thumba: {
    kind: "story",
    crops: ["thumb"],
    element: (d, crop) => React.createElement(ThumbAConfront, { d, crop }),
  },
  g1: {
    kind: "guest",
    crops: ["og", "portrait", "story"],
    element: (g, crop) => React.createElement(G1AnswerCard, { g, crop, tone: "ink" }),
  },
  g2: {
    kind: "guest",
    crops: ["og", "portrait", "story"],
    element: (g, crop) => React.createElement(G2SplitFrame, { g, crop }),
  },
  g3: {
    kind: "guest",
    crops: ["story"],
    element: (g, crop) => React.createElement(G3TakeoverSlate, { g, crop }),
  },
  g4: {
    kind: "guest",
    crops: ["og", "portrait", "story"],
    element: (g, crop) => React.createElement(G4PullQuote, { g, crop, tone: "ink" }),
  },
  t04: {
    kind: "guest",
    crops: ["og", "portrait", "story"],
    element: (g, crop) => React.createElement(T04Question, { g, crop, tone: "ink" }),
  },
  t05: {
    kind: "story",
    crops: ["og", "portrait", "story"],
    element: (d, crop) => React.createElement(T05FieldLog, { d, crop, tone: "paper" }),
  },
  t06: {
    kind: "city",
    crops: ["og", "portrait", "story"],
    element: (c, crop) => React.createElement(T06Passport, { c, crop, tone: "ink" }),
  },
  t07: {
    kind: "city",
    crops: ["og", "portrait", "story"],
    element: (c, crop) => React.createElement(T07Countdown, { c, crop, tone: "ink" }),
  },
  t08: {
    kind: "story",
    crops: ["og", "portrait", "story"],
    element: (d, crop) => React.createElement(T08ProofStrip, { d, crop, tone: "ink" }),
  },
  t10: {
    kind: "story",
    crops: ["og", "portrait", "story"],
    element: (d, crop) => React.createElement(T10AudioWave, { d, crop, tone: "ink" }),
  },
  ogs: {
    kind: "story",
    crops: ["og"],
    element: (d, crop) => React.createElement(OGSStoryCinematic, { d, crop, tone: "ink" }),
  },
  ogp: {
    kind: "guest",
    crops: ["og"],
    element: (g, crop) => React.createElement(OGPortrait, { d: guestToPortrait(g), crop, tone: "ink" }),
  },
  ogc: {
    kind: "city",
    crops: ["og"],
    element: (c, crop) => React.createElement(OGPortrait, { d: cityToPortrait(c), crop, tone: "ink" }),
  },
  oge: {
    kind: "page",
    crops: ["og"],
    element: (p, crop) => React.createElement(OGEEditorial, { d: p, crop, tone: "ink" }),
  },
};

interface ManifestItem {
  kind: "story" | "guest" | "city" | "page";
  template: SocialTemplate;
  crop: CropName;
  slug: string;
  slide?: number;
  slides?: number;
  file: string;
  bytes: number;
  svgFile: string;
  svgBytes: number;
  coverHash: string;
  portraitHash: string;
}

async function main(): Promise<void> {
  const onlyCrops = listArg("crops") as CropName[] | undefined;
  const onlyStories = listArg("stories");
  const onlyGuests = listArg("guests");
  const onlyCities = listArg("cities");
  const onlyPages = listArg("pages");
  const onlyTemplates = listArg("templates") as SocialTemplate[] | undefined;
  const launchDate = arg("date");
  let t07Warned = false;

  const pickedStories = stories.filter((s) => {
    if (!onlyStories || onlyStories.includes("all")) return true;
    return onlyStories.includes(s.slug);
  });
  const pickedGuests = people.filter((p) => {
    if (!onlyGuests || onlyGuests.includes("all")) return true;
    return onlyGuests.includes(p.slug);
  });
  const pickedCities = cities.filter((c) => {
    if (!onlyCities || onlyCities.includes("all")) return true;
    return onlyCities.includes(c.slug);
  });
  const pickedPages = PAGE_CARDS.filter((p) => {
    if (!onlyPages || onlyPages.includes("all")) return true;
    return onlyPages.includes(p.key);
  });
  const anyFilter = !!onlyStories || !!onlyGuests || !!onlyCities || !!onlyPages;
  const runStories = !anyFilter || !!onlyStories;
  const runGuests = !anyFilter || !!onlyGuests;
  const runCities = !anyFilter || !!onlyCities;
  const runPages = !anyFilter || !!onlyPages;
  const activeStories = runStories ? pickedStories : [];
  const activeGuests = runGuests ? pickedGuests : [];
  const activeCities = runCities ? pickedCities : [];
  const activePages = runPages ? pickedPages : [];
  if (runStories && pickedStories.length === 0) {
    console.error("No stories matched --stories filter.");
    process.exit(1);
  }
  if (runGuests && pickedGuests.length === 0) {
    console.error("No guests matched --guests filter.");
    process.exit(1);
  }
  if (runCities && pickedCities.length === 0) {
    console.error("No cities matched --cities filter.");
    process.exit(1);
  }
  if (runPages && pickedPages.length === 0) {
    console.error("No pages matched --pages filter.");
    process.exit(1);
  }

  const { fonts, hash: fontsHash } = await loadFonts(ROOT);
  const cache = createImageCache(CACHE_DIR);
  const items: ManifestItem[] = [];
  const warnings: string[] = [];

  for (const story of activeStories) {
    const city = cities.find((c) => c.slug === story.citySlug);
    const person = people.find((p) => p.slug === story.personSlug);
    const cover = cache.toDataUri(story.cover, 1600);
    const portrait = cache.toDataUri(person?.portrait ?? "", 1080);
    const portraitThumb = cache.toDataUri(person?.portrait ?? "", 1280, { height: 720, faces: true });
    if (!cover.uri) warnings.push(`${story.slug}: cover unavailable — typographic fallback`);
    if (!portrait.uri) warnings.push(`${story.slug}: portrait unavailable — typographic fallback`);
    const d = toCardData(story, city, person, {
      cover: cover.uri,
      portrait: portrait.uri,
      portraitThumb: portraitThumb.uri,
    });

    for (const [name, def] of Object.entries(TEMPLATES) as Array<[SocialTemplate, TemplateDef]>) {
      if (def.kind !== "story") continue;
      if (onlyTemplates && !onlyTemplates.includes(name)) continue;
      for (const crop of def.crops) {
        if (onlyCrops && !onlyCrops.includes(crop)) continue;
        const spec = CROPS[crop];
        const svg = await renderSvg(def.element(d, crop), spec.w, spec.h, fonts);
        const png = svgToPng(svg, spec.w);
        const out = writeCardFiles(ROOT, path.join(OUT_DIR, crop), `${name}-${story.slug}`, svg, png);
        items.push({
          kind: "story",
          template: name,
          crop,
          slug: story.slug,
          ...out,
          coverHash: cover.hash,
          portraitHash: portrait.hash,
        });
        console.log(`  ${out.file} (${(out.bytes / 1024).toFixed(0)} KB + ${(out.svgBytes / 1024).toFixed(0)} KB svg)`);
      }
    }
    // T-09 carousel: one opener + up to 4 lesson bodies + CTA (portrait).
    if ((!onlyTemplates || onlyTemplates.includes("t09")) && (!onlyCrops || onlyCrops.includes("portrait"))) {
      const spec = CROPS.portrait;
      for (const s of buildSlides(d)) {
        const svg = await renderSvg(
          React.createElement(T09Slide, { d, slide: s, crop: "portrait" }),
          spec.w,
          spec.h,
          fonts,
        );
        const png = svgToPng(svg, spec.w);
        const base = `t09-${story.slug}-${String(s.index + 1).padStart(2, "0")}`;
        const out = writeCardFiles(ROOT, path.join(OUT_DIR, "portrait"), base, svg, png);
        items.push({
          kind: "story",
          template: "t09",
          crop: "portrait",
          slug: story.slug,
          slide: s.index + 1,
          slides: s.total,
          ...out,
          coverHash: cover.hash,
          portraitHash: portrait.hash,
        });
        console.log(`  ${out.file} (${(out.bytes / 1024).toFixed(0)} KB + ${(out.svgBytes / 1024).toFixed(0)} KB svg)`);
      }
    }
    // Keep the metadata helper honest: default OG must exist after a full run.
    if (!onlyCrops && !onlyTemplates) {
      const og = path.join(ROOT, "public", storyOgImage(story.slug));
      if (!existsSync(og)) warnings.push(`${story.slug}: default OG missing (${storyOgImage(story.slug)})`);
    }
  }

  for (const person of activeGuests) {
    const city = cities.find((c) => c.slug === person.citySlug);
    const story = stories.find((s) => s.personSlug === person.slug);
    const portrait = cache.toDataUri(person.portrait, 1080);
    const portraitThumb = cache.toDataUri(person.portrait, 1280, { height: 720, faces: true });
    const cityStill = cache.toDataUri(city?.image ?? "", 1600);
    if (!portrait.uri) warnings.push(`${person.slug}: portrait unavailable — typographic fallback`);
    if (!cityStill.uri) warnings.push(`${person.slug}: city still unavailable — typographic fallback`);
    const g = toGuestData(person, city, story, {
      portrait: portrait.uri,
      portraitThumb: portraitThumb.uri,
      cityStill: cityStill.uri,
    });

    for (const [name, def] of Object.entries(TEMPLATES) as Array<[SocialTemplate, TemplateDef]>) {
      if (def.kind !== "guest") continue;
      if (onlyTemplates && !onlyTemplates.includes(name)) continue;
      for (const crop of def.crops) {
        if (onlyCrops && !onlyCrops.includes(crop)) continue;
        const spec = CROPS[crop];
        const svg = await renderSvg(def.element(g, crop), spec.w, spec.h, fonts);
        const png = svgToPng(svg, spec.w);
        const out = writeCardFiles(ROOT, path.join(OUT_DIR, crop), `${name}-${person.slug}`, svg, png);
        items.push({
          kind: "guest",
          template: name,
          crop,
          slug: person.slug,
          ...out,
          coverHash: cityStill.hash,
          portraitHash: portrait.hash,
        });
        console.log(`  ${out.file} (${(out.bytes / 1024).toFixed(0)} KB + ${(out.svgBytes / 1024).toFixed(0)} KB svg)`);
      }
    }
    if (!onlyCrops && !onlyTemplates) {
      const og = path.join(ROOT, "public", personOgImage(person.slug));
      if (!existsSync(og)) warnings.push(`${person.slug}: default guest OG missing (${personOgImage(person.slug)})`);
    }
  }

  for (const city of activeCities) {
    const guest = people.find((p) => p.citySlug === city.slug);
    const still = cache.toDataUri(city.image, 1600);
    if (!still.uri) warnings.push(`${city.slug}: city still unavailable — typographic fallback`);
    const c = toCityData(city, guest, still.uri, launchDate);

    for (const [name, def] of Object.entries(TEMPLATES) as Array<[SocialTemplate, TemplateDef]>) {
      if (def.kind !== "city") continue;
      if (onlyTemplates && !onlyTemplates.includes(name)) continue;
      if (name === "t07" && !launchDate) {
        if (!t07Warned) {
          warnings.push("t07 skipped: pass --date=YYYY-MM-DD to render countdowns");
          t07Warned = true;
        }
        continue;
      }
      for (const crop of def.crops) {
        if (onlyCrops && !onlyCrops.includes(crop)) continue;
        const spec = CROPS[crop];
        const svg = await renderSvg(def.element(c, crop), spec.w, spec.h, fonts);
        const png = svgToPng(svg, spec.w);
        const out = writeCardFiles(ROOT, path.join(OUT_DIR, crop), `${name}-${city.slug}`, svg, png);
        items.push({
          kind: "city",
          template: name,
          crop,
          slug: city.slug,
          ...out,
          coverHash: still.hash,
          portraitHash: "",
        });
        console.log(`  ${out.file} (${(out.bytes / 1024).toFixed(0)} KB + ${(out.svgBytes / 1024).toFixed(0)} KB svg)`);
      }
    }
    if (!onlyCrops && !onlyTemplates) {
      const og = path.join(ROOT, "public", cityOgImage(city.slug));
      if (!existsSync(og)) warnings.push(`${city.slug}: default city OG missing (${cityOgImage(city.slug)})`);
    }
  }

  for (const page of activePages) {
    for (const [name, def] of Object.entries(TEMPLATES) as Array<[SocialTemplate, TemplateDef]>) {
      if (def.kind !== "page") continue;
      if (onlyTemplates && !onlyTemplates.includes(name)) continue;
      for (const crop of def.crops) {
        if (onlyCrops && !onlyCrops.includes(crop)) continue;
        const spec = CROPS[crop];
        const svg = await renderSvg(def.element(page, crop), spec.w, spec.h, fonts);
        const png = svgToPng(svg, spec.w);
        const out = writeCardFiles(ROOT, path.join(OUT_DIR, crop), `${name}-${page.key}`, svg, png);
        items.push({
          kind: "page",
          template: name,
          crop,
          slug: page.key,
          ...out,
          coverHash: "",
          portraitHash: "",
        });
        console.log(`  ${out.file} (${(out.bytes / 1024).toFixed(0)} KB + ${(out.svgBytes / 1024).toFixed(0)} KB svg)`);
      }
    }
    if (!onlyCrops && !onlyTemplates) {
      const og = path.join(ROOT, "public", pageOgImage(page.key));
      if (!existsSync(og)) warnings.push(`${page.key}: default page OG missing (${pageOgImage(page.key)})`);
    }
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    path.join(OUT_DIR, "manifest.json"),
    JSON.stringify(
      { generatedAt: new Date().toISOString(), source: "sample", fontsHash, items },
      null,
      2,
    ) + "\n",
  );

  console.log(`\nDone: ${items.length} cards (PNG + SVG), fonts ${fontsHash}.`);
  for (const w of warnings) console.log(`WARN: ${w}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
