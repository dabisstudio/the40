#!/usr/bin/env node
/**
 * THE 40 — teaser exporter (spike: 15s vertical).
 *
 * Renders the motion teaser frame by frame with Satori + resvg, then
 * encodes MP4 with ffmpeg. Deterministic: same inputs ⇒ same bytes
 * (seeded waveform, fixed timeline) except for ffmpeg build metadata.
 *
 * Usage:
 *   npm run social:teaser
 *   npm run social:teaser -- --story=from-dakar-to-the-world
 *   npm run social:teaser -- --story=all --fps=24
 *   npm run social:teaser -- --story=from-dakar-to-the-world --frames=0-47
 *
 * Output: public/social/teaser/t15-{slug}.mp4 (+ manifest.json)
 * Frames: .social-cache/frames/{slug}/NNNN.png (gitignored)
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { toCardData, toGuestData } from "../lib/social/adapters";
import { createImageCache } from "../lib/social/images";
import { TeaserFrame } from "../lib/social/motion/Teaser";
import { TEASER_FPS, TEASER_H, TEASER_SECONDS, TEASER_W } from "../lib/social/motion/timeline";
import { loadFonts, renderSvg, svgToPng } from "../lib/social/render";
import { cities, people, stories } from "../lib/data/sample-content";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE_DIR = path.join(ROOT, ".social-cache");
const FRAMES_DIR = path.join(CACHE_DIR, "frames");
const OUT_DIR = path.join(ROOT, "public/social/teaser");

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return undefined;
  const eq = hit.indexOf("=");
  return eq === -1 ? "" : hit.slice(eq + 1);
}

function parseRange(raw: string | undefined, max: number): { start: number; end: number } {
  if (!raw) return { start: 0, end: max - 1 };
  const m = /^(\d+)-(\d+)$/.exec(raw.trim());
  if (!m) throw new Error(`Bad --frames range "${raw}" (want a-b).`);
  const start = Math.max(0, parseInt(m[1], 10));
  const end = Math.min(max - 1, parseInt(m[2], 10));
  if (start > end) throw new Error(`Bad --frames range "${raw}" (start > end).`);
  return { start, end };
}

async function main(): Promise<void> {
  const storyFilter = arg("story");
  const fps = Math.max(1, parseInt(arg("fps") ?? String(TEASER_FPS), 10) || TEASER_FPS);
  const totalFrames = Math.round(TEASER_SECONDS * fps);
  const { start, end } = parseRange(arg("frames"), totalFrames);
  const partial = start !== 0 || end !== totalFrames - 1;

  const picked = stories.filter((s) => {
    if (!storyFilter || storyFilter === "all") return true;
    return storyFilter.split(",").includes(s.slug);
  });
  if (picked.length === 0) {
    console.error("No stories matched --story filter.");
    process.exit(1);
  }

  const { fonts, hash: fontsHash } = await loadFonts(ROOT);
  const cache = createImageCache(CACHE_DIR);
  const t0 = Date.now();
  const manifest: Array<Record<string, unknown>> = [];

  for (const story of picked) {
    const city = cities.find((c) => c.slug === story.citySlug);
    const person = people.find((p) => p.slug === story.personSlug);
    const cover = cache.toDataUri(story.cover, 1080);
    const portrait = cache.toDataUri(person?.portrait ?? "", 1080);
    const portraitThumb = cache.toDataUri(person?.portrait ?? "", 1280, { height: 720, faces: true });
    const cityStill = cache.toDataUri(city?.image ?? "", 1080);
    const d = toCardData(story, city, person, {
      cover: cover.uri,
      portrait: portrait.uri,
      portraitThumb: portraitThumb.uri,
    });
    const g = person
      ? toGuestData(person, city, story, {
          portrait: portrait.uri,
          portraitThumb: portraitThumb.uri,
          cityStill: cityStill.uri,
        })
      : null;

    const dir = path.join(FRAMES_DIR, story.slug);
    mkdirSync(dir, { recursive: true });
    const frames: string[] = [];
    for (let f = start; f <= end; f++) {
      const svg = await renderSvg(
        React.createElement(TeaserFrame, { d, g, frame: f, fps }),
        TEASER_W,
        TEASER_H,
        fonts,
      );
      const png = svgToPng(svg, TEASER_W);
      const file = path.join(dir, `${String(f).padStart(4, "0")}.png`);
      writeFileSync(file, png);
      frames.push(file);
      if ((f - start + 1) % fps === 0 || f === end) {
        const done = f - start + 1;
        const elapsed = (Date.now() - t0) / 1000;
        console.log(`  ${story.slug}: frame ${done}/${end - start + 1} (${(done / elapsed).toFixed(1)} fps render)`);
      }
    }

    const outFile = path.join(OUT_DIR, `t15-${story.slug}.mp4`);
    if (partial) {
      console.log(`  partial range — skipping encode (${frames.length} frames in ${path.relative(ROOT, dir)})`);
      continue;
    }
    mkdirSync(OUT_DIR, { recursive: true });
    const ff = spawnSync(
      "ffmpeg",
      [
        "-y",
        "-framerate",
        String(fps),
        "-i",
        path.join(dir, "%04d.png"),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "20",
        "-movflags",
        "+faststart",
        outFile,
      ],
      { stdio: "pipe" },
    );
    if (ff.status !== 0) {
      console.error(`ffmpeg failed for ${story.slug}:`);
      console.error(ff.stderr.toString().split("\n").slice(-8).join("\n"));
      process.exit(1);
    }
    const { statSync } = await import("node:fs");
    const bytes = statSync(outFile).size;
    console.log(`  ${path.relative(ROOT, outFile)} (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
    manifest.push({
      slug: story.slug,
      fps,
      seconds: TEASER_SECONDS,
      frames: totalFrames,
      file: path.relative(ROOT, outFile),
      bytes,
      fontsHash,
      coverHash: cover.hash,
      portraitHash: portrait.hash,
    });
  }

  if (!partial) {
    writeFileSync(
      path.join(OUT_DIR, "manifest.json"),
      JSON.stringify({ generatedAt: new Date().toISOString(), source: "sample", items: manifest }, null, 2) + "\n",
    );
  }
  console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(0)}s.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
