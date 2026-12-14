"use client";

/**
 * /alerts: lead-alert texts opt-in for BlueJays CLIENTS (business owners).
 *
 * This page is the public proof of opt-in for the Twilio A2P campaign
 * ("Account Notification": texts only to the owner whose website got a
 * request). Rules that keep it approvable:
 *   - The consent box is UNCHECKED by default and required to submit.
 *   - The label is ALERT_SMS_CONSENT word for word (stored with the record).
 *   - Privacy + Terms are linked right under the box.
 *   - Signing up is never a condition of buying anything.
 */

import { useState } from "react";
import Link from "next/link";
import { ALERT_SMS_CONSENT } from "@/lib/alert-sms-consent";

export default function AlertsOptInPage() {
  const [business, setBusiness] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agree) {
      setError("Tick the box to sign up for texts.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/alerts-opt-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business, name, phone, website, agree: true }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) throw new Error(j.error || "That didn't save. Try again.");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "w-full h-12 px-4 rounded-xl bg-white/[0.04] border border-white/[0.1] text-white placeholder:text-white/30 focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 focus:outline-none text-[16px]";

  return (
    <main className="min-h-screen bg-[#050a14] text-white">
      <div className="relative mx-auto max-w-lg px-5 py-12 md:py-16">
        <Link href="/" className="mb-8 inline-flex items-center gap-2.5">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-500 to-blue-600" />
          <span className="text-xl font-bold">BlueJays</span>
        </Link>

        {done ? (
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6">
            <h1 className="text-2xl font-bold">You&apos;re signed up.</h1>
            <p className="mt-3 leading-relaxed text-white/65">
              You&apos;ll get a confirmation text, then a text each time a customer sends a request through your
              website. Reply STOP any time to turn them off, or HELP for help.
            </p>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold leading-tight">Get a text when a customer reaches out</h1>
            <p className="mt-3 leading-relaxed text-white/60">
              For BlueJays clients. When someone sends a request through your website, we text you their name and
              what they need, so you can call them back fast. The full details still come by email.
            </p>
            <ul className="mt-5 space-y-1.5 text-sm text-white/55">
              <li>• Only you get these texts. We never text your customers.</li>
              <li>• No marketing. Just alerts about requests on your site.</li>
              <li>• Free and optional. Reply STOP any time.</li>
            </ul>

            <form onSubmit={submit} className="mt-8 space-y-4">
              <div>
                <label htmlFor="business" className="mb-1.5 block text-sm font-medium text-white/75">Business name</label>
                <input id="business" required value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="GHN Repair LLC" className={inputCls} />
              </div>
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-white/75">Your name</label>
                <input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="First and last" className={inputCls} />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-white/75">Mobile number</label>
                <input id="phone" required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(620) 555-1234" className={inputCls} />
              </div>
              {/* Honeypot: hidden from people, bots fill it. */}
              <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded border-white/20 bg-white/5 text-sky-500"
                />
                <span className="text-sm leading-relaxed text-white/75">{ALERT_SMS_CONSENT}</span>
              </label>
              <p className="text-xs text-white/45">
                See our <a href="/privacy" className="text-sky-400 underline hover:text-sky-300">Privacy Policy</a> and{" "}
                <a href="/terms" className="text-sky-400 underline hover:text-sky-300">Terms</a>. We never share or sell
                your mobile number or consent.
              </p>

              {error ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-center text-sm text-red-400">{error}</div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 font-bold text-white disabled:opacity-50"
              >
                {loading ? "Saving…" : "Text me my leads"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-white/35">
              BlueJay Business Solutions LLC · Questions: ben@bluejayportfolio.com
            </p>
          </>
        )}
      </div>
    </main>
  );
}
