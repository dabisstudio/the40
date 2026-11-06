"use client";

import { useState } from "react";

interface ShareButtonsProps {
  url: string;
  title: string;
  label?: string;
}

export function ShareButtons({ url, title, label = "Share" }: ShareButtonsProps) {
  const [note, setNote] = useState("");

  const share = async () => {
    const nav = navigator as Navigator & {
      share?: (data: { title: string; url: string }) => Promise<void>;
    };
    if (typeof nav.share === "function") {
      try {
        await nav.share({ title, url });
      } catch {
        // user dismissed — no fallback needed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied to clipboard.");
    } catch {
      setNote("Copy this link: " + url);
    }
  };

  return (
    <div className="share-row">
      <span>{label}</span>
      <button type="button" className="share-button" onClick={share}>
        Share
      </button>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`}
        target="_blank"
        rel="noreferrer"
      >
        X
      </a>
      <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}>
        Email
      </a>
      {note ? (
        <span className="share-note" role="status">
          {note}
        </span>
      ) : null}
    </div>
  );
}
