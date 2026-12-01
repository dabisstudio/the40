// THE 40 — image fetching for build-time art exporters.
// Downloads via curl with a disk cache (plain Node fetch has no proxy
// configured in this repo's sandbox; curl is proxy-friendly). Shared by
// scripts/social-export.ts and scripts/teaser-export.ts.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync } from "node:fs";
import path from "node:path";

export interface SizedOpts {
  height?: number;
  faces?: boolean;
}

function sha1(s: string | Buffer): string {
  return createHash("sha1").update(s).digest("hex");
}

/** Request sharp art from known CDNs. */
export function sizeImageUrl(url: string, width: number, opts?: SizedOpts): string {
  try {
    const u = new URL(url);
    if (u.hostname === "images.unsplash.com" || u.hostname === "cdn.sanity.io") {
      u.searchParams.set("w", String(width));
      if (opts?.height) u.searchParams.set("h", String(opts.height));
      u.searchParams.set("q", "80");
      u.searchParams.set("auto", "format");
      u.searchParams.set("fit", "crop");
      // imgix face detection keeps eyes in frame on aggressive crops.
      // (Sanity portraits rely on the editor hotspot → focal instead.)
      if (opts?.faces && u.hostname === "images.unsplash.com") u.searchParams.set("crop", "faces");
      return u.toString();
    }
  } catch {
    /* not a URL — return as-is */
  }
  return url;
}

function sniffMime(buf: Buffer): string {
  if (buf.length > 12 && buf[0] === 0x89 && buf[1] === 0x50) return "image/png";
  if (
    buf.length > 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  )
    return "image/webp";
  if (buf.length > 3 && buf[0] === 0x47 && buf[1] === 0x49) return "image/gif";
  return "image/jpeg";
}

function downloadBytes(url: string, cacheDir: string): Buffer | null {
  mkdirSync(cacheDir, { recursive: true });
  const file = path.join(cacheDir, sha1(url));
  if (!existsSync(file)) {
    const r = spawnSync("curl", ["-sSL", "--max-time", "90", "-o", file, url], { stdio: "pipe" });
    if (r.status !== 0 || !existsSync(file)) {
      try {
        unlinkSync(file);
      } catch {
        /* ignore */
      }
      return null;
    }
  }
  try {
    const buf = readFileSync(file);
    return buf.length > 0 ? buf : null;
  } catch {
    return null;
  }
}

export interface ImageCache {
  toDataUri(url: string, width: number, opts?: SizedOpts): { uri: string; hash: string };
}

export function createImageCache(cacheDir: string): ImageCache {
  return {
    toDataUri(url: string, width: number, opts?: SizedOpts): { uri: string; hash: string } {
      if (!url) return { uri: "", hash: "" };
      const sized = sizeImageUrl(url, width, opts);
      const bytes = downloadBytes(sized, cacheDir) ?? (sized === url ? null : downloadBytes(url, cacheDir));
      if (!bytes) return { uri: "", hash: "" };
      return { uri: `data:${sniffMime(bytes)};base64,${bytes.toString("base64")}`, hash: sha1(bytes).slice(0, 12) };
    },
  };
}
