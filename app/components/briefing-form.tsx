"use client";

import { useState, type FormEvent } from "react";
import { validateBriefing, type Briefing } from "../lib/briefing";
import { site } from "../lib/site";

function mailDraft({ name, email, project }: Briefing) {
  const subject = encodeURIComponent(`Novo projeto — ${name}`);
  const body = encodeURIComponent([project, "", name, email].join("\n"));
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

export function BriefingForm() {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const briefing = validateBriefing(Object.fromEntries(new FormData(form)));
    if (!briefing) {
      setStatus("Revise o nome, o e-mail e a descrição do projeto.");
      return;
    }

    setPending(true);
    setStatus("");
    setDraft("");
    try {
      const response = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(briefing),
      });
      if (!response.ok) throw new Error("Falha no envio.");
      const { status } = await response.json();
      if (status === "sent") {
        form.reset();
        setStatus("Briefing recebido.");
      } else {
        setDraft(mailDraft(briefing));
        setStatus("Mensagem pronta para revisar e enviar no seu aplicativo de e-mail.");
      }
    } catch {
      setDraft(mailDraft(briefing));
      setStatus("Você pode abrir a mensagem pronta no seu aplicativo de e-mail.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="contact-desk">
      <a className="contact-email" href={`mailto:${site.email}`}>{site.email}<span aria-hidden="true">↗</span></a>
      <form className="briefing-form" onSubmit={submit} onChange={() => { setDraft(""); setStatus(""); }} aria-busy={pending}>
        <div className="contact-fields">
          <label>Seu nome<input name="name" autoComplete="name" placeholder="Nome completo" minLength={2} maxLength={100} required /></label>
          <label>Seu e-mail<input name="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" maxLength={254} required /></label>
        </div>
        <label>Seu projeto<textarea name="project" rows={4} placeholder="O que você precisa construir ou integrar?" minLength={10} maxLength={2000} required /></label>
        <div className="contact-actions">
          {draft ? (
            <a className="button button-light" href={draft}>Abrir e-mail <span aria-hidden="true">↗</span></a>
          ) : (
            <button className="button button-light" type="submit" disabled={pending}>
              {pending ? "Preparando…" : "Começar um projeto"} <span aria-hidden="true">↗</span>
            </button>
          )}
          <p className="form-status" role="status">{status}</p>
        </div>
      </form>
    </div>
  );
}
