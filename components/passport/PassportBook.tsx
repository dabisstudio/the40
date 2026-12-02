"use client";

// THE 40 — passport stamp book. Owns the passport state for the page:
// progress, rank, 40 slots (known + sealed), claim actions, and the
// shareable progress card (Canvas 2D, same fonts as the G-1 cards).

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ATLAS_SIZE,
  browserStore,
  claimable,
  hasStamp,
  loadPassport,
  notifyPassportChanged,
  rankFor,
  savePassport,
  stampCity,
  stampCount,
  type Passport,
  type StorageLike,
} from "@/lib/passport";
import { loadG1Fonts } from "@/lib/social/canvas/g1canvas";
import { cellsFor, renderPassportCard } from "@/lib/social/canvas/passportcard";
import { SITE_URL } from "@/lib/site";

export interface CityLite {
  slug: string;
  name: string;
  country: string;
  number: string;
  status: string;
}

export interface StoryLite {
  slug: string;
  title: string;
  citySlug: string;
}

const STATUS_LABEL: Record<string, string> = {
  "now-showing": "Now showing",
  "in-production": "In production",
  "coming-soon": "Coming soon",
};

interface Slot {
  n: string;
  city: CityLite | null;
  story: StoryLite | null;
}

export function PassportBook({ cities, stories }: { cities: CityLite[]; stories: StoryLite[] }) {
  const [passport, setPassport] = useState<Passport | null>(null);
  const [failed, setFailed] = useState(false);
  const [status, setStatus] = useState("");
  const [backupStatus, setBackupStatus] = useState("");
  const [fontsReady, setFontsReady] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setPassport(loadPassport(browserStore()));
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

  const slots: Slot[] = useMemo(() => {
    const byNumber = new Map(cities.map((c) => [c.number, c]));
    const byCity = new Map(stories.map((s) => [s.citySlug, s]));
    const out: Slot[] = [];
    for (let n = 1; n <= ATLAS_SIZE; n++) {
      const num = String(n).padStart(2, "0");
      const city = byNumber.get(num) ?? null;
      out.push({ n: num, city, story: city ? (byCity.get(city.slug) ?? null) : null });
    }
    return out;
  }, [cities, stories]);

  const count = passport ? stampCount(passport) : 0;
  const rank = rankFor(count);
  const pct = Math.round((count / ATLAS_SIZE) * 100);

  const cells = useMemo(() => {
    if (!passport) return [];
    const known = cities.map((c) => c.number);
    const stampedNums = cities.filter((c) => hasStamp(passport, c.slug)).map((c) => c.number);
    return cellsFor(known, stampedNums);
  }, [cities, passport]);

  useEffect(() => {
    if (!fontsReady || !passport) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderPassportCard(ctx, { count, rank, cells });
  }, [fontsReady, passport, count, rank, cells]);

  const claim = (city: CityLite, story: StoryLite | null) => {
    if (!passport) return;
    const next = stampCity(passport, city.slug, story?.slug ?? "");
    if (!savePassport(next, browserStore())) {
      setFailed(true);
      return;
    }
    setPassport(next);
    setFailed(false);
    notifyPassportChanged();
  };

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
    a.download = `the40-passport-${String(count).padStart(2, "0")}-of-40.png`;
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Saved — flex the stamps.");
  };

  const share = async () => {
    const text = `THE 40 passport: ${count}/40 stamped — ${rank}.\n\nStamp yours: ${SITE_URL}/passport`;
    const blob = await canvasBlob();
    const file = blob ? new File([blob], "the40-passport.png", { type: "image/png" }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "THE 40 — Passport", text });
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

  const exportBackup = () => {
    if (!passport) return;
    try {
      const blob = new Blob([JSON.stringify(passport, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "the40-passport.json";
      a.click();
      URL.revokeObjectURL(a.href);
      setBackupStatus(`Exported — ${stampCount(passport)} stamps backed up.`);
    } catch {
      setBackupStatus("Export failed in this browser — try a screenshot instead.");
    }
  };

  const importBackup = async (file: File) => {
    let text: string;
    try {
      text = await file.text();
      JSON.parse(text);
    } catch {
      setBackupStatus("That file isn't a THE 40 passport export — nothing imported.");
      return;
    }
    const probe: StorageLike = { getItem: () => text, setItem: () => {} };
    const next = loadPassport(probe);
    const marks = stampCount(next) + Object.keys(next.want).length + Object.keys(next.saved).length;
    if (marks === 0) {
      setBackupStatus("That file holds no stamps or marks — nothing imported.");
      return;
    }
    if (!savePassport(next, browserStore())) {
      setFailed(true);
      return;
    }
    setPassport(next);
    setFailed(false);
    notifyPassportChanged();
    setBackupStatus(`Imported — ${stampCount(next)} stamps restored.`);
  };

  return (
    <div className="passport-book">
      <div className="passport-stats" aria-label="Passport progress">
        <p className="passport-count">
          {String(count).padStart(2, "0")}
          <span>/40</span>
        </p>
        <p className="passport-rank">{rank}</p>
        <div className="passport-bar" role="progressbar" aria-label="Atlas completion" aria-valuenow={count} aria-valuemin={0} aria-valuemax={40}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="passport-pct">
          {pct}% of the atlas{passport ? "" : " — opening…"}
        </p>
      </div>

      {failed && (
        <p className="passport-warn" role="alert">
          Storage is blocked in this browser — stamps are not being saved.
        </p>
      )}

      <ol className="passport-grid">
        {slots.map((s) => {
          if (!s.city) {
            return (
              <li key={s.n} className="passport-slot sealed" aria-label={`Chapter ${s.n}, sealed`}>
                <span className="slot-num">{s.n}</span>
                <span className="slot-name">Sealed</span>
              </li>
            );
          }
          const stamped = passport ? hasStamp(passport, s.city.slug) : false;
          const canClaim = claimable(s.city.status);
          return (
            <li
              key={s.n}
              className={`passport-slot${stamped ? " stamped" : ""}`}
              aria-label={`${s.city.name}, ${stamped ? "stamped" : (STATUS_LABEL[s.city.status] ?? s.city.status)}`}
            >
              <span className="slot-num">{s.n}</span>
              <span className="slot-name">{s.city.name}</span>
              <span className="slot-country">{s.city.country}</span>
              {stamped ? (
                <span className="slot-stamp">Stamped ✓</span>
              ) : canClaim ? (
                <button type="button" className="slot-claim" onClick={() => claim(s.city as CityLite, s.story)}>
                  Stamp it
                </button>
              ) : (
                <span className="slot-status">{STATUS_LABEL[s.city.status] ?? s.city.status}</span>
              )}
              <span className="slot-links">
                {s.story ? <Link href={`/stories/${s.story.slug}`}>Story →</Link> : null}
                <Link href={`/cities/${s.city.slug}`}>City →</Link>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="passport-share">
        <p className="passport-recap-cta">
          <Link href="/recap">See your season recap →</Link>
        </p>
        <h2>Take it with you</h2>
        <p>Your progress as a card. New stamps redraw it instantly.</p>
        <canvas
          ref={canvasRef}
          width={1080}
          height={1350}
          className="passport-canvas"
          role="img"
          aria-label="Preview of your passport progress card"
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

      <div className="passport-backup">
        <h2>Back up your passport</h2>
        <p>Stamps live in this browser. Export a copy, or restore one — importing replaces what is here.</p>
        <div className="gen-actions">
          <button type="button" className="cta" onClick={() => void exportBackup()} disabled={!passport}>
            Export JSON
          </button>
          <label className="cta">
            Import backup
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void importBackup(file);
              }}
            />
          </label>
        </div>
        {backupStatus && (
          <p className="form-note" role="status">
            {backupStatus}
          </p>
        )}
      </div>
    </div>
  );
}
