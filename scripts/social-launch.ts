#!/usr/bin/env node
/**
 * THE 40 — launch sequencer.
 *
 * Plans a dated launch-week campaign for one story: renders dated T-07
 * countdowns, references the already-built cards/teaser/carousel, and
 * writes ready-to-post captions.
 *
 * Usage:
 *   npm run social:launch -- --story=from-dakar-to-the-world --date=2026-12-01
 *   npm run social:launch -- --story=from-dakar-to-the-world --date=2026-12-01 --days=7,3,1
 *
 * Output: public/social/launch/{slug}/plan.json + captions.md + t07 renders.
 * Run `npm run social:build` (and teaser) first so referenced art exists.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { formatLogDate, hookFor, toCardData, toCityData, toGuestData } from "../lib/social/adapters";
import { createImageCache } from "../lib/social/images";
import { loadFonts, renderSvg, svgToPng, writeCardFiles } from "../lib/social/render";
import { T07Countdown } from "../lib/social/templates/T07Countdown";
import { T09Slide, buildSlides } from "../lib/social/templates/T09Carousel";
import { CROPS, type CropName } from "../lib/social/tokens";
import { teaserFor } from "../lib/social/teaser";
import { cities, people, stories } from "../lib/data/sample-content";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = path.join(ROOT, ".social-cache");
const SOCIAL_DIR = path.join(ROOT, "public/social");
const SITE = "https://the40.cc";
const TAGS = "#WhatsWorthYour40 #THE40 #40MinFitOriginal";

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return undefined;
  const eq = hit.indexOf("=");
  return eq === -1 ? "" : hit.slice(eq + 1);
}

function addDays(iso: string, offset: number): string {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

interface Post {
  slot: string;
  template: string;
  files: string[];
  note: string;
}

interface LaunchDay {
  offset: number;
  date: string;
  label: string;
  caption: string;
  posts: Post[];
}

function rel(p: string): string {
  return path.relative(ROOT, p);
}

function art(template: string, crop: CropName, slug: string): string {
  return rel(path.join(SOCIAL_DIR, crop, `${template}-${slug}.png`));
}

async function main(): Promise<void> {
  const storySlug = arg("story");
  const premiere = arg("date")?.slice(0, 10);
  if (!storySlug || !premiere || !/^\d{4}-\d{2}-\d{2}$/.test(premiere)) {
    console.error("Usage: npm run social:launch -- --story={slug} --date=YYYY-MM-DD [--days=7,3]");
    process.exit(1);
  }
  const countdownDays = (arg("days") ?? "7,3")
    .split(",")
    .map((s) => parseInt(s.trim(), 10))
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 99);
  if (countdownDays.length === 0) {
    console.error("--days must list day counts 1..99, e.g. --days=7,3,1");
    process.exit(1);
  }

  const story = stories.find((s) => s.slug === storySlug);
  if (!story) {
    console.error(`Unknown story "${storySlug}".`);
    process.exit(1);
  }
  const city = cities.find((c) => c.slug === story.citySlug);
  if (!city) {
    console.error(`Story "${storySlug}" has no city — launch needs one.`);
    process.exit(1);
  }
  const person = people.find((p) => p.slug === story.personSlug);
  const url = `${SITE}/stories/${story.slug}`;
  const outDir = path.join(SOCIAL_DIR, "launch", story.slug);
  mkdirSync(outDir, { recursive: true });

  const { fonts } = await loadFonts(ROOT);
  const cache = createImageCache(CACHE_DIR);
  const d = toCardData(story, city, person, { cover: "", portrait: "", portraitThumb: "" });
  const g = person ? toGuestData(person, city, story, { portrait: "", portraitThumb: "", cityStill: "" }) : null;
  const hook = hookFor(story);
  const cityUp = city.name.toUpperCase();
  const warnings: string[] = [];
  const need = (file: string, hint: string) => {
    if (!existsSync(path.join(ROOT, file))) warnings.push(`missing ${file} — run: ${hint}`);
  };
  const buildHint = `npm run social:build -- --stories=${story.slug}`;

  // ---- dated T-07 countdown renders ----
  const still = cache.toDataUri(city.image, 1600);
  const t07crops: CropName[] = ["og", "portrait", "story"];
  const t07files: Record<number, string[]> = {};
  for (const days of countdownDays) {
    const c = toCityData(city, person, still.uri, premiere, days);
    t07files[days] = [];
    for (const crop of t07crops) {
      const spec = CROPS[crop];
      const svg = await renderSvg(
        React.createElement(T07Countdown, { c, crop, tone: "ink" }),
        spec.w,
        spec.h,
        fonts,
      );
      const png = svgToPng(svg, spec.w);
      const base = `t07-${city.slug}-d${String(days).padStart(2, "0")}-${crop}`;
      const out = writeCardFiles(ROOT, outDir, base, svg, png);
      t07files[days].push(out.file);
      console.log(`  ${out.file}`);
    }
  }

  // ---- carousel slide list ----
  const slides = buildSlides(d);
  const slideFiles = slides.map(
    (_, i) => `public/social/portrait/t09-${story.slug}-${String(i + 1).padStart(2, "0")}.png`,
  );

  // ---- campaign days ----
  const days: LaunchDay[] = [];
  const personLine = person ? ` with ${person.name}` : "";
  const minuteLine = d.minuteMark ? ` At MIN ${d.minuteMark}, the line that broke the edit.` : "";

  for (const n of [...countdownDays].sort((a, b) => b - a)) {
    const nn = String(n).padStart(2, "0");
    days.push({
      offset: -n,
      date: addDays(premiere, -n),
      label: `Countdown T–${nn}`,
      caption:
        `T–${nn}. ${city.name} is next.\n\n` +
        `40 minutes. One person. One question.\n\n` +
        `What is worth your 40?\n\n` +
        `Premiere ${formatLogDate(premiere)} — ${url}\n\n${TAGS}`,
      posts: t07crops.map((crop, i) => ({
        slot: crop === "og" ? "feed/x" : crop === "portrait" ? "feed" : "story",
        template: "t07",
        files: [t07files[n][i]],
        note: `Countdown ${nn} days out`,
      })),
    });
  }

  days.push({
    offset: -1,
    date: addDays(premiere, -1),
    label: "Hero promo",
    caption:
      `“${hook}”\n\n` +
      `Tomorrow we land in ${city.name}${personLine} — 40 unbroken minutes.\n\n` +
      `Premiere tomorrow. Link in bio.\n${url}\n\n${TAGS}`,
    posts: [
      { slot: "feed", template: "t01", files: [art("t01", "portrait", story.slug)], note: "Number drop" },
      { slot: "story", template: "t02", files: [art("t02", "story", story.slug)], note: "Gaze-to-title" },
    ],
  });

  const teaser = teaserFor(story.slug);
  days.push({
    offset: 0,
    date: premiere,
    label: "Premiere",
    caption:
      `OUT NOW — ${story.title}.\n\n` +
      `${story.standfirst}\n\n` +
      `Watch the teaser, read the full story:\n${url}\n\n${TAGS}`,
    posts: [
      { slot: "feed/x", template: "t01", files: [art("t01", "og", story.slug)], note: "Launch card" },
      { slot: "youtube", template: "thumba", files: [art("thumba", "thumb", story.slug)], note: "Thumbnail" },
      { slot: "feed-carousel", template: "t09", files: slideFiles, note: `${slides.length} slides` },
      ...(teaser
        ? [
            {
              slot: "reels/shorts",
              template: "teaser",
              files: [`public/social/teaser/t15-${story.slug}.mp4`],
              note: "15s teaser",
            },
          ]
        : []),
      ...(person
        ? [
            { slot: "guest-feed", template: "g1", files: [art("g1", "og", person.slug)], note: "Guest posts this" },
            { slot: "guest-story", template: "g1", files: [art("g1", "story", person.slug)], note: "Guest story" },
          ]
        : []),
    ],
  });
  if (!teaser) warnings.push(`no teaser rendered — run: npm run social:teaser -- --story=${story.slug}`);
  if (!person) warnings.push("no featured person — guest posts skipped");

  days.push({
    offset: 2,
    date: addDays(premiere, 2),
    label: "Lessons",
    caption:
      `“${d.lessonTitle}”\n\n` +
      `What ${city.name} taught us in 40 minutes.${minuteLine}\n\n` +
      `Full story:\n${url}\n\n${TAGS}`,
    posts: [
      { slot: "feed", template: "t03", files: [art("t03", "portrait", story.slug)], note: "Lesson receipt" },
      ...(person
        ? [{ slot: "story", template: "t04", files: [art("t04", "story", person.slug)], note: "Q+A card" }]
        : []),
      { slot: "feed/x", template: "t08", files: [art("t08", "og", story.slug)], note: "Proof strip" },
    ],
  });

  days.push({
    offset: 4,
    date: addDays(premiere, 4),
    label: "Depth",
    caption:
      `Still thinking about ${city.name}.\n\n` +
      `The 40-second taste, the field notes, the numbers behind the film — all live.\n\n${url}\n\n${TAGS}`,
    posts: [
      { slot: "story", template: "t10", files: [art("t10", "story", story.slug)], note: "Audio teaser" },
      { slot: "feed", template: "t05", files: [art("t05", "portrait", story.slug)], note: "Field log" },
      ...(person
        ? [{ slot: "feed", template: "g4", files: [art("g4", "og", person.slug)], note: "Guest pull quote" }]
        : []),
      { slot: "feed/x", template: "t06", files: [art("t06", "og", city.slug)], note: "City passport" },
    ],
  });

  // ---- existence checks (referenced art must already exist) ----
  for (const day of days) {
    for (const post of day.posts) {
      const hint =
        post.template === "teaser" ? `npm run social:teaser -- --story=${story.slug}` : buildHint;
      for (const f of post.files) {
        if (f.startsWith("public/social/launch/")) continue; // just rendered
        need(f, hint);
      }
    }
  }

  // ---- plan.json ----
  writeFileSync(
    path.join(outDir, "plan.json"),
    JSON.stringify(
      {
        story: story.slug,
        title: story.title,
        premiereDate: premiere,
        url,
        generatedAt: new Date().toISOString(),
        days: days.map((day) => ({
          offset: day.offset,
          date: day.date,
          label: day.label,
          posts: day.posts,
        })),
      },
      null,
      2,
    ) + "\n",
  );

  // ---- captions.md ----
  const md: string[] = [
    `# Launch — ${story.title} (${story.slug})`,
    ``,
    `Premiere: ${premiere} · ${url}`,
    ``,
  ];
  for (const day of days) {
    const tag = day.offset === 0 ? "D-Day" : day.offset < 0 ? `D${day.offset}` : `D+${day.offset}`;
    md.push(`## ${tag} — ${day.date} — ${day.label}`, ``, `Assets:`, ``);
    for (const post of day.posts) {
      md.push(`- [${post.slot}] ${post.template} — ${post.note}`);
      for (const f of post.files) md.push(`  - \`${f}\``);
    }
    md.push(``, `Copy:`, ``, "```", day.caption, "```", ``);
  }
  writeFileSync(path.join(outDir, "captions.md"), md.join("\n"));

  console.log(`\nLaunch plan: ${rel(path.join(outDir, "plan.json"))}`);
  console.log(`Captions:    ${rel(path.join(outDir, "captions.md"))}`);
  for (const w of warnings) console.log(`WARN: ${w}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
