"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PartnerDeal } from "@/lib/money-maker/partner";

async function post(body: Record<string, unknown>) {
  const res = await fetch("/api/money-maker/partners", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Failed");
  return json;
}

export function AssignControls({ partnerId }: { partnerId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const run = async (body: Record<string, unknown>, done: (j: Record<string, number>) => string) => {
    setBusy(true);
    setMsg(null);
    try {
      const j = await post(body);
      setMsg(done(j));
      router.refresh();
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      {[10, 20, 50].map((n) => (
        <button
          key={n}
          disabled={busy}
          onClick={() => run({ action: "assign", partnerId, count: n }, (j) => `Gave ${j.assigned} leads`)}
          className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-sky-100 hover:bg-sky-500/30 disabled:opacity-50"
        >
          Give {n}
        </button>
      ))}
      <button
        disabled={busy}
        onClick={() => run({ action: "unassign", partnerId }, (j) => `Took back ${j.returned} untouched`)}
        className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20 disabled:opacity-50"
      >
        Take back untouched
      </button>
      {msg ? <span className="text-slate-300">{msg}</span> : null}
    </div>
  );
}

const STATUSES: PartnerDeal["status"][] = ["yes", "building", "preview", "paid", "lost"];
const money = (c: number | null) => (c == null ? "" : String(Math.round(c / 100)));

export function DealRow({ deal, partnerName }: { deal: PartnerDeal; partnerName: string }) {
  const router = useRouter();
  const [price, setPrice] = useState(money(deal.price_cents));
  const [monthly, setMonthly] = useState(money(deal.monthly_cents));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const save = async (extra: Record<string, unknown>) => {
    setBusy(true);
    setErr(null);
    try {
      await post({ action: "deal", dealId: deal.id, priceDollars: price, monthlyDollars: monthly, ...extra });
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-lg bg-white/5 p-3 text-sm">
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <b>{deal.business_name}</b>{" "}
          <span className="text-slate-400">
            · {partnerName.split(/\s+/)[0]} · {deal.wants.join(", ")} ·{" "}
            {new Date(deal.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
          {deal.contact_name || deal.contact_phone || deal.contact_email ? (
            <div className="text-xs text-slate-400">
              {[deal.contact_name, deal.contact_phone, deal.contact_email].filter(Boolean).join(" · ")}
            </div>
          ) : null}
          {deal.notes ? <div className="mt-1 whitespace-pre-wrap text-xs text-slate-300">{deal.notes}</div> : null}
        </div>
        <div className="text-right text-xs text-slate-300">
          {deal.split_pct}% split
          {deal.partner_share_cents != null ? (
            <div>
              Share ${Math.round(deal.partner_share_cents / 100)} · {deal.payout_status === "paid" ? "paid out" : "owed"}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1">
          $<input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="price"
            className="w-20 rounded bg-slate-900 px-2 py-1 ring-1 ring-white/10" />
        </label>
        <label className="flex items-center gap-1">
          $<input value={monthly} onChange={(e) => setMonthly(e.target.value)} placeholder="/mo"
            className="w-16 rounded bg-slate-900 px-2 py-1 ring-1 ring-white/10" />/mo
        </label>
        <select
          value={deal.status}
          disabled={busy}
          onChange={(e) => save({ status: e.target.value })}
          className="rounded bg-slate-900 px-2 py-1 ring-1 ring-white/10"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button disabled={busy} onClick={() => save({})} className="rounded bg-white/10 px-2.5 py-1 hover:bg-white/20">
          Save
        </button>
        {deal.payout_status === "owed" ? (
          <button disabled={busy} onClick={() => save({ payout: "paid" })}
            className="rounded bg-emerald-500/30 px-2.5 py-1 hover:bg-emerald-500/40">
            Payout sent
          </button>
        ) : null}
        {err ? <span className="text-rose-300">{err}</span> : null}
      </div>
    </div>
  );
}
