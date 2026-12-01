#!/usr/bin/env node
/**
 * THE 40 — canvas proof harness.
 *
 * Executes the client-side G-1 renderer in Node against a recording mock
 * 2D context (no browser here): asserts geometry matches the shared
 * g1layout spec, clamps/ellipsis behave, cover math covers, and every
 * coordinate stays finite and in-frame.
 *
 * Usage: npm run social:proof
 */
import { g1PortraitSpec } from "../lib/social/canvas/g1layout";
import { renderG1Portrait, type FanCardInput } from "../lib/social/canvas/g1canvas";
import { wrapTracked } from "../lib/social/canvas/text";
import {
  claimable,
  hasStamp,
  loadPassport,
  rankFor,
  savePassport,
  stampCity,
  stampCount,
  type StorageLike,
} from "../lib/passport";
import { buildRecap } from "../lib/recap";
import { renderRecapCard } from "../lib/social/canvas/recapcard";
import { buildSearchIndex, fuzzyScore, rankEntries, searchGrouped } from "../lib/search";
import { formatPremiereDate, pad2, parsePremiereAt, remaining } from "../lib/premiere";
import { chunk, dueCities, emailBatches, premiereEmail } from "../lib/premiere-flip";
import { cities as sampleCities, people as samplePeople, stories as sampleStories } from "../lib/data/sample-content";
import {
  hasVisited,
  loadVisits,
  nextCity,
  recordCityVisit,
  recordStoryProgress,
  recordStoryVisit,
  resumeCandidate,
  saveVisits,
  storageWorks,
  type StorageLike as VisitStorage,
} from "../lib/visits";

interface Call {
  op: string;
  args: unknown[];
}

function approx(a: number, b: number, eps = 0.01): boolean {
  return Math.abs(a - b) <= eps;
}

class MockCtx {
  calls: Call[] = [];
  font = "";
  fillStyle = "";
  textBaseline = "";
  textAlign = "";
  private sizeOf(): number {
    const m = /(\d+(?:\.\d+)?)px/.exec(this.font);
    return m ? parseFloat(m[1]) : 16;
  }
  /** Deterministic stub metrics (narrow/regular/wide classes). */
  measureText(ch: string): { width: number } {
    const em = this.sizeOf();
    if ("iIl1t.,'!|:; ".includes(ch)) return { width: 0.32 * em };
    if ("mMwW".includes(ch)) return { width: 0.78 * em };
    return { width: 0.55 * em };
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    this.calls.push({ op: "fillRect", args: [x, y, w, h] });
  }
  fillText(text: string, x: number, y: number): void {
    this.calls.push({ op: "fillText", args: [text, x, y, this.font, this.fillStyle] });
  }
  beginPath(): void {
    this.calls.push({ op: "beginPath", args: [] });
  }
  arc(x: number, y: number, r: number): void {
    this.calls.push({ op: "arc", args: [x, y, r] });
  }
  fill(): void {
    this.calls.push({ op: "fill", args: [this.fillStyle] });
  }
  save(): void {}
  restore(): void {}
  rect(x: number, y: number, w: number, h: number): void {
    this.calls.push({ op: "clipRect", args: [x, y, w, h] });
  }
  clip(): void {}
  drawImage(_img: unknown, dx: number, dy: number, dw: number, dh: number): void {
    this.calls.push({ op: "drawImage", args: [dx, dy, dw, dh] });
  }
  createLinearGradient(): { addColorStop: () => void } {
    this.calls.push({ op: "gradient", args: [] });
    return { addColorStop: () => {} };
  }
  asCtx(): CanvasRenderingContext2D {
    return this as unknown as CanvasRenderingContext2D;
  }
}

let failures = 0;
function check(name: string, cond: boolean, detail = ""): void {
  if (cond) {
    console.log(`  PASS ${name}`);
  } else {
    failures++;
    console.error(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const YASMINE: FanCardInput = {
  kicker: "GUEST 01/40 — MARRAKECH",
  question: "WHAT IS WORTH YOUR 40?",
  answer: "Colour is just patience you can see.",
  receipt: "MIN 22:30 · YASMINE F. · STORY 002",
  fallbackMark: "01",
};

const LONG: FanCardInput = {
  kicker: "THE 40 — 41ST STORY",
  question: "WHAT IS WORTH YOUR 40?",
  answer:
    "Forty honest minutes with my grandmother on the terrace, mint tea going cold, while she finally tells the street stories.",
  receipt: "AMARA · DAKAR",
  fallbackMark: "40",
};

function main(): void {
  // 1. Spec constants pinned (guards drift vs the Satori template).
  const S = g1PortraitSpec();
  check("spec frame", S.w === 1080 && S.h === 1350);
  check("spec insets", S.inset === 72 && S.insetBottom === 72 && S.topGap === 16);
  check("spec image band", S.imgH === 648 && S.shadeH === 259);
  check("spec content box", S.contentX === 72 && S.contentY === 664 && S.contentW === 936 && S.contentH === 614);
  check("spec type scale", approx(S.ks, 30.24) && approx(S.as, 73.44) && approx(S.rs, 23.76));
  check(
    "spec micro-geometry",
    S.recSize === 17 && S.kickerGap === 18 && S.kickerTracking === 4 && S.answerTracking === -1,
  );

  // 2. Photo path renders; cover math covers the band.
  const photo = new MockCtx();
  renderG1Portrait(photo.asCtx(), YASMINE, { img: {} as CanvasImageSource, w: 800, h: 1000 });
  const bg = photo.calls.find((c) => c.op === "fillRect");
  check("ground covers frame", !!bg && bg.args[0] === 0 && bg.args[1] === 0 && bg.args[2] === 1080 && bg.args[3] === 1350);
  const drawn = photo.calls.find((c) => c.op === "drawImage");
  const [dx, dy, dw, dh] = (drawn?.args ?? [0, 0, 0, 0]) as number[];
  check("photo covers band", dw >= 1080 && dh >= 648 && dx <= 0 && dy <= 0, `dx=${dx} dy=${dy} dw=${dw} dh=${dh}`);
  const arc = photo.calls.find((c) => c.op === "arc");
  check("REC dot placed", !!arc && approx(arc.args[0] as number, 72 + 17 / 2) && (arc.args[2] as number) === 8.5);

  // 3. Answer wrap/clamp/ellipsis.
  const wrapCtx = new MockCtx().asCtx();
  const short = wrapTracked(wrapCtx, `“${YASMINE.answer}”`, 936, `italic 500 73.44px Fraunces`, -1, 4);
  check("short answer unclamped", short.truncated === false && short.lines.length >= 1 && short.lines.length <= 4);
  const long = wrapTracked(wrapCtx, `“${LONG.answer}”`, 936, `italic 500 73.44px Fraunces`, -1, 4);
  check("long answer clamps to 4 + ellipsis", long.truncated && long.lines.length === 4 && long.lines[3].endsWith("…"));
  const token = wrapTracked(wrapCtx, `“see ${"x".repeat(60)} now”`, 936, `italic 500 73.44px Fraunces`, -1, 4);
  check("overlong token hard-breaks", token.lines.every((l) => l.length > 0));

  // 4. Fallback path (no photo): panel + mark, receipt + right-aligned bug.
  const fallback = new MockCtx();
  renderG1Portrait(fallback.asCtx(), LONG, null);
  const panels = fallback.calls.filter((c) => c.op === "fillRect");
  check("fallback panel painted", panels.some((c) => c.args[2] === 1080 && c.args[3] === 648));
  const texts = fallback.calls.filter((c) => c.op === "fillText").map((c) => c.args[0] as string);
  const all = texts.join("");
  check("kicker + question + answer + receipt + bug drawn", all.includes("41ST STORY") && all.includes("WORTH YOUR 40") && all.includes("grandmother") && all.includes("AMARA · DAKAR") && all.includes("THE 40"));
  const finite = fallback.calls.every((c) =>
    c.args.every((a) => typeof a !== "number" || (Number.isFinite(a) && Math.abs(a) < 10000)),
  );
  check("all coordinates finite + sane", finite);

  // 5. Footer geometry: hairline spans content, bug right edge aligns.
  const hairlines = fallback.calls.filter(
    (c) => c.op === "fillRect" && c.args[2] === 936 && c.args[3] === 1,
  );
  check("hairline spans content width", hairlines.length === 1);

  // 6. Passport storage: round-trip, corrupt recovery, throw path, rules.
  const mem = new Map<string, string>();
  const store: StorageLike = {
    getItem: (k) => (mem.has(k) ? mem.get(k)! : null),
    setItem: (k, v) => void mem.set(k, v),
  };
  const throwing: StorageLike = {
    getItem: () => null,
    setItem: () => {
      throw new Error("denied");
    },
  };
  let p = loadPassport(store);
  check("fresh passport empty", stampCount(p) === 0 && rankFor(0) === "Unstamped");
  p = stampCity(p, "dakar", "from-dakar-to-the-world");
  check("claim + persist round-trip", savePassport(p, store) === true && hasStamp(loadPassport(store), "dakar"));
  const idem = stampCity(p, "dakar", "other");
  check("first claim wins", stampCount(idem) === 1 && idem.stamps["dakar"].storySlug === "from-dakar-to-the-world");
  check("save reports storage failure", savePassport(p, throwing) === false && savePassport(p, null) === false);
  mem.set("the40-passport", "{corrupt");
  check("corrupt JSON recovers fresh", stampCount(loadPassport(store)) === 0);
  check(
    "ranks + claim rule",
    rankFor(1) === "First Steps" && rankFor(10) === "Wayfarer" && rankFor(40) === "One of the 40" &&
      claimable("now-showing") === true && claimable("coming-soon") === false,
  );

  // 7. Recap stats: empty, populated, span, latest answer.
  const cities = [
    { slug: "dakar", name: "Dakar", number: "03" },
    { slug: "marrakech", name: "Marrakech", number: "01" },
  ];
  const emptyStats = buildRecap({ v: 1, createdAt: 0, stamps: {} }, [], cities, {});
  check("empty recap flagged", emptyStats.empty && emptyStats.count === 0 && emptyStats.minutes === 0);
  const day = 86_400_000;
  const t0 = Date.parse("2026-11-01T00:00:00Z");
  const full = buildRecap(
    {
      v: 1,
      createdAt: t0,
      stamps: {
        dakar: { citySlug: "dakar", storySlug: "s1", at: t0 },
        marrakech: { citySlug: "marrakech", storySlug: "s2", at: t0 + 9 * day },
        nowhere: { citySlug: "nowhere", storySlug: "sx", at: t0 },
      },
    },
    [
      { id: "a", name: "Amara", text: "First.", at: t0 },
      { id: "b", name: "Amara", text: "Latest words here.", at: t0 + day },
    ],
    cities,
    { s1: 40, s2: 52 },
  );
  check(
    "recap counts + minutes + span",
    full.count === 2 && full.minutes === 92 && full.spanDays === 9 && full.answers === 2,
    `count=${full.count} min=${full.minutes} span=${full.spanDays}`,
  );
  check("unknown cities ignored, latest answer wins", full.stamps.length === 2 && full.latestAnswer === "Latest words here.");
  check("recap rank + pct", full.rank === "First Steps" && full.pct === 5);

  // 8. Recap card canvas smoke: draws header/count/chips/footer in-frame.
  const recap = new MockCtx();
  renderRecapCard(recap.asCtx(), {
    count: 2,
    rank: "First Steps",
    minutes: 92,
    spanDays: 9,
    answers: 2,
    answer: "Latest words here.",
    chips: ["03", "01"],
  });
  const rTexts = recap.calls.filter((c) => c.op === "fillText").map((c) => c.args[0] as string).join("");
  check(
    "recap card draws count/rank/minutes/cta",
    rTexts.includes("02") && rTexts.includes("First Steps") && rTexts.includes("92 MINUTES") && rTexts.includes("THE40.CC/RECAP"),
  );
  const rFinite = recap.calls.every((c) =>
    c.args.every((a) => typeof a !== "number" || (Number.isFinite(a) && Math.abs(a) < 10000)),
  );
  check("recap coordinates finite + sane", rFinite);

  // 9. Visits: round-trip, progress max, resume window, next city.
  const vmem = new Map<string, string>();
  const vstore: VisitStorage = {
    getItem: (k) => (vmem.has(k) ? vmem.get(k)! : null),
    setItem: (k, v) => void vmem.set(k, v),
    removeItem: (k) => void vmem.delete(k),
  };
  let log = loadVisits(vstore);
  check("fresh visits empty", hasVisited(log) === false);
  log = recordStoryVisit(recordCityVisit(log, "dakar"), "s1");
  check("visits persist", saveVisits(log, vstore) && hasVisited(loadVisits(vstore)));
  log = recordStoryProgress(log, "s1", 0.4);
  log = recordStoryProgress(log, "s1", 0.2);
  log = recordStoryProgress(log, "s1", 1.4);
  check("progress keeps max + clamps", loadVisits(vstore).stories["s1"]?.progress !== 1 && log.stories["s1"].progress === 1);
  saveVisits(log, vstore);
  const resumed = resumeCandidate(loadVisits(vstore));
  check("finished story not resumable", resumed === null);
  const mid = recordStoryProgress(loadVisits(vstore), "s1", 0.0);
  const mid2 = { ...mid, stories: { ...mid.stories, s1: { at: 5, progress: 0.5 } } };
  const pick = resumeCandidate(mid2);
  check("mid-story resumable", pick?.slug === "s1" && pick.progress === 0.5);
  check("storage self-test honest", storageWorks(vstore) === true && storageWorks(null) === false);
  const throwingStore: VisitStorage = {
    getItem: () => null,
    setItem: () => {
      throw new Error("denied");
    },
    removeItem: () => {},
  };
  check("visit save reports failure", saveVisits(log, throwingStore) === false);
  const ncities = [
    { slug: "a", name: "A", number: "01", status: "now-showing", tagline: "", image: "" },
    { slug: "b", name: "B", number: "02", status: "in-production", tagline: "", image: "" },
  ];
  check("next unstamped showing city", nextCity(ncities, new Set())?.slug === "a");
  check("next skips stamped", nextCity(ncities, new Set(["a"]))?.slug === "b");
  check("all stamped → complete", nextCity(ncities, new Set(["a", "b"])) === null);

  // 10. Search core: fuzzy scoring, ranking, grouping, index shape.
  check("prefix beats subsequence", fuzzyScore("mar", "Marrakech") > fuzzyScore("mar", "From Dakar to the World"));
  check("non-match + empty score zero", fuzzyScore("zzz", "Dakar") === 0 && fuzzyScore("  ", "Dakar") === 0);
  check(
    "case + diacritic insensitive",
    fuzzyScore("DAKAR", "dakar") > 0 && fuzzyScore("cafe", "café society") > 0,
  );
  const sidx = buildSearchIndex(sampleStories, samplePeople, sampleCities);
  const kinds = (k: string) => sidx.entries.filter((e) => e.kind === k).length;
  check("index covers stories/lessons/people/cities", kinds("story") === 2 && kinds("lesson") === 5 && kinds("person") === 4 && kinds("city") === 4);
  const ranked = rankEntries(sidx, "dakar");
  check("best match first", ranked.length > 0 && ranked[0].entry.id === "city:dakar", ranked[0]?.entry.id ?? "none");
  const grouped = searchGrouped(sidx, "a");
  check(
    "groups ordered + capped",
    JSON.stringify(grouped.map((g) => g.kind)) === JSON.stringify(["story", "person", "city", "lesson"]) &&
      grouped.every((g) => g.items.length <= (g.kind === "story" ? 3 : 2)),
    grouped.map((g) => `${g.kind}:${g.items.length}`).join(","),
  );

  // 11. Premiere countdown math (fixed timestamps, deterministic).
  const T = Date.parse("2026-12-19T12:00:00Z");
  check("premiere parse valid/invalid", parsePremiereAt("2026-12-19T12:00:00Z") === T && parsePremiereAt("") === null && parsePremiereAt("soon") === null);
  const r = remaining(T, T - ((9 * 86_400 + 3 * 3600 + 4 * 60 + 5) * 1000));
  check(
    "remaining splits d/h/m/s",
    r.passed === false && r.days === 9 && r.hours === 3 && r.minutes === 4 && r.seconds === 5,
    `${r.days}d ${r.hours}h ${r.minutes}m ${r.seconds}s`,
  );
  const past = remaining(T, T + 1000);
  check("passed flag + zeros at T-0", past.passed === true && past.days === 0 && past.seconds === 0);
  check("pad2 + premiere date label", pad2(3) === "03" && pad2(12) === "12" && formatPremiereDate("2026-12-19") === "SAT 19 DEC 2026" && formatPremiereDate("xx") === "");

  // 12. Autonomous flip logic: due filter, email payload, batching.
  const nowMs = Date.parse("2026-12-19T12:00:01Z");
  const due = dueCities(
    [
      { _id: "a", slug: "london", name: "London", status: "coming-soon", premiereAt: "2026-12-19T12:00:00Z", storySlug: "ep" },
      { _id: "b", slug: "dakar", name: "Dakar", status: "now-showing", premiereAt: "2026-01-15T12:00:00Z" },
      { _id: "c", slug: "rabat", name: "Rabat", status: "in-production", premiereAt: "2027-01-01T12:00:00Z" },
      { _id: "d", slug: "paris", name: "Paris", status: "coming-soon" },
    ],
    nowMs,
  );
  check("only due + unflipped cities flip", due.length === 1 && due[0].slug === "london");
  const mail = premiereEmail({ cityName: "London", citySlug: "london", storySlug: "ep", siteUrl: "https://the40.cc/" });
  check(
    "email links story, trims slash",
    mail.subject === "London premieres now — THE 40" && mail.text.includes("https://the40.cc/stories/ep"),
  );
  const cityMail = premiereEmail({ cityName: "London", citySlug: "london", siteUrl: "https://the40.cc" });
  check("email falls back to city link", cityMail.text.includes("https://the40.cc/cities/london"));
  const batches = emailBatches(["a@x.io", "B@X.IO  ", "a@x.io", ...Array.from({ length: 150 }, (_, i) => `u${i}@x.io`)], "T <t@x.io>", "s", "b");
  check(
    "batches dedupe + chunk at 100",
    batches.length === 2 && batches[0].to.length === 100 && batches[1].to.length === 52 &&
      new Set(batches.flatMap((x) => x.to)).size === 152,
    batches.map((b) => b.to.length).join("+"),
  );
  check("chunk guards empty size", chunk([1, 2], 0).length === 1);

  if (failures > 0) {
    console.error(`\n${failures} proof check(s) failed.`);
    process.exit(1);
  }
  console.log("\nAll proof checks passed.");
}

main();
