"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "success" | "error";

interface ApiReply {
  ok: boolean;
  error?: string;
  message?: string;
  duplicate?: boolean;
}

async function postJson(path: string, payload: Record<string, string>) {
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

  const submit = async (payload: Record<string, string>) => {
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

export function NominationForm({ kind }: { kind: "nominate" | "guest" }) {
  const { status, message, submit } = useApiForm("/api/nominations");
  const [name, setName] = useState("");
  const [nominee, setNominee] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [story, setStory] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const done = await submit({ kind, name, nominee, city, email, story });
    if (done) {
      setName("");
      setNominee("");
      setCity("");
      setEmail("");
      setStory("");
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
              disabled={status === "sending"}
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
            disabled={status === "sending"}
          />
        </label>
      </div>
      <label>
        {kind === "nominate" ? "Why this person?" : "What is your story?"}
        <textarea
          name="story"
          required
          rows={5}
          maxLength={2000}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          disabled={status === "sending"}
        />
      </label>
      <button type="submit" className="outline-pill form-submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : kind === "nominate" ? "Nominate" : "Introduce yourself"}
      </button>
      <StatusNote status={status} message={message} />
    </form>
  );
}
