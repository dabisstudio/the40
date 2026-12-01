// THE 40 — passport share card (Canvas 2D, 1080×1350).
// Progress card for collectors: NN/40, rank, 40-cell stamp grid.
// Reuses the shared tracked-text engine + G-1 font set.

import { drawTrackedLine, monoFont, serifItalic, trackedAdvance } from "./text";
import { ATLAS_SIZE } from "../../passport";

export type CellState = "stamped" | "open" | "sealed";

export interface StampCell {
  n: string;
  state: CellState;
}

export interface PassportCardInput {
  count: number;
  rank: string;
  cells: StampCell[];
}

const W = 1080;
const H = 1350;
const INSET = 72;
const INSET_BOTTOM = 72;
const INK = "#101111";
const INK_PANEL = "#171919";
const PAPER = "#f2f0e9";
const MUTED = "#a5a397";
const FAINT = "#6f6e66";
const LINE = "rgba(242,240,233,0.22)";
const SIGNAL = "#e4572e";

/** Build the 40 cells from known + stamped city numbers ("01".."40"). */
export function cellsFor(knownNumbers: string[], stampedNumbers: string[]): StampCell[] {
  const known = new Set(knownNumbers);
  const stamped = new Set(stampedNumbers);
  const cells: StampCell[] = [];
  for (let n = 1; n <= ATLAS_SIZE; n++) {
    const num = String(n).padStart(2, "0");
    cells.push({
      n: num,
      state: stamped.has(num) ? "stamped" : known.has(num) ? "open" : "sealed",
    });
  }
  return cells;
}

export function renderPassportCard(ctx: CanvasRenderingContext2D, input: PassportCardInput): void {
  const plotW = W - INSET * 2;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);

  // Header: REC + kicker.
  const ks = 26;
  const recR = 7;
  ctx.fillStyle = SIGNAL;
  ctx.beginPath();
  ctx.arc(INSET + recR, INSET + ks / 2, recR, 0, Math.PI * 2);
  ctx.fill();
  drawTrackedLine(ctx, "THE 40 — PASSPORT", INSET + recR * 2 + 12, INSET, monoFont(700, ks), 4, MUTED);

  // Count + rank.
  const countTop = INSET + ks + 36;
  const countSize = 168;
  drawTrackedLine(ctx, String(input.count).padStart(2, "0"), INSET, countTop, monoFont(700, countSize), -3, PAPER);
  const ofSize = 54;
  const countW = trackedAdvance(ctx, String(input.count).padStart(2, "0"), monoFont(700, countSize), -3);
  drawTrackedLine(
    ctx,
    `/40`,
    INSET + countW + 12,
    countTop + countSize - ofSize - 8,
    monoFont(700, ofSize),
    2,
    MUTED,
  );
  const rankTop = countTop + countSize + 16;
  drawTrackedLine(ctx, input.rank, INSET, rankTop, serifItalic(46), -1, PAPER);

  // Stamp grid (8×5), pinned above the footer.
  const cols = 8;
  const rows = 5;
  const gap = 10;
  const cell = 108;
  const gridW = cols * cell + (cols - 1) * gap;
  const gridH = rows * cell + (rows - 1) * gap;
  const rs = 22;
  const footerH = 1 + 14 + Math.round(rs * 1.4);
  const gridBottom = H - INSET_BOTTOM - footerH - 40;
  const gridTop = gridBottom - gridH;
  const gridX = INSET + Math.round((plotW - gridW) / 2);
  input.cells.slice(0, 40).forEach((cellData, i) => {
    const cx = gridX + (i % cols) * (cell + gap);
    const cy = gridTop + Math.floor(i / cols) * (cell + gap);
    if (cellData.state === "stamped") {
      ctx.fillStyle = PAPER;
      ctx.fillRect(cx, cy, cell, cell);
      ctx.font = monoFont(700, 34);
      ctx.fillStyle = INK;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(cellData.n, cx + cell / 2, cy + cell / 2 + 1);
      ctx.textAlign = "left";
    } else if (cellData.state === "open") {
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx + 0.5, cy + 0.5, cell - 1, cell - 1);
      ctx.font = monoFont(700, 34);
      ctx.fillStyle = MUTED;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(cellData.n, cx + cell / 2, cy + cell / 2 + 1);
      ctx.textAlign = "left";
    } else {
      ctx.fillStyle = INK_PANEL;
      ctx.fillRect(cx, cy, cell, cell);
      ctx.font = monoFont(400, 26);
      ctx.fillStyle = FAINT;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillText(cellData.n, cx + cell / 2, cy + cell / 2 + 1);
      ctx.textAlign = "left";
    }
  });

  // Footer.
  const footerTop = H - INSET_BOTTOM - footerH;
  ctx.fillStyle = LINE;
  ctx.fillRect(INSET, footerTop, plotW, 1);
  const rowTop = footerTop + 1 + 14;
  drawTrackedLine(ctx, "STAMP YOURS — THE40.CC/PASSPORT", INSET, rowTop, monoFont(400, rs), 2, MUTED);
  const bug = "THE 40";
  const bugW = trackedAdvance(ctx, bug, monoFont(700, rs), 3);
  drawTrackedLine(ctx, bug, INSET + plotW - bugW, rowTop, monoFont(700, rs), 3, PAPER);
}
