// THE 40 — client-side G-1 portrait renderer (Canvas 2D).
// Mirrors Satori's G1Column through the shared g1layout spec: same sizes,
// tracking, leading, clamps, scrims. All tracking is manual per-character
// advances (no ctx.letterSpacing dependency) so output is deterministic
// across browsers. Client-safe: no Node imports.

import { g1PortraitSpec } from "./g1layout";
import { drawTrackedLine, monoFont, serifBold, serifItalic, trackedAdvance, wrapTracked } from "./text";

export interface FanCardInput {
  /** Kicker line, e.g. "THE 40 — 41ST STORY". */
  kicker: string;
  /** Question line, e.g. "WHAT IS WORTH YOUR 40?". */
  question: string;
  /** Answer WITHOUT quotes (renderer adds “”). */
  answer: string;
  /** Receipt line, e.g. "AMARA · DAKAR". */
  receipt: string;
  /** Fallback monogram when no photo (e.g. guest number or "40"). */
  fallbackMark: string;
}

export interface FanPhoto {
  img: CanvasImageSource;
  w: number;
  h: number;
}

export const G1_FONTS = [
  { family: "Fraunces", file: "/fonts/fraunces-500-italic.ttf", weight: "500", style: "italic" },
  { family: "Fraunces", file: "/fonts/fraunces-600.ttf", weight: "600", style: "normal" },
  { family: "Space Mono", file: "/fonts/space-mono-400.ttf", weight: "400", style: "normal" },
  { family: "Space Mono", file: "/fonts/space-mono-700.ttf", weight: "700", style: "normal" },
];

/** Load the card faces (call once before first render). */
export async function loadG1Fonts(): Promise<void> {
  await Promise.all(
    G1_FONTS.map(async (f) => {
      const face = new FontFace(f.family, `url(${f.file})`, { weight: f.weight, style: f.style });
      const loaded = await face.load();
      document.fonts.add(loaded);
    }),
  );
}

// ---- card renderer ----

const INK = "#101111";
const INK_PANEL = "#171919";
const PAPER = "#f2f0e9";
const SIGNAL = "#e4572e";
const MUTED_INK = "#a5a397";
const FAINT_INK = "#6f6e66";
const LINE_INK = "rgba(242,240,233,0.22)";

/**
 * Paint the G-1 portrait card. Fonts must be loaded (loadG1Fonts) and the
 * canvas sized to the spec (1080×1350 default) before calling.
 */
export function renderG1Portrait(
  ctx: CanvasRenderingContext2D,
  input: FanCardInput,
  photo: FanPhoto | null,
  w = 1080,
  h = 1350,
): void {
  const S = g1PortraitSpec(w, h);

  // Ground + photo (cover) + fallback panel.
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, S.w, S.h);
  if (photo && photo.w > 0 && photo.h > 0) {
    const scale = Math.max(S.w / photo.w, S.imgH / photo.h);
    const dw = photo.w * scale;
    const dh = photo.h * scale;
    const dx = (S.w - dw) / 2;
    const dy = (S.imgH - dh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S.w, S.imgH);
    ctx.clip();
    ctx.drawImage(photo.img, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.fillStyle = INK_PANEL;
    ctx.fillRect(0, 0, S.w, S.imgH);
    const mark = input.fallbackMark || "40";
    const markFont = serifBold(S.w * 0.3);
    ctx.font = markFont;
    ctx.fillStyle = FAINT_INK;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(mark, S.w / 2, S.imgH / 2);
    ctx.textAlign = "left";
  }
  const scrim = ctx.createLinearGradient(0, S.imgH - S.shadeH, 0, S.imgH);
  scrim.addColorStop(0, "rgba(16,17,17,0)");
  scrim.addColorStop(1, "rgba(16,17,17,1)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, S.imgH - S.shadeH, S.w, S.shadeH);

  // Answer wrap (measured first: space-between gaps depend on it).
  const answerText = `“${input.answer.trim()}”`;
  const answerFont = serifItalic(S.as);
  const wrapped = wrapTracked(ctx, answerText, S.contentW, answerFont, S.answerTracking, S.answerMaxLines);

  // Vertical rhythm (mirrors space-between with three blocks).
  const kickerH = S.ks;
  const questionH = S.ks * S.questionLeading;
  const answerH = wrapped.lines.length * S.as * S.answerLeading;
  const middleH = questionH + S.questionMarginBottom + answerH;
  const receiptH = S.rs * S.receiptLeading;
  const footerH = 1 + S.footerMarginTop + receiptH;
  const gap = Math.max(0, (S.contentH - kickerH - middleH - footerH) / 2);
  const kickerTop = S.contentY;
  const middleTop = kickerTop + kickerH + gap;
  const footerTop = S.contentY + S.contentH - footerH;

  // Kicker: REC dot + tracked label (row, vertically centered).
  const dotR = S.recSize / 2;
  const dotCX = S.contentX + dotR;
  const dotCY = kickerTop + S.ks / 2;
  ctx.fillStyle = SIGNAL;
  ctx.beginPath();
  ctx.arc(dotCX, dotCY, dotR, 0, Math.PI * 2);
  ctx.fill();
  drawTrackedLine(
    ctx,
    input.kicker,
    S.contentX + S.recSize + S.kickerGap,
    kickerTop,
    monoFont(700, S.ks),
    S.kickerTracking,
    MUTED_INK,
  );

  // Question + answer.
  drawTrackedLine(
    ctx,
    input.question,
    S.contentX,
    middleTop,
    monoFont(700, S.ks),
    S.questionTracking,
    MUTED_INK,
  );
  const answerTop = middleTop + questionH + S.questionMarginBottom;
  wrapped.lines.forEach((line, i) => {
    drawTrackedLine(ctx, line, S.contentX, answerTop + i * S.as * S.answerLeading, answerFont, S.answerTracking, PAPER);
  });

  // Footer: hairline + receipt row.
  ctx.fillStyle = LINE_INK;
  ctx.fillRect(S.contentX, footerTop, S.contentW, 1);
  const rowTop = footerTop + 1 + S.footerMarginTop;
  drawTrackedLine(ctx, input.receipt, S.contentX, rowTop, monoFont(400, S.rs), S.receiptTracking, MUTED_INK);
  const bug = "THE 40";
  const bugW = trackedAdvance(ctx, bug, monoFont(700, S.rs), S.bugTracking);
  drawTrackedLine(
    ctx,
    bug,
    S.contentX + S.contentW - bugW,
    rowTop + (receiptH - S.rs) / 2,
    monoFont(700, S.rs),
    S.bugTracking,
    PAPER,
  );
}
