"use client";

import { useEffect, useState } from "react";

function cookie(name: string) {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

export default function LocalForm({ trades }: { trades: Array<{ key: string; label: string }> }) {
  const [f, setF] = useState({ ownerName: "", businessName: "", trade: "", town: "", phone: "", email: "", website: "", notes: "", company_url: "" });
  const [utm, setUtm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const u: Record<string, string> = {};
    sp.forEach((v, k) => {
      if (/^utm_|^fbclid$|^gclid$/.test(k)) u[k] = v;
    });
    setUtm(u);
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((cur) => ({ ...cur, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const eventId = `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const fbclid = utm.fbclid;
    const fbc = cookie("_fbc") || (fbclid ? `fb.1.${Date.now()}.${fbclid}` : "");
    try {
      const res = await fetch("/api/local-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, utm, fbc, fbp: cookie("_fbp"), eventId, pageUrl: window.location.href }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Something went wrong");
      const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
      try {
        fbq?.("track", "Lead", { content_name: "local-site-built-first" }, { eventID: eventId });
      } catch {}
      setDone(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
        <h2 className="text-2xl font-bold">Got it. I&apos;ll call you in a few minutes.</h2>
        <p className="mt-3 text-slate-200">
          It&apos;ll be from a Washington number. If you miss me, I&apos;ll leave a message and try again. Have a few photos
          of your work handy if you can, they make the site.
        </p>
        <p className="mt-3 text-slate-300">Ben</p>
      </div>
    );
  }

  const input = "w-full rounded-lg bg-slate-900 px-3 py-2.5 outline-none ring-1 ring-white/15 focus:ring-sky-400";
  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 space-y-3">
      <h2 className="text-xl font-semibold">Tell me about your business</h2>
      <p className="text-sm text-slate-400">Takes 30 seconds. I call you back, usually within minutes.</p>
      <input required placeholder="Your name" value={f.ownerName} onChange={set("ownerName")} className={input} autoComplete="name" />
      <input required placeholder="Business name" value={f.businessName} onChange={set("businessName")} className={input} autoComplete="organization" />
      <div className="grid grid-cols-2 gap-3">
        <select required value={f.trade} onChange={set("trade")} className={input}>
          <option value="">What do you do?</option>
          {trades.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
        <input required placeholder="Town" value={f.town} onChange={set("town")} className={input} autoComplete="address-level2" />
      </div>
      <input required type="tel" placeholder="Best phone" value={f.phone} onChange={set("phone")} className={input} autoComplete="tel" />
      <input type="email" placeholder="Email (optional)" value={f.email} onChange={set("email")} className={input} autoComplete="email" />
      <input placeholder="Current website, if you have one" value={f.website} onChange={set("website")} className={input} />
      <textarea placeholder="Anything I should know? (optional)" rows={3} value={f.notes} onChange={set("notes")} className={input} />
      <input tabIndex={-1} autoComplete="off" value={f.company_url} onChange={set("company_url")} className="hidden" aria-hidden />
      <button disabled={busy} className="w-full rounded-lg bg-sky-500 py-3 text-lg font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-60">
        {busy ? "Sending..." : "Build mine first"}
      </button>
      {err ? <p className="text-sm text-rose-300">{err}</p> : null}
      <p className="text-xs text-slate-500">
        By sending this you&apos;re asking Ben to call you about a website. No spam, no list selling.
      </p>
    </form>
  );
}
