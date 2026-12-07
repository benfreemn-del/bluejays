"use client";

import { useState } from "react";

type Row = {
  id: string;
  business_name: string;
  town: string;
  trade: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  website_state: string;
  google_rating: number | null;
  review_count: number | null;
  audit_id: string | null;
  audit_score: number | null;
  hook: string | null;
  give_first: string | null;
  maps_url: string | null;
  priority: number;
};

const SITE: Record<string, string> = {
  none: "No website",
  facebook: "Facebook only",
  broken: "Site down",
  weak: "Weak site",
  ok: "Decent site",
  unknown: "Site ?",
};

async function post(body: Record<string, string[]>) {
  const res = await fetch("/api/money-maker/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Failed");
  return json;
}

function LeadLine({ r, vetoed, onToggle }: { r: Row; vetoed: boolean; onToggle?: () => void }) {
  return (
    <li className={`rounded-xl border p-4 ${vetoed ? "border-rose-500/30 bg-rose-500/5 opacity-60" : "border-white/10 bg-white/[0.04]"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className={`font-semibold ${vetoed ? "line-through" : ""}`}>{r.business_name}</div>
          <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-slate-400">
            <span>
              {r.trade.replace(/-/g, " ")} · {r.town}
            </span>
            {r.google_rating ? (
              <span>
                ★ {r.google_rating} ({r.review_count ?? 0})
              </span>
            ) : null}
            <span>{SITE[r.website_state] || r.website_state}</span>
            {r.audit_score != null ? <span>audit {r.audit_score}/100</span> : null}
            {r.email ? <span>has email</span> : <span>phone only</span>}
          </div>
        </div>
        {onToggle ? (
          <button
            onClick={onToggle}
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
              vetoed ? "bg-white/10 hover:bg-white/20" : "bg-rose-500/20 text-rose-200 hover:bg-rose-500/30"
            }`}
          >
            {vetoed ? "Undo veto" : "Veto"}
          </button>
        ) : null}
      </div>
      {r.hook ? <p className="mt-2 text-sm text-amber-100/90">{r.hook}</p> : null}
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
        {r.website ? (
          <a href={r.website} target="_blank" rel="noopener" className="underline hover:text-white">
            site
          </a>
        ) : null}
        {r.maps_url ? (
          <a href={r.maps_url} target="_blank" rel="noopener" className="underline hover:text-white">
            Google listing
          </a>
        ) : null}
        {r.audit_id ? (
          <a href={`/audit/${r.audit_id}`} target="_blank" rel="noopener" className="underline hover:text-white">
            the audit they&apos;d see
          </a>
        ) : null}
      </div>
    </li>
  );
}

export default function ReviewList({ pending, approved, vetoed }: { pending: Row[]; approved: Row[]; vetoed: Row[] }) {
  const [veto, setVeto] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const toggle = (id: string) =>
    setVeto((v) => {
      const n = new Set(v);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function submit() {
    setBusy(true);
    setMsg(null);
    try {
      const approve = pending.filter((r) => !veto.has(r.id)).map((r) => r.id);
      const v = pending.filter((r) => veto.has(r.id)).map((r) => r.id);
      const res = await post({ approve, veto: v });
      setMsg(`Approved ${res.approved}, vetoed ${res.vetoed}. Approved ones are on today's call sheet.`);
      setDone(true);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function undo(id: string) {
    await post({ reset: [id] }).catch(() => null);
    location.reload();
  }

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Waiting for you ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">Nothing new to review. New leads show up here every weekday morning.</p>
        ) : (
          <>
            <ul className="mt-3 space-y-2">
              {pending.map((r) => (
                <LeadLine key={r.id} r={r} vetoed={veto.has(r.id)} onToggle={done ? undefined : () => toggle(r.id)} />
              ))}
            </ul>
            {!done ? (
              <div className="sticky bottom-0 mt-4 rounded-xl border border-white/10 bg-slate-900/95 p-4 backdrop-blur">
                <button
                  disabled={busy}
                  onClick={submit}
                  className="w-full rounded-lg bg-sky-500 px-4 py-3 font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-50"
                >
                  Approve {pending.length - veto.size}, veto {veto.size}
                </button>
              </div>
            ) : null}
          </>
        )}
        {msg ? <p className="mt-3 text-sm text-emerald-300">{msg}</p> : null}
      </div>

      {approved.length ? (
        <details>
          <summary className="cursor-pointer text-sm text-slate-300">Approved ({approved.length})</summary>
          <ul className="mt-3 space-y-2">
            {approved.map((r) => (
              <LeadLine key={r.id} r={r} vetoed={false} onToggle={() => undo(r.id)} />
            ))}
          </ul>
        </details>
      ) : null}

      {vetoed.length ? (
        <details>
          <summary className="cursor-pointer text-sm text-slate-300">Vetoed ({vetoed.length})</summary>
          <ul className="mt-3 space-y-2">
            {vetoed.map((r) => (
              <LeadLine key={r.id} r={r} vetoed onToggle={() => undo(r.id)} />
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
