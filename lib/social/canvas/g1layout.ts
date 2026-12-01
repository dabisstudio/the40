// THE 40 — G-1 portrait geometry, shared by the Satori template
// (G1Column) and the client-side canvas renderer. Single source of truth:
// change numbers here and both renderers move together.

export interface G1PortraitSpec {
  w: number;
  h: number;
  inset: number;
  insetBottom: number;
  topGap: number;
  imgH: number;
  shadeH: number;
  contentX: number;
  contentY: number;
  contentW: number;
  contentH: number;
  /** Kicker / question mono size. */
  ks: number;
  /** Answer serif size. */
  as: number;
  /** Receipt / bug mono size. */
  rs: number;
  recSize: number;
  kickerGap: number;
  kickerTracking: number;
  questionTracking: number;
  questionLeading: number;
  questionMarginBottom: number;
  answerLeading: number;
  answerTracking: number;
  answerMaxLines: number;
  receiptTracking: number;
  receiptLeading: number;
  footerMarginTop: number;
  bugTracking: number;
}

export function g1PortraitSpec(w = 1080, h = 1350): G1PortraitSpec {
  const inset = w >= 1200 ? 80 : 72;
  const insetBottom = h > 1600 ? 120 : 72;
  const topGap = 16;
  const imgH = Math.round(h * 0.48);
  const ks = w * 0.028;
  const as = w * 0.068;
  const rs = w * 0.022;
  return {
    w,
    h,
    inset,
    insetBottom,
    topGap,
    imgH,
    shadeH: Math.round(imgH * 0.4),
    contentX: inset,
    contentY: imgH + topGap,
    contentW: w - inset * 2,
    contentH: h - imgH - topGap - insetBottom,
    ks,
    as,
    rs,
    recSize: Math.max(8, Math.round(ks * 0.55)),
    kickerGap: Math.round(ks * 0.6),
    kickerTracking: Math.round(ks * 0.14),
    questionTracking: Math.round(ks * 0.12),
    questionLeading: 1.3,
    questionMarginBottom: 12,
    answerLeading: 1.12,
    answerTracking: Math.round(as * -0.015),
    answerMaxLines: 4,
    receiptTracking: Math.round(rs * 0.1),
    receiptLeading: 1.4,
    footerMarginTop: 14,
    bugTracking: Math.round(rs * 0.12),
  };
}
