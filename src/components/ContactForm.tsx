"use client";

import { useState, type FormEvent } from "react";
import { ui } from "@/content/ui";
import { contactSchema, type ContactResponse } from "@/lib/contact";

const t = ui.en.contactForm;

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

function isContactResponse(value: unknown): value is ContactResponse {
  return typeof value === "object" && value !== null && "ok" in value;
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      setStatus({ kind: "error", message: parsed.error.issues[0]?.message ?? t.invalid });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body: unknown = await response.json();
      if (isContactResponse(body) && body.ok) {
        form.reset();
        setStatus({ kind: "sent" });
      } else {
        setStatus({ kind: "error", message: isContactResponse(body) && !body.ok ? body.error : t.unexpectedResponse });
      }
    } catch {
      setStatus({ kind: "error", message: t.unreachable });
    }
  }

  const message =
    status.kind === "sent" ? t.sent : status.kind === "error" ? status.message : "";

  return (
    <form className="glass rv" onSubmit={onSubmit} noValidate>
      <label htmlFor="f-name">
        {t.name}
        <input id="f-name" name="name" required autoComplete="name" maxLength={100} />
      </label>
      <label htmlFor="f-mail">
        {t.email}
        <input id="f-mail" name="email" type="email" required autoComplete="email" maxLength={200} />
      </label>
      <label htmlFor="f-msg">
        {t.message}
        <textarea id="f-msg" name="message" rows={5} required maxLength={5000} />
      </label>
      <label className="hp" aria-hidden="true">
        {t.honeypot}
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn pri" type="submit" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? t.sending : t.send}
      </button>
      <p id="sent" role="status" className={status.kind === "error" ? "err" : undefined}>
        {message}
      </p>
    </form>
  );
}
