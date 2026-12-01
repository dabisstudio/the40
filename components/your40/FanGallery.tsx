"use client";

// THE 40 — community fan-card gallery. Fetches published cards, refetches
// when a publish lands (the40:gallery event). Renders nothing honest when
// the live backend is absent.

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

export const GALLERY_EVENT = "the40:gallery";

interface GalleryItem {
  id: string;
  url: string;
  name: string;
  city: string;
  answer: string;
  at: number;
}

export function FanGallery() {
  const [items, setItems] = useState<GalleryItem[] | null>(null);
  const [live, setLive] = useState<boolean | null>(null);

  const fetchGallery = useCallback(async () => {
    try {
      const res = await fetch("/api/fan-cards");
      if (!res.ok) throw new Error("bad status");
      const data = (await res.json()) as { ok: boolean; items?: GalleryItem[]; stub?: boolean };
      if (!data.ok || !Array.isArray(data.items)) throw new Error("bad payload");
      setItems(data.items);
      setLive(!data.stub);
    } catch {
      setLive((prev) => (prev === null ? false : prev));
    }
  }, []);

  useEffect(() => {
    void fetchGallery();
    const onPublish = () => void fetchGallery();
    window.addEventListener(GALLERY_EVENT, onPublish);
    return () => window.removeEventListener(GALLERY_EVENT, onPublish);
  }, [fetchGallery]);

  if (live === null) return null;
  if (!live) {
    return (
      <p className="gen-privacy">
        The community gallery opens with the live backend — your card still downloads fine above.
      </p>
    );
  }
  if (!items || items.length === 0) {
    return <p className="wall-empty">No cards published yet — yours could hang first.</p>;
  }
  return (
    <ol className="fan-grid">
      {items.map((item) => (
        <li key={item.id} className="fan-card">
          <Image
            src={item.url}
            alt={`Fan card by ${item.name}: ${item.answer}`}
            width={540}
            height={675}
            loading="lazy"
          />
          <p className="fan-meta">
            <span>{item.name}</span>
            {item.city ? <span>{item.city}</span> : null}
          </p>
        </li>
      ))}
    </ol>
  );
}
