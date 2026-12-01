// THE 40 — deterministic canvas text engine (client-safe).
// Manual per-character tracking (no ctx.letterSpacing dependency) plus
// greedy wrap with ellipsis clamp. Shared by the G-1 fan cards and the
// passport share card so all client art matches the Satori originals.

export function trackedAdvance(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  tracking: number,
): number {
  ctx.font = font;
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + tracking;
  return w;
}

export function drawTrackedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  yTop: number,
  font: string,
  tracking: number,
  color: string,
): void {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, yTop);
    cx += ctx.measureText(ch).width + tracking;
  }
}

export interface WrappedText {
  lines: string[];
  truncated: boolean;
}

/** Greedy word wrap with ellipsis clamp (mirrors -webkit-box line-clamp). */
export function wrapTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  tracking: number,
  maxLines: number,
): WrappedText {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  const fits = (s: string): boolean => trackedAdvance(ctx, s, font, tracking) <= maxWidth;
  const pushLine = (): void => {
    if (line) lines.push(line);
    line = "";
  };
  const breakWord = (word: string): void => {
    // Hard-break overlong tokens (URLs, hashtags) character by character.
    let chunk = "";
    for (const ch of word) {
      if (fits(chunk + ch)) {
        chunk += ch;
      } else {
        if (chunk) lines.push(chunk);
        chunk = ch;
      }
    }
    line = chunk;
  };
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (fits(trial)) {
      line = trial;
      continue;
    }
    if (!line) {
      breakWord(word);
      continue;
    }
    pushLine();
    if (fits(word)) {
      line = word;
    } else {
      breakWord(word);
    }
  }
  pushLine();
  if (lines.length <= maxLines) return { lines, truncated: false };
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 0 && !fits(`${last}…`)) last = last.replace(/\s*\S*$/, "").trimEnd();
  kept[maxLines - 1] = last ? `${last}…` : "…";
  return { lines: kept, truncated: true };
}

export function monoFont(weight: 400 | 700, size: number): string {
  return `${weight} ${size}px "Space Mono", monospace`;
}

export function serifItalic(size: number): string {
  return `italic 500 ${size}px Fraunces, Georgia, serif`;
}

export function serifRegular(size: number): string {
  return `500 ${size}px Fraunces, Georgia, serif`;
}

export function serifBold(size: number): string {
  return `600 ${size}px Fraunces, Georgia, serif`;
}
