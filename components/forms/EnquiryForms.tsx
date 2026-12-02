"use client";

import { useState, type FormEvent } from "react";
import {
  KEYWORDS_MAX,
  KEYWORD_MAX,
  PHOTO_MAX_BYTES,
  SUMMARY_MAX,
  TITLE_MAX,
  VOICE_PROMPTS,
  parseKeywords,
  promptById,
} from "@/lib/voice-prompts";
import { defaultVisibility, type Visibility } from "@/lib/visibility";

type Status = "idle" | "sending" | "success" | "error";

interface ApiReply {
  ok: boolean;
  error?: string;
  message?: string;
  duplicate?: boolean;
}

async function postJson(path: string, payload: Record<string, unknown>) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as ApiReply;
  return { res, data };
}

function useApiForm(path: string) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const submit = async (payload: Record<string, unknown>) => {
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");
    try {
      const { res, data } = await postJson(path, payload);
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        return false;
      }
      setStatus("success");
      setMessage(data.message ?? "Thank you.");
      return true;
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
      return false;
    }
  };

  return { status, message, submit };
}

function StatusNote({ status, message }: { status: Status; message: string }) {
  if (!message) return null;
  return (
    <p className={`form-note ${status === "error" ? "error" : "success"}`} role="status">
      {message}
    </p>
  );
}

export function ContactForm({ kind = "contact" }: { kind?: "contact" | "partnership" }) {
  const { status, message, submit } = useApiForm("/api/contact");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const done = await submit({ kind, name, email, subject, message: text });
    if (done) {
      setName("");
      setEmail("");
      setSubject("");
      setText("");
    }
  };

  return (
    <form className="api-form" onSubmit={onSubmit}>
      <div className="form-row">
        <label>
          Your name
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={status === "sending"}
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={status === "sending"}
          />
        </label>
      </div>
      {kind === "partnership" ? (
        <label>
          Organisation / subject
          <input
            type="text"
            name="subject"
            required
            maxLength={160}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            disabled={status === "sending"}
          />
        </label>
      ) : null}
      <label>
        {kind === "partnership" ? "How could we work together?" : "Your message"}
        <textarea
          name="message"
          required
          rows={5}
          maxLength={5000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={status === "sending"}
        />
      </label>
      <button type="submit" className="outline-pill form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send"}
      </button>
      <StatusNote status={status} message={message} />
    </form>
  );
}

function FieldError({ id, text }: { id: string; text: string }) {
  return (
    <p className="form-note error" id={id} role="alert">
      {text}
    </p>
  );
}

async function uploadNominationPhoto(file: File): Promise<string> {
  const urlRes = await fetch("/api/nominations/upload-url", { method: "POST" });
  const urlData = (await urlRes.json()) as ApiReply & { url?: string };
  if (!urlRes.ok || !urlData.ok || typeof urlData.url !== "string") {
    throw new Error(urlData.error ?? "Photo uploads are unavailable right now.");
  }
  const put = await fetch(urlData.url, {
    method: "POST",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!put.ok) throw new Error("The photo upload failed — please try another file.");
  const { storageId } = (await put.json()) as { storageId?: unknown };
  if (typeof storageId !== "string" || !storageId) {
    throw new Error("The photo upload failed — please try another file.");
  }
  return storageId;
}

export function NominationForm({ kind }: { kind: "nominate" | "guest" }) {
  const { status, message, submit } = useApiForm("/api/nominations");
  const [name, setName] = useState("");
  const [nominee, setNominee] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [story, setStory] = useState("");
  const [promptId, setPromptId] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [keywords, setKeywords] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoKey, setPhotoKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [visibility, setVisibility] = useState<Visibility>(defaultVisibility());
  const [release, setRelease] = useState(false);

  const prompt = promptId ? promptById(promptId) : undefined;
  const busy = status === "sending" || uploading;

  const clearError = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const reset = () => {
    setName("");
    setNominee("");
    setCity("");
    setEmail("");
    setStory("");
    setPromptId("");
    setTitle("");
    setSummary("");
    setKeywords("");
    setPhoto(null);
    setPhotoKey((k) => k + 1);
    setErrors({});
    setVisibility(defaultVisibility());
    setRelease(false);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (title.trim().length > TITLE_MAX) {
      nextErrors.title = `Keep the title under ${TITLE_MAX} characters.`;
    }
    if (summary.trim().length > SUMMARY_MAX) {
      nextErrors.summary = `Keep the summary under ${SUMMARY_MAX} characters.`;
    }
    const keywordList = parseKeywords(keywords);
    if (keywords.trim().length > KEYWORDS_MAX) {
      nextErrors.keywords = `Keep keywords under ${KEYWORDS_MAX} characters in total.`;
    } else if (keywordList.some((k) => k.length > KEYWORD_MAX)) {
      nextErrors.keywords = `Keep each keyword under ${KEYWORD_MAX} characters.`;
    }
    if (photo) {
      if (!photo.type.startsWith("image/")) {
        nextErrors.photo = "Please choose an image file.";
      } else if (photo.size > PHOTO_MAX_BYTES) {
        nextErrors.photo = "Please choose a photo under 5 MB.";
      }
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    let photoStorageId: string | undefined;
    if (photo) {
      setUploading(true);
      try {
        photoStorageId = await uploadNominationPhoto(photo);
      } catch (err) {
        setUploading(false);
        setErrors({ photo: err instanceof Error ? err.message : "Photo upload failed." });
        return;
      }
      setUploading(false);
    }
    const done = await submit({
      kind,
      name,
      nominee,
      city,
      email,
      story,
      title: title.trim() || undefined,
      summary: summary.trim() || undefined,
      keywords: keywordList.length > 0 ? keywordList : undefined,
      promptIds: promptId ? [promptId] : undefined,
      photoStorageId,
      visibility,
      releaseAccepted: release,
    });
    if (done) reset();
  };

  return (
    <form className="api-form" onSubmit={onSubmit}>
      <div className="form-row">
        <label>
          Your name
          <input
            type="text"
            name="name"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={busy}
          />
        </label>
        <label>
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
          />
        </label>
      </div>
      <div className="form-row">
        {kind === "nominate" ? (
          <label>
            Who are you nominating?
            <input
              type="text"
              name="nominee"
              required
              maxLength={120}
              value={nominee}
              onChange={(e) => setNominee(e.target.value)}
              disabled={busy}
            />
          </label>
        ) : null}
        <label>
          City
          <input
            type="text"
            name="city"
            required
            maxLength={120}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={busy}
          />
        </label>
      </div>
      <fieldset className="prompt-picker">
        <legend>Start from a prompt (optional)</legend>
        <div className="chip-row" role="group" aria-label="Answer prompts">
          {VOICE_PROMPTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="chip prompt-chip"
              aria-pressed={promptId === p.id}
              onClick={() => setPromptId((prev) => (prev === p.id ? "" : p.id))}
              disabled={busy}
              title={p.category}
            >
              {p.text}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        {kind === "nominate" ? "Why this person?" : "What is your story?"}
        <textarea
          name="story"
          required
          rows={5}
          maxLength={2000}
          value={story}
          placeholder={prompt ? `Answering: ${prompt.text}` : "Write in your own words…"}
          onChange={(e) => setStory(e.target.value)}
          disabled={busy}
        />
      </label>
      <details className="form-details">
        <summary>Add details — title, summary, keywords, photo (optional)</summary>
        <label>
          Title
          <input
            type="text"
            name="title"
            maxLength={TITLE_MAX + 20}
            value={title}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "nom-title-error" : undefined}
            onChange={(e) => {
              setTitle(e.target.value);
              clearError("title");
            }}
            disabled={busy}
          />
        </label>
        {errors.title ? <FieldError id="nom-title-error" text={errors.title} /> : null}
        <label>
          Summary
          <textarea
            name="summary"
            rows={2}
            maxLength={SUMMARY_MAX + 40}
            value={summary}
            aria-invalid={errors.summary ? true : undefined}
            aria-describedby={errors.summary ? "nom-summary-error" : undefined}
            onChange={(e) => {
              setSummary(e.target.value);
              clearError("summary");
            }}
            disabled={busy}
          />
        </label>
        {errors.summary ? <FieldError id="nom-summary-error" text={errors.summary} /> : null}
        <label>
          Keywords (comma-separated, up to 8)
          <input
            type="text"
            name="keywords"
            maxLength={KEYWORDS_MAX + 40}
            value={keywords}
            placeholder="craft, harbour, dawn"
            aria-invalid={errors.keywords ? true : undefined}
            aria-describedby={errors.keywords ? "nom-keywords-error" : undefined}
            onChange={(e) => {
              setKeywords(e.target.value);
              clearError("keywords");
            }}
            disabled={busy}
          />
        </label>
        {errors.keywords ? <FieldError id="nom-keywords-error" text={errors.keywords} /> : null}
        <label>
          Photo (optional, under 5 MB)
          <input
            key={photoKey}
            type="file"
            name="photo"
            accept="image/*"
            aria-invalid={errors.photo ? true : undefined}
            aria-describedby={errors.photo ? "nom-photo-error" : undefined}
            onChange={(e) => {
              setPhoto(e.target.files?.[0] ?? null);
              clearError("photo");
            }}
            disabled={busy}
          />
        </label>
        {errors.photo ? <FieldError id="nom-photo-error" text={errors.photo} /> : null}
      </details>
      <fieldset className="consent-group">
        <legend>Who can see this?</legend>
        <label className="consent-option">
          <input
            type="radio"
            name="visibility"
            value="private"
            checked={visibility === "private"}
            onChange={() => setVisibility("private")}
            disabled={busy}
          />
          <span>
            <strong>Only the editors</strong> — stays private unless we ask you first.
          </span>
        </label>
        <label className="consent-option">
          <input
            type="radio"
            name="visibility"
            value="community"
            checked={visibility === "community"}
            onChange={() => setVisibility("community")}
            disabled={busy}
          />
          <span>
            <strong>Community spaces</strong> — may appear in shared walls and galleries.
          </span>
        </label>
        <label className="consent-option">
          <input
            type="radio"
            name="visibility"
            value="public"
            checked={visibility === "public"}
            onChange={() => setVisibility("public")}
            disabled={busy}
          />
          <span>
            <strong>Public archive</strong> — may appear anywhere on THE 40.
          </span>
        </label>
      </fieldset>
      <label className="consent-check">
        <input
          type="checkbox"
          name="release"
          checked={release}
          onChange={(e) => setRelease(e.target.checked)}
          disabled={busy}
        />
        <span>
          I give THE 40 permission to publish my words and photo. This is separate
          from who can see them above — permission without publicity stays private.
        </span>
      </label>
      <button type="submit" className="outline-pill form-submit" disabled={busy}>
        {uploading ? "Uploading photo…" : status === "sending" ? "Sending…" : kind === "nominate" ? "Nominate" : "Introduce yourself"}
      </button>
      <StatusNote status={status} message={message} />
    </form>
  );
}
