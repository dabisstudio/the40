"use client";

// THE 40 — season recap experience. Reads the passport + wall answers from
// this browser, tells the season back as a story, and mints a share card.
// Empty state onboards instead of erroring: most first-time visitors
// arrive with nothing stamped yet.

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { browserStore, loadPassport, type Passport } from "@/lib/passport";
import { buildRecap, type RecapCity, type WallAnswer } from "@/lib/recap";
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
        <ol className="recap-timeline">
          {stats.stamps.map((s) => (
            <li key={`${s.n}-${s.at}`}>
              <span className="recap-n">{s.n}</span>
              <span className="recap-place">
                {s.storySlug ? <Link href={`/stories/${s.storySlug}`}>{s.name}</Link> : s.name}
              </span>
              <span className="recap-when">
                {fmtDate(s.at)} · {s.minutes} min
              </span>
            </li>
          ))}
        </ol>
      )}

      {stats.latestAnswer && (
        <figure className="recap-answer">
          <blockquote>“{stats.latestAnswer}”</blockquote>
          <figcaption>— {stats.latestName || "you"}, answering “{SIGNATURE_QUESTION}”</figcaption>
        </figure>
      )}

      <div className="passport-share">
        <h2>Take the season with you</h2>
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
        {status && (
          <p className="form-note" role="status">
            {status}
          </p>
        )}
      </div>
    </div>
  );
}
