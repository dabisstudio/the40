// THE 40 — season recap share card (Canvas 2D, 1080×1350).
// "Wrapped for the journey": count, rank, stamped chips, minutes,
// your own answer back at you. Same text engine + G-1 fonts as the rest.

import { drawTrackedLine, monoFont, serifItalic, trackedAdvance, wrapTracked } from "./text";

export interface RecapCardInput {
  count: number;
  rank: string;
  minutes: number;
  spanDays: number;
  answers: number;
  /** Latest wall answer ("" hides the quote block). */
  answer: string;
  /** Stamped city numbers ("01".."40"), chronological. */
  chips: string[];
}

const W = 1080;
const H = 1350;
const INSET = 72;
const INSET_BOTTOM = 72;
const INK = "#101111";
const PAPER = "#f2f0e9";
const MUTED = "#a5a397";
const LINE = "rgba(242,240,233,0.22)";
const SIGNAL = "#e4572e";

export function renderRecapCard(ctx: CanvasRenderingContext2D, input: RecapCardInput): void {
  const plotW = W - INSET * 2;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);

  // Header.
  const ks = 26;
  ctx.fillStyle = SIGNAL;
  ctx.beginPath();
  ctx.arc(INSET + 7, INSET + ks / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  drawTrackedLine(ctx, "THE 40 — MY SEASON", INSET + 26, INSET, monoFont(700, ks), 4, MUTED);

  // Count + rank.
  const countTop = INSET + ks + 30;
  const countSize = 148;
  const countStr = String(input.count).padStart(2, "0");
  drawTrackedLine(ctx, countStr, INSET, countTop, monoFont(700, countSize), -3, PAPER);
  const countW = trackedAdvance(ctx, countStr, monoFont(700, countSize), -3);
  drawTrackedLine(ctx, "/40", INSET + countW + 12, countTop + countSize - 56, monoFont(700, 48), 2, MUTED);
  drawTrackedLine(ctx, input.rank, INSET, countTop + countSize + 14, serifItalic(46), -1, PAPER);

  // Stamped chips (10 per row).
  const cols = 10;
  const gap = 10;
  const cell = 84;
  const gridW = cols * cell + (cols - 1) * gap;
  const gridX = INSET + Math.round((plotW - gridW) / 2);
  let y = countTop + countSize + 14 + 52 + 40;
  const rows = Math.max(1, Math.ceil(input.chips.length / cols));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const chip = input.chips[r * cols + c];
      if (!chip) break;
      const cx = gridX + c * (cell + gap);
      const cy = y + r * (cell + gap);
      ctx.fillStyle = PAPER;
      ctx.fillRect(cx, cy, cell, cell);
      ctx.font = monoFont(700, 30);
      ctx.fillStyle = INK;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(chip, cx + cell / 2, cy + cell / 2 + 1);
      ctx.textAlign = "left";
    }
  }
  y += rows * cell + (rows - 1) * gap + 28;

  // Minutes line.
  const bits = [`${input.minutes} MINUTES`, `${input.spanDays} DAYS`];
  if (input.answers > 0) bits.push(`${input.answers} ANSWER${input.answers === 1 ? "" : "S"}`);
  drawTrackedLine(ctx, bits.join(" · "), INSET, y, monoFont(400, 24), 2, MUTED);
  y += 34 + 24;

  // Own answer, quoted.
  if (input.answer.trim()) {
    const quote = `“${input.answer.trim()}”`;
    const qFont = serifItalic(40);
    const wrapped = wrapTracked(ctx, quote, plotW, qFont, -1, 3);
    wrapped.lines.forEach((line, i) => {
      drawTrackedLine(ctx, line, INSET, y + i * 40 * 1.14, qFont, -1, PAPER);
    });
  }

  // Footer (pinned).
  const rs = 22;
  const footerH = 1 + 14 + Math.round(rs * 1.4);
  const footerTop = H - INSET_BOTTOM - footerH;
  ctx.fillStyle = LINE;
  ctx.fillRect(INSET, footerTop, plotW, 1);
  const rowTop = footerTop + 1 + 14;
  drawTrackedLine(ctx, "START YOURS — THE40.CC/RECAP", INSET, rowTop, monoFont(400, rs), 2, MUTED);
  const bug = "THE 40";
  const bugW = trackedAdvance(ctx, bug, monoFont(700, rs), 3);
  drawTrackedLine(ctx, bug, INSET + plotW - bugW, rowTop, monoFont(700, rs), 3, PAPER);
}
