"use client";

import { useState } from "react";
import type { LeadRow } from "@/lib/money-maker/pipeline";

const OUTCOME_BUTTONS: Array<{ key: string; label: string; tone: string }> = [
  { key: "no_answer", label: "No answer", tone: "bg-white/10 hover:bg-white/20" },
  { key: "left_voicemail", label: "Left VM", tone: "bg-white/10 hover:bg-white/20" },
  { key: "callback", label: "Call back", tone: "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200" },
  { key: "interested", label: "Interested", tone: "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200" },
  { key: "booked", label: "Booked", tone: "bg-emerald-500/40 hover:bg-emerald-500/50" },
  { key: "not_now", label: "Not now", tone: "bg-white/10 hover:bg-white/20" },
  { key: "dnc", label: "Do not call", tone: "bg-rose-500/20 hover:bg-rose-500/30 text-rose-200" },
  { key: "bad_number", label: "Bad #", tone: "bg-white/10 hover:bg-white/20" },
];

const SITE_BADGE: Record<string, { text: string; tone: string }> = {
  none: { text: "No website", tone: "bg-rose-500/20 text-rose-200" },
  facebook: { text: "Facebook only", tone: "bg-orange-500/20 text-orange-200" },
  broken: { text: "Site down", tone: "bg-rose-500/20 text-rose-200" },
  weak: { text: "Weak site", tone: "bg-amber-500/20 text-amber-200" },
  ok: { text: "Decent site", tone: "bg-white/10 text-slate-300" },
  unknown: { text: "Site ?", tone: "bg-white/10 text-slate-300" },
};

export default function CallCard({
  lead,
  index,
  email,
  benPhone,
}: {
  lead: LeadRow;
  index: number;
  email: { subject: string; body: string };
  benPhone: string;
}) {
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [when, setWhen] = useState("");
  const [to, setTo] = useState(lead.email || "");
  const [error, setError] = useState<string | null>(null);

  const badge = SITE_BADGE[lead.website_state] || SITE_BADGE.unknown;
  const auditUrl = lead.audit_id ? `https://bluejayportfolio.com/audit/${lead.audit_id}` : null;
  const telHref = `tel:${(lead.phone || "").replace(/[^\d+]/g, "")}`;
  const mailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(
    email.subject,
  )}&body=${encodeURIComponent(email.body)}`;
  const smsBody = `Hi, it's Ben from BlueJays in Quilcene. ${auditUrl ? `Here's the free audit I mentioned: ${auditUrl}` : "Great talking with you."} No pressure at all. ${benPhone}`;

  async function log(outcome: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/money-maker/outcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id, outcome, note: note || undefined, callbackAt: when || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setDone(outcome);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400 flex justify-between">
        <span>
          {index}. {lead.business_name}
        </span>
        <span>
          Logged: {done.replace(/_/g, " ")}{" "}
          <button className="ml-2 underline" onClick={() => setDone(null)}>
            undo view
          </button>
        </span>
      </div>
    );
  }

  const tries = lead.attempts ? `Try ${lead.attempts + 1}` : "First call";

  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-400">
            #{index} · {tries}
            {lead.status === "callback" || lead.status === "interested" ? " · promised callback" : ""}
          </div>
          <h2 className="text-lg font-semibold leading-tight">{lead.business_name}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>
              {lead.trade.replace(/-/g, " ")} · {lead.town}
            </span>
            {lead.google_rating ? (
              <span>
                ★ {lead.google_rating} ({lead.review_count ?? 0})
              </span>
            ) : null}
            <span className={`rounded px-1.5 py-0.5 ${badge.tone}`}>{badge.text}</span>
            {lead.audit_score != null ? <span>Audit {lead.audit_score}/100</span> : null}
          </div>
        </div>
        <a
          href={telHref}
          className="rounded-lg bg-sky-500 px-4 py-2.5 text-base font-bold text-slate-950 hover:bg-sky-400"
        >
          {lead.phone}
        </a>
      </div>

      {lead.call_window ? <p className="mt-2 text-xs text-slate-400">Best time: {lead.call_window}</p> : null}

      {lead.hook ? (
        <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
          <span className="font-semibold">What you noticed: </span>
          {lead.hook}
        </p>
      ) : null}

      {lead.opener ? (
        <div className="mt-3">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">Say</div>
          <p className="text-[15px] leading-relaxed">{lead.opener}</p>
        </div>
      ) : null}

      <div className="mt-3 grid gap-2 sm:grid-cols-2 text-sm">
        {lead.give_first ? (
          <div className="rounded-lg bg-emerald-400/10 px-3 py-2">
            <span className="font-semibold text-emerald-200">Free, no strings: </span>
            {lead.give_first}
          </div>
        ) : null}
        {lead.local_proof ? (
          <div className="rounded-lg bg-white/5 px-3 py-2">
            <span className="font-semibold">Local proof: </span>
            {lead.local_proof}
          </div>
        ) : null}
      </div>

      {lead.voicemail ? (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-slate-300">Voicemail (read it yourself, live)</summary>
          <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 leading-relaxed">{lead.voicemail}</p>
        </details>
      ) : null}

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-slate-300">Follow up after the call</summary>
        <div className="mt-2 space-y-2">
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="their email (ask on the call)"
            className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-white/10"
          />
          <div className="flex flex-wrap gap-2">
            <a href={mailHref} target="_blank" rel="noopener" className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">
              Email from my Gmail
            </a>
            <a href={`sms:?&body=${encodeURIComponent(smsBody)}`} className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">
              Text it (only if they said text me)
            </a>
          </div>
          <pre className="whitespace-pre-wrap rounded-lg bg-white/5 px-3 py-2 font-sans text-slate-300">
            {email.subject}
            {"\n\n"}
            {email.body}
          </pre>
        </div>
      </details>

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
        {auditUrl ? (
          <a href={auditUrl} target="_blank" rel="noopener" className="underline hover:text-white">
            Their audit
          </a>
        ) : null}
        {lead.website ? (
          <a href={lead.website} target="_blank" rel="noopener" className="underline hover:text-white">
            Their site
          </a>
        ) : null}
        {lead.maps_url ? (
          <a href={lead.maps_url} target="_blank" rel="noopener" className="underline hover:text-white">
            Google listing
          </a>
        ) : null}
        {lead.call_log?.length ? <span>Last: {String(lead.call_log[lead.call_log.length - 1].outcome).replace(/_/g, " ")}</span> : null}
      </div>

      <div className="mt-4 border-t border-white/10 pt-3">
        <div className="flex flex-wrap gap-2">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="note (owner's name, what they said)"
            className="min-w-[12rem] flex-1 rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-white/10"
          />
          <input
            type="datetime-local"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            title="Callback time"
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm outline-none ring-1 ring-white/10"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {OUTCOME_BUTTONS.map((b) => (
            <button
              key={b.key}
              disabled={busy}
              onClick={() => log(b.key)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-50 ${b.tone}`}
            >
              {b.label}
            </button>
          ))}
        </div>
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
      </div>
    </article>
  );
}
