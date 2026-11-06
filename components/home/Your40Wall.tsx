"use client";

import { useEffect, useState, type FormEvent } from "react";

interface WallEntry {
  id: string;
  name: string;
  text: string;
  at: number;
}

const KEY = "the40-wall";
const MAX_TEXT = 140;
const MAX_ENTRIES = 40;

function load(): WallEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is WallEntry =>
        typeof e === "object" &&
        e !== null &&
        typeof (e as WallEntry).text === "string" &&
        typeof (e as WallEntry).id === "string"
    );
  } catch {
    return [];
  }
}

/**
 * The 41st story: visitors answer the signature question. Entries live in
 * localStorage (this browser only) until the real season wall opens.
 */
export function Your40Wall() {
  const [entries, setEntries] = useState<WallEntry[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    setEntries(load());
  }, []);

  const persist = (next: WallEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean = text.trim().slice(0, MAX_TEXT);
    if (!clean) return;
    const entry: WallEntry = {
      id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      name: name.trim().slice(0, 40) || "Anonymous",
      text: clean,
      at: Date.now(),
    };
    persist([entry, ...entries].slice(0, MAX_ENTRIES));
    setName("");
    setText("");
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 4000);
  };

  const remove = (id: string) => persist(entries.filter((e) => e.id !== id));

  return (
    <section className="wall-40" aria-label="Your 40 wall">
      <div className="wall-head">
        <p className="eyebrow">
          The 41st story <span />
        </p>
        <h2>Yours. {entries.length > 0 ? `${entries.length} told.` : "Untold."}</h2>
        <p className="wall-lede">
          Answer the signature question in 140 characters. Your answers live only in
          this browser — the shared wall opens with the first season.
        </p>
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
            maxLength={MAX_TEXT}
            rows={3}
            required
            placeholder="Forty honest minutes with…"
          />
        </label>
        <div className="wall-form-foot">
          <span className="wall-count" aria-live="polite">
            {text.length}/{MAX_TEXT}
          </span>
          <button type="submit" className="cta primary" disabled={!text.trim()}>
            Pin your answer
          </button>
        </div>
        {justAdded ? (
          <p className="wall-thanks" role="status">
            Pinned. The atlas remembers.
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
                  {new Date(e.at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
              </p>
              <button
                type="button"
                className="wall-remove"
                aria-label="Remove your answer"
                onClick={() => remove(e.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="wall-empty">No answers yet on this device — yours could be the first.</p>
      )}
    </section>
  );
}
