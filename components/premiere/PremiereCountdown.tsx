"use client";

// THE 40 — living premiere band for city pages: ticking countdown plus
// notify-me capture. Server renders the static premiere date (SEO/no-JS);
// the client upgrades to live time after mount (no hydration mismatch).

import { useEffect, useState, type FormEvent } from "react";
import { formatPremiereDate, pad2, parsePremiereAt, remaining } from "@/lib/premiere";

interface CountResponse {
  ok: boolean;
  count?: number;
}

interface WatchResponse {
  ok: boolean;
  duplicate?: boolean;
  count?: number;
  message?: string;
  error?: string;
}

export function PremiereCountdown({
  citySlug,
  cityName,
  premiereAt,
}: {
  citySlug: string;
  cityName: string;
  premiereAt: string;
}) {
  const target = parsePremiereAt(premiereAt);
  const [now, setNow] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const [waiting, setWaiting] = useState<number | null>(null);
  const [here, setHere] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let live = true;
    fetch(`/api/premiere-watch?citySlug=${encodeURIComponent(citySlug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: CountResponse | null) => {
        if (live && data?.ok && typeof data.count === "number") setWaiting(data.count);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [citySlug]);

  useEffect(() => {
    let live = true;
    let session = "";
    try {
      session =
        window.sessionStorage.getItem("the40-session") ||
        `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem("the40-session", session);
    } catch {
      session = `anon-${Math.random().toString(36).slice(2, 10)}`;
    }
    const pulse = async () => {
      try {
        await fetch("/api/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session, citySlug }),
        });
        const res = await fetch(`/api/presence?citySlug=${encodeURIComponent(citySlug)}`);
        const data = (await res.json().catch(() => null)) as { ok: boolean; count?: number } | null;
        if (live && data?.ok && typeof data.count === "number") setHere(data.count);
      } catch {
        /* presence is decoration: never blocks the countdown */
      }
    };
    void pulse();
    const id = window.setInterval(pulse, 30_000);
    return () => {
      live = false;
      window.clearInterval(id);
    };
  }, [citySlug]);

  if (target === null) return null;
  const t = now === null ? null : remaining(target, now);
  const passed = t?.passed ?? false;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/premiere-watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ citySlug, email: clean }),
      });
      const data = (await res.json()) as WatchResponse;
      if (!res.ok || !data.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setDone(data.message || "You're on the list.");
      setEmail("");
      if (typeof data.count === "number") setWaiting(data.count);
      else setWaiting((n) => (typeof n === "number" ? n + 1 : n));
    } catch {
      setError("Network error — please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="premiere-band" aria-label={`${cityName} premiere countdown`}>
      <p className="eyebrow light">
        <span />
        Premiere countdown
      </p>
      {t === null ? (
        <p className="premiere-static">Premiere {formatPremiereDate(premiereAt)}</p>
      ) : passed ? (
        <>
          <p className="premiere-live">Any moment now</p>
          <p className="premiere-date">
            {cityName} premiered {formatPremiereDate(premiereAt)} — the film is landing.
          </p>
        </>
      ) : (
        <>
          <p className="premiere-clock" aria-live="off">
            T–{t.days > 0 ? `${t.days}d ` : ""}{pad2(t.hours)}:{pad2(t.minutes)}:{pad2(t.seconds)}
          </p>
          <p className="premiere-date">
            {cityName} premieres {formatPremiereDate(premiereAt)}
            {typeof waiting === "number" && waiting > 0 ? ` · ${waiting} waiting` : ""}
            {here >= 2 ? ` · ${here} here now` : ""}
          </p>
        </>
      )}
      {!passed && !done && (
        <form className="subscribe premiere-form" onSubmit={submit}>
          <label className="sr-only" htmlFor={`premiere-email-${citySlug}`}>
            Email for the premiere alert
          </label>
          <input
            id={`premiere-email-${citySlug}`}
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email for the premiere alert"
            autoComplete="email"
            disabled={busy}
          />
          <button type="submit" disabled={busy}>
            {busy ? "Joining…" : "Notify me →"}
          </button>
        </form>
      )}
      {done && (
        <p className="form-note success" role="status">
          {done}
        </p>
      )}
      {error && (
        <p className="form-note error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
