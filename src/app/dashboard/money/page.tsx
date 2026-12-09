/**
 * /dashboard/money — Ben's daily call sheet.
 *
 * Every card is a local business with a weak, broken or missing website,
 * one specific thing Ben noticed, a free give-first offer, a 20-second
 * opener and a live voicemail script. Ben dials himself (tap the number),
 * then logs what happened. Nothing on this page calls or emails anyone.
 */

import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCallSheet, getStats, fillEmail } from "@/lib/money-maker/sheet";
import { BEN } from "@/lib/money-maker/config";
import CallCard from "./CallCard";
import ScriptPanel from "./ScriptPanel";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Call sheet | BlueJays",
  robots: { index: false, follow: false },
};

export default async function MoneyPage() {
  if (!isSupabaseConfigured()) {
    return <main className="p-8 text-white">Supabase not configured.</main>;
  }
  const [leads, stats] = await Promise.all([getCallSheet(), getStats()]);
  const today = new Date().toLocaleDateString("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5">
          <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white">
            ← Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Today&apos;s calls</h1>
          <p className="text-sm text-slate-400">
            {today} · {leads.length} on the sheet · you dial, it remembers{" "}·{" "}
            <Link href="/dashboard/money/partners" className="underline hover:text-white">
              Partners
            </Link>
          </p>
          <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
            {[
              ["Calls today", stats.callsToday],
              ["Talked", stats.talkedToday],
              ["Warm", stats.interested],
              ["Booked", stats.booked],
              ["Won", stats.won],
              ["Fresh leads", stats.ready],
            ].map(([label, n]) => (
              <div key={label as string} className="rounded-lg bg-white/5 px-2 py-2">
                <div className="text-xl font-bold">{n}</div>
                <div className="text-[11px] uppercase tracking-wide text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-6 space-y-3">
        {stats.toReview > 0 ? (
          <Link
            href="/dashboard/review"
            className="block rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 font-semibold text-amber-100 hover:bg-amber-400/15"
          >
            {stats.toReview} new {stats.toReview === 1 ? "business is" : "businesses are"} waiting for your OK before anyone calls or emails them →
          </Link>
        ) : null}
        <ScriptPanel me="Ben" partner={false} phone={BEN.phone || undefined} />
        <details className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-4 text-sm text-slate-300">
          <summary className="cursor-pointer font-semibold text-sky-300">How to win these calls (read once)</summary>
          <ul className="mt-3 space-y-1.5 list-disc pl-5">
            <li>Lead with the one thing you noticed. Specific beats polished.</li>
            <li>Say you&apos;re in {BEN.town}. Local is the whole edge over the agencies that call them every week.</li>
            <li>Give the free thing first, no strings. Ask nothing on the first call except &quot;want me to send it?&quot;</li>
            <li>Get their email or cell for the audit, then send it from your own Gmail with the button. Real sender, real reply.</li>
            <li>Leave voicemails yourself, live. Recorded or AI voicemails are illegal for sales calls in WA.</li>
            <li>&quot;Not now&quot; is fine. It comes back in about three months, and you&apos;ll be the guy who was nice about it.</li>
          </ul>
        </details>

        {leads.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
            Nothing due right now. New leads are built every weekday morning and wait on the review page for your OK.
          </div>
        ) : (
          leads.map((lead, i) => (
            <CallCard key={lead.id} index={i + 1} lead={lead} email={fillEmail(lead)} benPhone={BEN.phone} />
          ))
        )}
      </section>
    </main>
  );
}
