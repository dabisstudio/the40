"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { mergeWallEntries, WALL_MAX_TEXT, type WallPost } from "@/lib/wall";

const KEY = "the40-wall";
const MAX_ENTRIES = 40;
const POLL_MS = 15_000;

interface LocalEntry {
  id: string;
  name: string;
  text: string;
  at: number;
}

function loadLocal(): LocalEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is LocalEntry =>
        typeof e === "object" &&
        e !== null &&
        typeof (e as LocalEntry).text === "string" &&
        typeof (e as LocalEntry).id === "string"
    );
  } catch {
    return [];
  }
}

interface WallResponse {
  ok: boolean;
  items?: WallPost[];
  count?: number;
  stub?: boolean;
  error?: string;
}

/**
 * The 41st story, live: shared answers stream in from the API (polling),
 * merged over this device's local entries. When the backend is
 * unreachable the wall degrades honestly to device-only.
 */
export function Your40Wall() {
  const [live, setLive] = useState<WallPost[]>([]);
  const [local, setLocal] = useState<LocalEntry[]>([]);
  const [shared, setShared] = useState<boolean | null>(null);
  const [liveCount, setLiveCount] = useState(0);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [justAdded, setJustAdded] = useState(false);
  const thanksTimer = useRef(0);

  const fetchLive = useCallback(async () => {
    try {
      const res = await fetch("/api/wall");
      if (!res.ok) throw new Error("bad status");
      const data = (await res.json()) as WallResponse;
      if (!data.ok || !Array.isArray(data.items)) throw new Error("bad payload");
      setLive(data.items);
      setLiveCount(typeof data.count === "number" ? data.count : data.items.length);
      setShared(!data.stub);
    } catch {
      setShared((prev) => (prev === null ? false : prev));
    }
  }, []);

  useEffect(() => {
    setLocal(loadLocal());
    void fetchLive();
    const id = window.setInterval(() => {
      if (!document.hidden) void fetchLive();
    }, POLL_MS);
    return () => window.clearInterval(id);
  }, [fetchLive]);

  useEffect(() => () => window.clearTimeout(thanksTimer.current), []);

  const persistLocal = (next: LocalEntry[]) => {
    setLocal(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: entries still show this session */
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = text.trim().slice(0, WALL_MAX_TEXT);
    if (!clean || busy) return;
    setBusy(true);
    setStatus("");
    const displayName = name.trim().slice(0, 40) || "Anonymous";
    try {
      const res = await fetch("/api/wall", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: displayName, text: clean }),
      });
      const data = (await res.json().catch(() => null)) as (WallResponse & { message?: string }) | null;
      if (!res.ok || !data?.ok) throw new Error(data?.error || "Post failed.");
      setName("");
      setText("");
      setJustAdded(true);
      window.clearTimeout(thanksTimer.current);
      thanksTimer.current = window.setTimeout(() => setJustAdded(false), 4000);
      await fetchLive();
    } catch {
      // Offline or backend down: pin on this device instead of losing it.
      const entry: LocalEntry = {
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
        name: displayName,
        text: clean,
        at: Date.now(),
      };
      persistLocal([entry, ...local].slice(0, MAX_ENTRIES));
      setName("");
      setText("");
      setStatus("Couldn't reach the shared wall — pinned on this device instead.");
    } finally {
      setBusy(false);
    }
  };

  const removeLocal = (id: string) => persistLocal(local.filter((e) => e.id !== id));

  const entries = mergeWallEntries(live, local);

  return (
    <section className="wall-40" id="wall" aria-label="Your 40 wall">
      <div className="wall-head">
        <p className="eyebrow">
          The 41st story <span />
        </p>
        <h2>
          Yours. {shared === null ? "…" : shared ? `${liveCount} told.` : `${entries.length} told here.`}
        </h2>
        <p className="wall-lede">
          Answer the signature question in 140 characters.{" "}
          {shared === false ? (
            <>Showing this device — the shared wall is unreachable right now.</>
          ) : (
            <>Fresh answers land live, straight onto this wall.</>
          )}{" "}
          <Link className="text-link" href="/your-40">
            Make a share card →
          </Link>
        </p>
        <p className="wall-chrono">Newest first — no ranking, no likes, no feed.</p>
      </div>
      <form className="wall-form" onSubmit={submit}>
        <label>
          Your name <span>(optional)</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            placeholder="e.g. Amara"
            autoComplete="nickname"
          />
        </label>
        <label>
          What is worth your 40?
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={WALL_MAX_TEXT}
            rows={3}
            required
            placeholder="Forty honest minutes with…"
          />
        </label>
        <div className="wall-form-foot">
          <span className="wall-count" aria-live="polite">
            {text.length}/{WALL_MAX_TEXT}
          </span>
          <button type="submit" className="cta primary" disabled={!text.trim() || busy}>
            {busy ? "Pinning…" : "Pin your answer"}
          </button>
        </div>
        {justAdded ? (
          <p className="wall-thanks" role="status">
            Pinned. The atlas remembers.
          </p>
        ) : null}
        {status ? (
          <p className="form-note" role="status">
            {status}
          </p>
        ) : null}
      </form>
      {entries.length > 0 ? (
        <ol className="wall-grid">
          {entries.map((e) => (
            <li key={e.id} className="wall-card">
              <p className="wall-text">“{e.text}”</p>
              <p className="wall-meta">
                <span>{e.name}</span>
                <span>
                  {e.local ? "this device · " : ""}
                  {new Date(e.at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
              </p>
              {e.local ? (
                <button
                  type="button"
                  className="wall-remove"
                  aria-label="Remove your answer"
                  onClick={() => removeLocal(e.id)}
                >
                  ×
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="wall-empty">No answers yet — yours could be the first.</p>
      )}
    </section>
  );
}
