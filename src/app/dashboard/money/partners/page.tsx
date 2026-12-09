/**
 * /dashboard/money/partners — Ben's control room for split partners.
 * Hand out approved leads, see each partner's calls, and run the deal
 * ledger (price, client paid, partner share owed, payout sent).
 */

import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  listSplitPartners,
  getPartnerStats,
  listDeals,
  countUnassignedFresh,
  CARE_PLAN,
} from "@/lib/money-maker/partner";
import { AssignControls, DealRow } from "./PartnerAdminControls";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partners", robots: { index: false, follow: false } };

const money = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default async function PartnersAdminPage() {
  if (!isSupabaseConfigured()) return <main className="p-8 text-white">Supabase not configured.</main>;
  const [partners, deals, fresh] = await Promise.all([listSplitPartners(), listDeals(), countUnassignedFresh()]);
  const stats = await Promise.all(partners.map((p) => getPartnerStats(p.id)));
  const nameById = new Map(partners.map((p) => [p.id, p.name]));

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5">
          <Link href="/dashboard/money" className="text-sm text-slate-400 hover:text-white">
            ← Call sheet
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Partners</h1>
          <p className="text-sm text-slate-400">
            {fresh} fresh approved leads nobody has claimed · care plan {CARE_PLAN.price} · partners sign in at
            bluejayportfolio.com/partners/login
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-4">
        {partners.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-slate-300">
            No split partners yet. Ask Claude to add one (name, email, phone, split).
          </div>
        ) : (
          partners.map((p, i) => {
            const s = stats[i];
            return (
              <div key={p.id} className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">{p.name}</div>
                    <div className="text-xs text-slate-400">
                      {p.email} · code <b>{p.code}</b> · {p.split_pct}% of sales
                      {p.recurring_pct ? ` · ${p.recurring_pct}% of care plan for ${p.recurring_months ?? 12} months` : ""}
                      {p.agreement_accepted_at ? " · terms accepted" : " · hasn't accepted terms yet"}
                      {p.w9_received_at ? " · W-9 in" : " · no W-9 yet"}
                    </div>
                  </div>
                  <AssignControls partnerId={p.id} />
                </div>
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-7 gap-2 text-center text-sm">
                  {[
                    ["On list", s.assigned],
                    ["Calls today", s.callsToday],
                    ["All calls", s.callsAll],
                    ["Talked", s.talked],
                    ["YES", s.yeses],
                    ["Owed", money(s.owedCents)],
                    ["Paid out", money(s.paidOutCents)],
                  ].map(([label, n]) => (
                    <div key={label as string} className="rounded-lg bg-white/5 px-2 py-2">
                      <div className="font-bold">{n}</div>
                      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}

        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <h2 className="font-semibold">Deals</h2>
          <p className="text-xs text-slate-400">
            Set the price when you quote it. Mark Paid when the client pays: the partner&apos;s share becomes owed.
            Mark Payout sent after you Venmo or Zelle them.
          </p>
          {deals.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No YES yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {deals.map((d) => (
                <DealRow key={d.id} deal={d} partnerName={nameById.get(d.partner_id) || "?"} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
