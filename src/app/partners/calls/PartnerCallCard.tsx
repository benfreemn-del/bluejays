"use client";

import { useState } from "react";
import type { LeadRow } from "@/lib/money-maker/pipeline";

const OUTCOME_BUTTONS: Array<{ key: string; label: string; tone: string }> = [
  { key: "no_answer", label: "No answer", tone: "bg-white/10 hover:bg-white/20" },
  { key: "left_voicemail", label: "Left VM", tone: "bg-white/10 hover:bg-white/20" },
  { key: "callback", label: "Call back", tone: "bg-amber-500/20 hover:bg-amber-500/30 text-amber-200" },
  { key: "interested", label: "Interested", tone: "bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200" },
  { key: "not_now", label: "Not now", tone: "bg-white/10 hover:bg-white/20" },
  { key: "dnc", label: "Do not call", tone: "bg-rose-500/20 hover:bg-rose-500/30 text-rose-200" },
  { key: "bad_number", label: "Bad #", tone: "bg-white/10 hover:bg-white/20" },
];

const WANT_OPTIONS = [
  { key: "website", label: "Website" },
  { key: "logo", label: "Logo" },
  { key: "license", label: "Business license / LLC" },
  { key: "monthly", label: "Monthly care plan" },
];

const SITE_BADGE: Record<string, { text: string; tone: string }> = {
  none: { text: "No website", tone: "bg-rose-500/20 text-rose-200" },
  facebook: { text: "Facebook only", tone: "bg-orange-500/20 text-orange-200" },
  broken: { text: "Site down", tone: "bg-rose-500/20 text-rose-200" },
  weak: { text: "Weak site", tone: "bg-amber-500/20 text-amber-200" },
  ok: { text: "Decent site", tone: "bg-white/10 text-slate-300" },
  unknown: { text: "Site ?", tone: "bg-white/10 text-slate-300" },
};

export default function PartnerCallCard({
  lead,
  index,
  partnerFirst,
  partnerPhone,
}: {
  lead: LeadRow;
  index: number;
  partnerFirst: string;
  partnerPhone: string;
}) {
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [when, setWhen] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [yesOpen, setYesOpen] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState(lead.phone || "");
  const [contactEmail, setContactEmail] = useState(lead.email || "");
  const [wants, setWants] = useState<string[]>(["website"]);
  const [neededBy, setNeededBy] = useState("");
  const [yesNotes, setYesNotes] = useState("");

  const badge = SITE_BADGE[lead.website_state] || SITE_BADGE.unknown;
  const auditUrl = lead.audit_id ? `https://bluejayportfolio.com/audit/${lead.audit_id}` : null;
  const telHref = `tel:${(lead.phone || "").replace(/[^\d+]/g, "")}`;
  const smsBody = `Hi, it's ${partnerFirst} with BlueJays in Quilcene. ${
    auditUrl ? `Here's the free audit I mentioned: ${auditUrl}` : "Great talking with you."
  } No pressure at all.${partnerPhone ? ` ${partnerPhone}` : ""}`;

  async function log(outcome: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/partners/money/outcome", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId: lead.id, outcome, note: note || undefined, callbackAt: when || undefined }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setDone(outcome.replace(/_/g, " "));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function sendYes() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/partners/money/yes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          contactName,
          contactPhone,
          contactEmail,
          wants,
          neededBy,
          notes: [yesNotes, note].filter(Boolean).join("\n"),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      setDone("YES! Ben has it");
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
        <span className={done.startsWith("YES") ? "font-semibold text-emerald-300" : ""}>Logged: {done}</span>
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
            {lead.status === "callback" || lead.status === "interested" ? " · you promised a callback" : ""}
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
          </div>
        </div>
        <a href={telHref} className="rounded-lg bg-sky-500 px-4 py-2.5 text-base font-bold text-slate-950 hover:bg-sky-400">
          {lead.phone}
        </a>
      </div>

      {lead.call_window ? <p className="mt-2 text-xs text-slate-400">Best time: {lead.call_window}</p> : null}

      {lead.hook ? (
        <p className="mt-3 rounded-lg bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
          <span className="font-semibold">What we noticed: </span>
          {lead.hook}
        </p>
      ) : null}

      {lead.opener ? (
        <div className="mt-3">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">Say (in your own words)</div>
          <p className="text-[15px] leading-relaxed">{lead.opener}</p>
        </div>
      ) : null}

      {lead.give_first ? (
        <div className="mt-3 rounded-lg bg-emerald-400/10 px-3 py-2 text-sm">
          <span className="font-semibold text-emerald-200">Free, no strings: </span>
          {lead.give_first}
        </div>
      ) : null}

      {lead.voicemail ? (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-slate-300">Voicemail (read it yourself, live)</summary>
          <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 leading-relaxed">{lead.voicemail}</p>
        </details>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
        {auditUrl ? (
          <a href={auditUrl} target="_blank" rel="noopener" className="underline hover:text-white">
            Their free audit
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
        <a href={`sms:?&body=${encodeURIComponent(smsBody)}`} className="underline hover:text-white">
          Text them the audit (only if they said text me)
        </a>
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
          <button
            disabled={busy}
            onClick={() => setYesOpen((v) => !v)}
            className="rounded-lg bg-emerald-500 px-4 py-1.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            YES, they want it
          </button>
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

        {yesOpen ? (
          <div className="mt-3 space-y-2 rounded-lg border border-emerald-400/30 bg-emerald-400/5 p-3 text-sm">
            <div className="font-semibold text-emerald-200">Nice. Tell Ben what they want and he&apos;ll take it from here.</div>
            <div className="flex flex-wrap gap-2">
              {WANT_OPTIONS.map((w) => (
                <label key={w.key} className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={wants.includes(w.key)}
                    onChange={(e) =>
                      setWants((cur) => (e.target.checked ? [...cur, w.key] : cur.filter((x) => x !== w.key)))
                    }
                  />
                  {w.label}
                </label>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <input value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Owner's name"
                className="rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-white/10" />
              <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="Best phone"
                className="rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-white/10" />
              <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="Email"
                className="rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-white/10" />
            </div>
            <input value={neededBy} onChange={(e) => setNeededBy(e.target.value)} placeholder="When do they need it? (optional)"
              className="w-full rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-white/10" />
            <textarea value={yesNotes} onChange={(e) => setYesNotes(e.target.value)} rows={3}
              placeholder="What they said: what they do, what they want on the site, anything Ben should know"
              className="w-full rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-white/10" />
            <button
              disabled={busy || wants.length === 0}
              onClick={sendYes}
              className="rounded-lg bg-emerald-500 px-4 py-2 font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
            >
              Send to Ben
            </button>
          </div>
        ) : null}
        {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
      </div>
    </article>
  );
}
