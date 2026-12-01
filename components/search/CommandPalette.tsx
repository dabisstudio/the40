"use client";

// THE 40 — command palette: global instant search + actions.
// Opens on Cmd/Ctrl+K, "/" outside inputs, or the the40:palette event
// (header search buttons). Closes on Escape.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { searchGrouped, type SearchEntry, type SearchIndex, type SearchKind } from "@/lib/search";

export const PALETTE_EVENT = "the40:palette";

export function openPalette(): void {
  window.dispatchEvent(new CustomEvent(PALETTE_EVENT));
}

const KIND_LABEL: Record<SearchKind, string> = {
  action: "Actions",
  story: "Stories",
  person: "People",
  city: "Cities",
  lesson: "Lessons",
};

export function CommandPalette({ index }: { index: SearchIndex }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [surpriseHref, setSurpriseHref] = useState("/stories");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const doOpen = useCallback(() => {
    const stories = index.entries.filter((e) => e.kind === "story");
    if (stories.length > 0) {
      setSurpriseHref(stories[Math.floor(Math.random() * stories.length)].href);
    }
    setQuery("");
    setActive(0);
    setOpen(true);
  }, [index]);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) close();
        else doOpen();
        return;
      }
      if (e.key === "Escape" && open) {
        close();
        return;
      }
      if (e.key === "/" && !open && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const t = e.target as HTMLElement | null;
        const tag = t?.tagName ?? "";
        if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT" && !t?.isContentEditable) {
          e.preventDefault();
          doOpen();
        }
      }
    };
    const onEvent = () => doOpen();
    document.addEventListener("keydown", onKey);
    window.addEventListener(PALETTE_EVENT, onEvent);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(PALETTE_EVENT, onEvent);
    };
  }, [open, close, doOpen]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open ]);

  const actions: SearchEntry[] = useMemo(
    () => [
      { kind: "action", id: "action:surprise", title: "Surprise me", sub: "A random story", href: surpriseHref, keywords: "random surprise shuffle lucky anywhere" },
      { kind: "action", id: "action:passport", title: "Open your passport", sub: "Stamps + progress", href: "/passport", keywords: "passport stamps collection progress" },
      { kind: "action", id: "action:answer", title: "Answer the question", sub: "What is worth your 40?", href: "/your-40", keywords: "answer question your 40 fan card" },
      { kind: "action", id: "action:recap", title: "Wrap my season", sub: "Season recap", href: "/recap", keywords: "recap wrapped season summary" },
    ],
    [surpriseHref],
  );

  const fullIndex = useMemo(() => ({ entries: [...actions, ...index.entries] }), [actions, index]);
  const groups = useMemo(
    () => (query.trim() ? searchGrouped(fullIndex, query) : [{ kind: "action" as SearchKind, items: actions }]),
    [fullIndex, query, actions],
  );
  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  const go = useCallback(
    (entry: SearchEntry | undefined) => {
      if (!entry) return;
      setOpen(false);
      setQuery("");
      router.push(entry.href);
    },
    [router],
  );

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (flat.length === 0 ? 0 : (a + 1) % flat.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (flat.length === 0 ? 0 : (a - 1 + flat.length) % flat.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(flat[active]);
    }
  };

  if (!open) return null;
  let cursor = 0;

  return (
    <div className="cmdk-backdrop" onClick={close}>
      <div
        className="cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Search and actions"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cmdk-input-row">
          <span aria-hidden="true">⌘K</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder="Search stories, people, cities, lessons…"
            aria-label="Search stories, people, cities, lessons"
            aria-expanded={flat.length > 0}
            aria-controls="cmdk-list"
            aria-activedescendant={flat.length > 0 ? `cmdk-item-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="cmdk-esc" onClick={close} aria-label="Close">
            esc
          </button>
        </div>
        {flat.length > 0 ? (
          <ul className="cmdk-list" id="cmdk-list" role="listbox" aria-label="Results">
            {groups.map((g) => (
              <li key={g.kind} className="cmdk-group" role="presentation">
                <p className="cmdk-group-label">{KIND_LABEL[g.kind]}</p>
                <ul role="group">
                  {g.items.map((item) => {
                    const i = cursor++;
                    return (
                      <li
                        key={item.id}
                        id={`cmdk-item-${i}`}
                        role="option"
                        aria-selected={i === active}
                        className={i === active ? "cmdk-item active" : "cmdk-item"}
                      >
                        <button
                          type="button"
                          onClick={() => go(item)}
                          onMouseEnter={() => setActive(i)}
                          tabIndex={-1}
                        >
                          <span className="cmdk-title">{item.title}</span>
                          <span className="cmdk-sub">{item.sub}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cmdk-empty">
            Nothing found — try a name, city, or lesson.{" "}
            {query.trim() ? <Link href={`/search?q=${encodeURIComponent(query.trim())}`} onClick={close}>Full search →</Link> : null}
          </p>
        )}
        <div className="cmdk-foot">
          <span>
            <kbd>↑↓</kbd> navigate <kbd>↵</kbd> open <kbd>esc</kbd> close
          </span>
          {query.trim() ? (
            <Link href={`/search?q=${encodeURIComponent(query.trim())}`} onClick={close}>
              All results →
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
