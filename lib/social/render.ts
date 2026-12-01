// THE 40 — Satori + resvg render harness.
// Node-only: imported exclusively by scripts/social-export.ts, never by app
// code, so it adds zero bytes to the web bundle.

import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ReactElement } from "react";

const FONT_FILES = [
  { file: "fraunces-500.ttf", name: "Fraunces", weight: 500, style: "normal" },
  { file: "fraunces-600.ttf", name: "Fraunces", weight: 600, style: "normal" },
  { file: "fraunces-500-italic.ttf", name: "Fraunces", weight: 500, style: "italic" },
  { file: "fraunces-600-italic.ttf", name: "Fraunces", weight: 600, style: "italic" },
  { file: "space-mono-400.ttf", name: "Space Mono", weight: 400, style: "normal" },
  { file: "space-mono-700.ttf", name: "Space Mono", weight: 700, style: "normal" },
] as const;

export interface SocialFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 500 | 600 | 700;
  style: "normal" | "italic";
}

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

export async function loadFonts(repoRoot: string): Promise<{ fonts: SocialFont[]; hash: string }> {
  const { createHash } = await import("node:crypto");
  const hash = createHash("sha1");
  const fonts: SocialFont[] = [];
  for (const f of FONT_FILES) {
    const buf = await readFile(path.join(repoRoot, "public/fonts", f.file));
    hash.update(buf);
    fonts.push({ name: f.name, weight: f.weight, style: f.style, data: toArrayBuffer(buf) });
  }
  return { fonts, hash: hash.digest("hex").slice(0, 12) };
}

/** Render the Satori SVG string (self-contained: fonts as paths, photos embedded). */
export async function renderSvg(
  element: ReactElement,
  width: number,
  height: number,
  fonts: SocialFont[],
): Promise<string> {
  return satori(element, { width, height, fonts });
}

/** Convert a Satori SVG string to PNG bytes. */
export function svgToPng(svg: string, width: number): Buffer {
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: width } });
  return Buffer.from(resvg.render().asPng());
}

export interface WrittenCard {
  file: string;
  bytes: number;
  svgFile: string;
  svgBytes: number;
}

/** Write a card's PNG + editable SVG side by side; returns manifest fields. */
export function writeCardFiles(
  rootDir: string,
  dir: string,
  base: string,
  svg: string,
  png: Buffer,
): WrittenCard {
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${base}.png`);
  const svgFile = path.join(dir, `${base}.svg`);
  writeFileSync(file, png);
  writeFileSync(svgFile, svg);
  return {
    file: path.relative(rootDir, file),
    bytes: png.length,
    svgFile: path.relative(rootDir, svgFile),
    svgBytes: Buffer.byteLength(svg),
  };
}
