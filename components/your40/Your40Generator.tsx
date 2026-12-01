"use client";

// THE 40 — fan answer card generator. Client-side Canvas 2D rendering of
// the G-1 portrait card through the shared g1layout spec, so fan cards
// match the Satori originals. Supports ?sample=yasmine for demos and
// ?kicker=…&receipt=… overrides for pixel-proof comparisons.

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SIGNATURE_QUESTION } from "@/lib/social/tokens";
import { loadG1Fonts, renderG1Portrait, type FanPhoto } from "@/lib/social/canvas/g1canvas";
import { SITE_URL } from "@/lib/site";
import { GALLERY_EVENT } from "./FanGallery";

const MAX_NAME = 40;
const MAX_CITY = 24;
const MAX_ANSWER = 140;
const WALL_KEY = "the40-wall";
const FAN_KICKER = "THE 40 — 41ST STORY";

const SAMPLE_PHOTO =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1080&q=80";

interface WallEntry {
  id: string;
  name: string;
  text: string;
  at: number;
}

function loadImage(url: string): Promise<FanPhoto> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve({ img, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => reject(new Error(`could not load ${url}`));
    img.src = url;
  });
}

export function Your40Generator() {
  const params = useSearchParams();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [answer, setAnswer] = useState("");
  const [photo, setPhoto] = useState<FanPhoto | null>(null);
  const [photoName, setPhotoName] = useState("");
  const [fontsReady, setFontsReady] = useState(false);
  const [status, setStatus] = useState("");
  const [pinned, setPinned] = useState(false);
  const [sampled, setSampled] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const kickerOverride = params.get("kicker") ?? "";
  const receiptOverride = params.get("receipt") ?? "";

  useEffect(() => {
    let live = true;
    loadG1Fonts()
      .then(() => {
        if (live) setFontsReady(true);
      })
      .catch(() => {
        if (live) setStatus("Type failed to load — check your connection and reload.");
      });
    return () => {
      live = false;
    };
  }, []);

  const applySample = useCallback(async () => {
    setName("Yasmine El Fassi");
    setCity("Marrakech");
    setAnswer("Colour is just patience you can see.");
    setSampled(true);
    try {
      setPhoto(await loadImage(SAMPLE_PHOTO));
      setPhotoName("sample portrait");
      setStatus("");
    } catch {
      setPhoto(null);
      setStatus("Sample photo blocked offline — showing the typographic card.");
    }
  }, []);

  useEffect(() => {
    if (params.get("sample") === "yasmine" && !sampled) void applySample();
  }, [params, sampled, applySample]);

  const receipt = receiptOverride || [name.trim() || "ANONYMOUS", city.trim()].filter(Boolean).join(" · ").toUpperCase();

  useEffect(() => {
    if (!fontsReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    renderG1Portrait(
      ctx,
      {
        kicker: kickerOverride || FAN_KICKER,
        question: SIGNATURE_QUESTION.toUpperCase(),
        answer: answer.trim() || "Your answer appears here.",
        receipt,
        fallbackMark: "40",
      },
      photo,
    );
  }, [fontsReady, name, city, answer, receipt, kickerOverride, receiptOverride, photo]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const bmp = await createImageBitmap(file);
      setPhoto({ img: bmp, w: bmp.width, h: bmp.height });
      setPhotoName(file.name);
      setStatus("");
    } catch {
      setStatus("Could not read that image — try a JPG or PNG.");
    }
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
      setStatus("Export blocked (tainted canvas) — remove the photo and try again.");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "the40-your-40.png";
    a.click();
    URL.revokeObjectURL(a.href);
    setStatus("Saved — post it anywhere.");
  };

  const share = async () => {
    const text = `${SIGNATURE_QUESTION}\n\n“${answer.trim()}”\n\nMake yours: ${SITE_URL}/your-40`;
    const blob = await canvasBlob();
    const file = blob ? new File([blob], "the40-your-40.png", { type: "image/png" }) : null;
    if (file && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: "THE 40 — Your 40", text });
        setStatus("Shared. The atlas grows.");
        return;
      } catch {
        return; // user dismissed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Share sheet unavailable — caption copied, download the card above.");
    } catch {
      setStatus("Copy blocked by the browser — download the card and paste the link manually.");
    }
  };

  const publish = async () => {
    const clean = answer.trim();
    if (!clean || publishing) return;
    setPublishing(true);
    setStatus("");
    try {
      const blob = await canvasBlob();
      if (!blob) throw new Error("Render the card first.");
      if (blob.size > 5 * 1024 * 1024) throw new Error("Card too large to publish.");
      const upRes = await fetch("/api/fan-cards/upload-url", { method: "POST" });
      const up = (await upRes.json().catch(() => null)) as { ok: boolean; url?: string; error?: string } | null;
      if (!upRes.ok || !up?.ok || !up.url) throw new Error(up?.error || "Upload unavailable.");
      const put = await fetch(up.url, {
        method: "POST",
        headers: { "Content-Type": "image/png" },
        body: blob,
      });
      const stored = (await put.json().catch(() => null)) as { storageId?: string } | null;
      if (!put.ok || !stored?.storageId) throw new Error("Upload failed — please try again.");
      const pubRes = await fetch("/api/fan-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storageId: stored.storageId,
          name: name.trim().slice(0, MAX_NAME),
          city: city.trim().slice(0, MAX_CITY),
          answer: clean,
        }),
      });
      const pub = (await pubRes.json().catch(() => null)) as { ok: boolean; error?: string } | null;
      if (!pubRes.ok || !pub?.ok) throw new Error(pub?.error || "Publish failed.");
      setStatus("Published to the community gallery below.");
      window.dispatchEvent(new CustomEvent(GALLERY_EVENT));
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Publish failed.");
    } finally {
      setPublishing(false);
    }
  };

  const pinToWall = () => {
    const clean = answer.trim().slice(0, MAX_ANSWER);
    if (!clean) return;
    try {
      const raw = window.localStorage.getItem(WALL_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const entries: WallEntry[] = Array.isArray(parsed) ? parsed : [];
      entries.unshift({
        id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
        name: name.trim().slice(0, MAX_NAME) || "Anonymous",
        text: clean,
        at: Date.now(),
      });
      window.localStorage.setItem(WALL_KEY, JSON.stringify(entries.slice(0, 40)));
      setPinned(true);
      setStatus("Pinned to your wall.");
    } catch {
      setStatus("Wall storage blocked in this browser.");
    }
  };

  const ready = answer.trim().length > 0 && fontsReady;

  return (
    <div className="gen-grid">
      <form
        className="api-form"
        onSubmit={(e) => {
          e.preventDefault();
          void download();
        }}
      >
        <label>
          Your name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={MAX_NAME}
            placeholder="e.g. Amara"
            autoComplete="nickname"
          />
        </label>
        <label>
          Your city
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            maxLength={MAX_CITY}
            placeholder="e.g. Dakar"
            autoComplete="address-level2"
          />
        </label>
        <label>
          What is worth your 40?
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            maxLength={MAX_ANSWER}
            rows={3}
            required
            placeholder="Forty honest minutes with…"
          />
        </label>
        <label>
          Portrait <span style={{ fontWeight: 400 }}>(optional — stays on your device)</span>
          <input type="file" accept="image/*" onChange={(e) => void onFile(e.target.files?.[0])} />
        </label>
        {(photoName || kickerOverride) && (
          <p className="form-note" role="status">
            {[photoName ? `Photo: ${photoName}` : "", kickerOverride ? "Replica kicker (proof mode)" : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
        <div className="gen-actions">
          <button type="button" className="cta" onClick={() => void applySample()}>
            Try an example
          </button>
          <button type="submit" className="cta primary" disabled={!ready}>
            Download card
          </button>
        </div>
      </form>
      <div className="gen-preview">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1350}
          className="gen-canvas"
          role="img"
          aria-label="Preview of your THE 40 answer card"
        />
        {!fontsReady && <p className="form-note">Loading type…</p>}
        <div className="gen-actions">
          <button type="button" className="cta" onClick={() => void share()} disabled={!ready}>
            Share
          </button>
          <button type="button" className="cta" onClick={() => void publish()} disabled={!ready || publishing}>
            {publishing ? "Publishing…" : "Publish to gallery"}
          </button>
          <button type="button" className="cta" onClick={pinToWall} disabled={!ready || pinned}>
            {pinned ? "Pinned ✓" : "Pin to wall"}
          </button>
        </div>
        {status && (
          <p className="form-note" role="status">
            {status}
          </p>
        )}
        <p className="gen-privacy">
          Everything renders in your browser — your words and photo never leave this device unless
          you share them.
        </p>
      </div>
    </div>
  );
}
