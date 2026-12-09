/**
 * /partners/calls — a split partner's call sheet (David, 2026-12-08).
 *
 * Only shows money-maker leads Ben approved AND assigned to this partner,
 * with the scripts rewritten so the partner introduces himself. Every
 * call gets logged; YES emails Ben right away and starts a deal row.
 * Nothing on this page calls, texts or emails anyone by itself.
 */

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentPartner } from "@/lib/partner-auth";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  isSplitPartner,
  getPartnerSheet,
  getPartnerStats,
  getUpcomingCallbacks,
  listDeals,
  WANTS,
  CARE_PLAN,
} from "@/lib/money-maker/partner";
import { SERVICES } from "@/components/home/offer";
import PartnerCallCard from "./PartnerCallCard";
import ScriptPanel from "@/app/dashboard/money/ScriptPanel";
import { AcceptTerms, SignOut } from "./PartnerActions";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Your calls",
  robots: { index: false, follow: false },
};

const money = (cents: number) =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

const DEAL_STATUS: Record<string, string> = {
  yes: "YES logged, Ben is on it",
  building: "Ben is building it",
  preview: "Preview sent to them",
  paid: "Client paid",
  lost: "Didn't go through",
};

export default async function PartnerCallsPage() {
  if (!isSupabaseConfigured()) return <main className="p-8 text-white">Database unavailable.</main>;
  const partner = await getCurrentPartner();
  if (!partner) redirect("/partners/login");
  if (!isSplitPartner(partner)) redirect("/partners/work");

  const first = partner.name.trim().split(/\s+/)[0];
  const split = partner.split_pct ?? 50;
  const recurring = partner.recurring_pct;
  const months = partner.recurring_months;

  const terms = (
    <ul className="mt-3 space-y-2 list-disc pl-5 text-[15px] leading-relaxed">
      <li>You call the businesses on this page. Ben builds what they buy.</li>
      <li>
        You get <b>{split}%</b> of the first sale. A {SERVICES.find((s) => s.id === "website")?.price || "$997"} website
        means about <b>{money(99700 * (split / 100))}</b> to you.
      </li>
      {recurring ? (
        <li>
          If they take the {CARE_PLAN.price} care plan, you get <b>{recurring}%</b> of it
          {months ? ` for ${months} months` : ""} while they stay.
        </li>
      ) : null}
      <li>You get paid after the client pays Ben, by Venmo or Zelle within 7 days.</li>
      <li>The leads on this page are yours. Ben won&apos;t call them while they&apos;re here.</li>
      <li>
        Dial them yourself, between 8 AM and 8 PM. Say your name and that you&apos;re with BlueJays in the first few
        seconds. No auto-dialers and no recorded messages.
      </li>
      <li>If anyone says stop, tap Do not call. Nobody calls them again.</li>
      <li>No contract. Either of you can stop anytime, and every YES you already logged still pays out.</li>
      <li>Ben needs your W-9 before the first payout.</li>
    </ul>
  );

  if (!partner.agreement_accepted_at) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <section className="mx-auto max-w-2xl px-4 sm:px-6 py-10">
          <h1 className="text-2xl font-bold">Welcome, {first}</h1>
          <p className="mt-2 text-slate-300">Here&apos;s the deal you and Ben talked about. Read it once, then you&apos;re in.</p>
          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-5">{terms}</div>
          <AcceptTerms />
        </section>
      </main>
    );
  }

  const [leads, stats, upcoming, deals] = await Promise.all([
    getPartnerSheet(partner),
    getPartnerStats(partner.id),
    getUpcomingCallbacks(partner.id),
    listDeals(partner.id),
  ]);
  const today = new Date().toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const needsW9 = !partner.w9_received_at;

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-400">BlueJays · {first}&apos;s calls</div>
            <SignOut />
          </div>
          <h1 className="mt-2 text-2xl font-bold">Today&apos;s calls</h1>
          <p className="text-sm text-slate-400">
            {today} · {leads.length} due now · {stats.assigned} on your list
          </p>
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            {[
              ["Calls today", String(stats.callsToday)],
              ["All calls", String(stats.callsAll)],
              ["Talked", String(stats.talked)],
              ["YES", String(stats.yeses)],
              ["Coming", money(stats.pendingCents)],
              ["Earned", money(stats.owedCents + stats.paidOutCents)],
            ].map(([label, n]) => (
              <div key={label} className="rounded-lg bg-white/5 px-2 py-2">
                <div className="text-xl font-bold">{n}</div>
                <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-3">
        {needsW9 ? (
          <Link
            href={`/partners/${partner.code}/w9`}
            className="block rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 font-semibold text-amber-100 hover:bg-amber-400/15"
          >
            Upload your W-9 so Ben can pay you →
          </Link>
        ) : null}

        <ScriptPanel me={first} partner phone={partner.phone || undefined} />

        <details className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold text-sky-300">How to win these calls (read once)</summary>
          <ul className="mt-3 space-y-1.5 list-disc pl-5">
            <li>Lead with the one thing we noticed about their business. Specific beats polished.</li>
            <li>The script is a guide. Say it in your own words.</li>
            <li>Give the free audit first, no strings. The only ask on a first call is &quot;want me to send it?&quot;</li>
            <li>They see their site finished before they pay anything. That&apos;s the easiest yes there is.</li>
            <li>Leave voicemails yourself, live. Recorded or AI voicemails are illegal for sales calls in WA.</li>
            <li>&quot;Not now&quot; is fine. It comes back in about three months.</li>
            <li>When they say yes, tap YES and fill in what they want. Ben gets it right away and takes it from there.</li>
          </ul>
        </details>

        <details className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold">Prices to quote</summary>
          <ul className="mt-3 space-y-1.5">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <b>{s.name}</b>: {s.price} <span className="text-slate-400">({s.priceNote})</span>
              </li>
            ))}
            <li>
              <b>Monthly care plan</b>: {CARE_PLAN.price} <span className="text-slate-400">({CARE_PLAN.note})</span>
            </li>
          </ul>
        </details>

        <details className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold">Our deal</summary>
          {terms}
        </details>

        {deals.length ? (
          <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm">
            <div className="font-semibold text-emerald-200">Your YES list</div>
            <ul className="mt-2 divide-y divide-white/5">
              {deals.map((d) => (
                <li key={d.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span>
                    {d.business_name}{" "}
                    <span className="text-slate-400">
                      · {d.wants.map((w) => WANTS.find((x) => x.key === w)?.label || w).join(", ")}
                    </span>
                  </span>
                  <span className="text-slate-300">
                    {DEAL_STATUS[d.status] || d.status}
                    {d.partner_share_cents
                      ? ` · ${money(d.partner_share_cents)} ${d.payout_status === "paid" ? "paid to you" : "owed to you"}`
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {upcoming.length ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm">
            <div className="font-semibold">Coming up</div>
            <ul className="mt-2 space-y-1 text-slate-300">
              {upcoming.map((u) => (
                <li key={u.id}>
                  {u.next_call_at
                    ? new Date(u.next_call_at).toLocaleString("en-US", {
                        timeZone: "America/Los_Angeles",
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })
                    : ""}{" "}
                  · {u.business_name} ({u.town})
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {leads.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
            {stats.assigned === 0
              ? "Ben hasn't handed you any businesses yet. Text him and he'll load your list."
              : "Nothing due right now. Callbacks and retries show up here on the day they're due."}
          </div>
        ) : (
          leads.map((lead, i) => (
            <PartnerCallCard
              key={lead.id}
              index={i + 1}
              lead={lead}
              partnerFirst={first}
              partnerPhone={partner.phone || ""}
            />
          ))
        )}
      </section>
    </main>
  );
}
