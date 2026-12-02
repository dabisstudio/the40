"use client";

// THE 40 — season recap experience. Reads the passport + wall answers from
// this browser, tells the season back as a story, and mints a share card.
// Empty state onboards instead of erroring: most first-time visitors
// arrive with nothing stamped yet.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { browserStore, loadPassport, type Passport } from "@/lib/passport";
import {
  SHARE_UNLOCK_STAMPS,
  buildRecap,
  shareUnlocked,
  type RecapCity,
  type RecapStamp,
  type WallAnswer,
} from "@/lib/recap";
import { loadG1Fonts } from "@/lib/social/canvas/g1canvas";
import { renderRecapCard } from "@/lib/social/canvas/recapcard";
import { SIGNATURE_QUESTION } from "@/lib/social/tokens";
import { SITE_URL } from "@/lib/site";

const WALL_KEY = "the40-wall";

function loadWall(): WallAnswer[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WALL_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is WallAnswer =>
        typeof e === "object" &&
        e !== null &&
        typeof (e as WallAnswer).text === "string" &&
        typeof (e as WallAnswer).id === "string",
    );
  } catch {
    return [];
  }
}

function fmtDate(at: number): string {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" });
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** One season scene: reveals on scroll, replays on demand. */
function RecapStep({ stamp, index }: { stamp: RecapStamp; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const [visible, setVisible] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const replay = () => {
    ref.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "center",
    });
    setPulse(true);
    window.setTimeout(() => setPulse(false), 950);
  };

  return (
    <li
      ref={ref}
      id={`recap-scene-${index + 1}`}
      className={`recap-step${visible ? " is-visible" : ""}${pulse ? " is-pulsing" : ""}`}
    >
      <span className="recap-n" aria-hidden="true">
        {stamp.n}
      </span>
      <div className="recap-scene">
        <p className="recap-when">
          Scene {index + 1} · {fmtDate(stamp.at)} · {stamp.minutes} min
        </p>
        <p className="recap-place">
          {stamp.storySlug ? (
            <Link href={`/stories/${stamp.storySlug}`}>{stamp.name}</Link>
          ) : (
            stamp.name
          )}
        </p>
        <button type="button" className="recap-replay" onClick={replay}>
          Replay scene
        </button>
      </div>
    </li>
  );
}

export function RecapExperience({
  cities,
  filmMinutes,
}: {
  cities: RecapCity[];
  filmMinutes: Record<string, number>;
}) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [wall, setWall] = useState<WallAnswer[]>([]);
  const [fontsReady, setFontsReady] = useState(false);
  const [status, setStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setPassport(loadPassport(browserStore()));
    setWall(loadWall());
  }, []);

  useEffect(() => {
    let live = true;
    loadG1Fonts()
      .then(() => {
        if (live) setFontsReady(true);
      })
      .catch(() => {
        if (live) setStatus("Card type failed to load — check your connection and reload.");
      });
    return () => {
      live = false;
    };
  }, []);

  const stats = useMemo(
    () => (passport ? buildRecap(passport, wall, cities, filmMinutes) : null),
    [passport, wall, cities, filmMinutes],
  );

  useEffect(() => {
    if (!fontsReady || !stats || stats.empty) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderRecapCard(ctx, {
      count: stats.count,
      rank: stats.rank,
      minutes: stats.minutes,
      spanDays: stats.spanDays,
      answers: stats.answers,
      answer: stats.latestAnswer,
      chips: stats.stamps.map((s) => s.n),
    });
  }, [fontsReady, stats]);

  const canvasBlob = (): Promise<Blob | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return Promise.resolve(null);
    try {
      return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    } catch {
      return Promise.resolve(null);
    }
  };

  const download = async () => {
    const blob = await canvasBlob();
    if (!blob) {
      setStatus("Export failed in this browser — try a screenshot instead.");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `the40-recap-${String(stats?.count ?? 0).padStart(2, "0")}-of-40.png`;
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Saved — flex the season.");
  };

  const share = async () => {
    const text =
      `My season in 40: ${stats?.count ?? 0}/40 stamped — ${stats?.rank ?? ""}.\n\n` +
      `Wrap yours: ${SITE_URL}/recap`;
    const blob = await canvasBlob();
    const file = blob ? new File([blob], "the40-recap.png", { type: "image/png" }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "THE 40 — Season recap", text });
        setStatus("Shared. The atlas grows.");
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Share sheet unavailable — caption copied, download the card above.");
    } catch {
      setStatus("Copy blocked by the browser — download the card and paste the link manually.");
    }
  };

  if (!passport || !stats) {
    return <p className="form-note">Opening your season…</p>;
  }

  if (stats.empty) {
    return (
      <div className="recap-empty">
        <h2>Your season hasn&apos;t started yet.</h2>
        <p>Three small rituals open it. They take about five minutes.</p>
        <ol>
          <li>
            <Link href="/stories">Read a story</Link> — forty minutes, one person, one place.
          </li>
          <li>
            <Link href="/passport">Stamp your passport</Link> — claim each city as you go.
          </li>
          <li>
            <Link href="/your-40">Answer the question</Link> — what is worth your 40?
          </li>
        </ol>
        <p className="gen-privacy">Then come back here. We&apos;ll tell it back to you.</p>
      </div>
    );
  }

  return (
    <div className="recap-story">
      <div className="passport-stats" aria-label="Season totals">
        <p className="passport-count">
          {String(stats.count).padStart(2, "0")}
          <span>/40</span>
        </p>
        <p className="passport-rank">{stats.rank}</p>
        <div
          className="passport-bar"
          role="progressbar"
          aria-label="Season completion"
          aria-valuenow={stats.count}
          aria-valuemin={0}
          aria-valuemax={40}
        >
          <span style={{ width: `${stats.pct}%` }} />
        </div>
      </div>

      <dl className="recap-figures">
        <div>
          <dt>Minutes of film</dt>
          <dd>{stats.minutes}</dd>
        </div>
        <div>
          <dt>Days across</dt>
          <dd>{stats.spanDays}</dd>
        </div>
        <div>
          <dt>Answers given</dt>
          <dd>{stats.answers}</dd>
        </div>
      </dl>

      {stats.stamps.length > 0 && (
        <>
          <a className="skip-link" href="#recap-share">
            Skip the season story
          </a>
          <ol className="recap-steps" aria-label="Season story, scene by scene">
            {stats.stamps.map((s, i) => (
              <RecapStep key={`${s.n}-${s.at}`} stamp={s} index={i} />
            ))}
          </ol>
        </>
      )}

      {stats.latestAnswer && (
        <figure className="recap-answer">
          <blockquote>“{stats.latestAnswer}”</blockquote>
          <figcaption>— {stats.latestName || "you"}, answering “{SIGNATURE_QUESTION}”</figcaption>
        </figure>
      )}

      <div className="passport-share" id="recap-share">
        <h2>Take the season with you</h2>
        {shareUnlocked(stats) ? (
          <>
            <p>One card, your numbers. New stamps redraw it next visit.</p>
            <canvas
              ref={canvasRef}
              width={1080}
              height={1350}
              className="passport-canvas"
              role="img"
              aria-label="Preview of your season recap card"
            />
            <div className="gen-actions">
              <button type="button" className="cta primary" onClick={() => void download()} disabled={!fontsReady}>
                Download card
              </button>
              <button type="button" className="cta" onClick={() => void share()} disabled={!fontsReady}>
                Share
              </button>
            </div>
          </>
        ) : (
          <div className="share-gate">
            <p>
              Your card unlocks at {SHARE_UNLOCK_STAMPS} stamps — {stats.count}/
              {SHARE_UNLOCK_STAMPS} so far. The season is just getting good.
            </p>
            <Link className="cta primary" href="/cities">
              Keep exploring
            </Link>
          </div>
        )}
        {status && (
          <p className="form-note" role="status">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
