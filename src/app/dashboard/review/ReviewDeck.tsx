"use client";

/**
 * One card at a time, fastest possible decisions.
 * Keys: A or → approve · V or ← veto · H hold (vehicles, replies) · S skip · U undo · 1/2/3 switch tabs.
 * Decisions save instantly (optimistic) and revert with a message if the save fails.
 */

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BusinessCard, ReplyCard, ReviewCard, VehicleCard } from "@/lib/money-maker/review";

type Tab = "businesses" | "vehicles" | "replies";
const TAB_OF: Record<ReviewCard["kind"], Tab> = { business: "businesses", vehicle: "vehicles", reply: "replies" };
type Decision = "approved" | "vetoed" | "held" | "pending";
type HistoryItem = { card: ReviewCard; prev: string; next: Decision };

const LABEL: Record<string, string> = {
  approved: "Approved",
  vetoed: "Vetoed",
  held: "On hold",
  pending: "Waiting",
  sent: "Sent",
  replied: "Replied",
  deal: "Deal",
  dead: "Dead",
};

async function save(card: ReviewCard, decision: Decision, pitch?: string) {
  const res = await fetch("/api/money-maker/decide", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: card.kind, id: card.id, decision, pitch }),
  });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error || `Save failed (${res.status})`);
  }
}

function money(n: number | null) {
  return n == null ? "" : `$${n.toLocaleString()}`;
}

function drive(min: number | null) {
  if (min == null) return "";
  return min >= 60 ? `${Math.floor(min / 60)} hr ${min % 60} min` : `${min} min`;
}

export default function ReviewDeck({
  businesses,
  vehicles,
  replies,
  initialTab,
}: {
  businesses: BusinessCard[];
  vehicles: VehicleCard[];
  replies: ReplyCard[];
  initialTab: Tab;
}) {
  const [status, setStatus] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const c of [...businesses, ...vehicles, ...replies]) m[`${c.kind}:${c.id}`] = c.status;
    return m;
  });
  const [pitches, setPitches] = useState<Record<string, string>>(() =>
    Object.fromEntries([
      ...vehicles.map((v) => [`vehicle:${v.id}`, v.pitch || ""]),
      ...replies.map((r) => [`reply:${r.id}`, r.draft || ""]),
    ]),
  );
  const [skipped, setSkipped] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>(() => {
    // Land on the asked-for tab, or the first one that has something waiting.
    const has: Record<Tab, boolean> = {
      businesses: businesses.some((b) => b.status === "pending"),
      vehicles: vehicles.some((v) => v.status === "pending"),
      replies: replies.some((r) => r.status === "pending"),
    };
    if (has[initialTab]) return initialTab;
    return (["replies", "businesses", "vehicles"] as Tab[]).find((t) => has[t]) || initialTab;
  });
  const [showDecided, setShowDecided] = useState(false);
  const editing = useRef(false);

  const key = (c: ReviewCard) => `${c.kind}:${c.id}`;
  const statusOf = useCallback((c: ReviewCard) => status[key(c)] ?? c.status, [status]);

  const list: ReviewCard[] = tab === "businesses" ? businesses : tab === "vehicles" ? vehicles : replies;
  const pending = useMemo(() => {
    const p = list.filter((c) => statusOf(c) === "pending");
    // Skipped cards go to the back of the line.
    return [...p.filter((c) => !skipped.includes(key(c))), ...p.filter((c) => skipped.includes(key(c)))];
  }, [list, statusOf, skipped]);
  const decided = list.filter((c) => statusOf(c) !== "pending");
  const current = pending[0];

  const pendingB = businesses.filter((c) => statusOf(c) === "pending").length;
  const pendingV = vehicles.filter((c) => statusOf(c) === "pending").length;
  const pendingR = replies.filter((c) => statusOf(c) === "pending").length;
  const total = list.length;
  const done = total - pending.length;

  const apply = useCallback(
    async (card: ReviewCard, next: Decision, opts: { record?: boolean } = {}) => {
      const k = key(card);
      const prev = status[k] ?? card.status;
      if (prev === next) return;
      setError(null);
      setStatus((s) => ({ ...s, [k]: next }));
      if (opts.record !== false) setHistory((h) => [...h.slice(-49), { card, prev, next }]);
      setSkipped((s) => s.filter((x) => x !== k));
      setFlash(`${card.title}: ${LABEL[next]}`);
      try {
        await save(card, next, card.kind === "business" ? undefined : pitches[k]);
      } catch (e) {
        setStatus((s) => ({ ...s, [k]: prev }));
        setError(`${card.title} did not save: ${(e as Error).message}. It's back in the queue.`);
      }
    },
    [status, pitches],
  );

  const undo = useCallback(() => {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    if (TAB_OF[last.card.kind] !== tab) setTab(TAB_OF[last.card.kind]);
    void apply(last.card, last.prev as Decision, { record: false });
  }, [history, apply, tab]);

  const skip = useCallback(() => {
    if (!current || pending.length < 2) return;
    setSkipped((s) => [...s.filter((x) => x !== key(current)), key(current)]);
  }, [current, pending.length]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 1800);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (editing.current || e.metaKey || e.altKey) return;
      if (e.ctrlKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }
      if (e.ctrlKey) return;
      const k = e.key.toLowerCase();
      if (k === "1") return setTab("businesses");
      if (k === "2") return setTab("vehicles");
      if (k === "3") return setTab("replies");
      if (k === "u") return undo();
      if (!current) return;
      if (k === "a" || e.key === "ArrowRight") {
        e.preventDefault();
        void apply(current, "approved");
      } else if (k === "v" || e.key === "ArrowLeft") {
        e.preventDefault();
        void apply(current, "vetoed");
      } else if (k === "h" && current.kind !== "business") {
        void apply(current, "held");
      } else if (k === "s" || e.key === "ArrowDown") {
        e.preventDefault();
        skip();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, apply, undo, skip]);

  return (
    <main className="min-h-screen bg-slate-950 pb-40 text-white">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Daily review</h1>
            <Link href="/dashboard/money" className="text-sm text-sky-300 hover:text-white">
              Today&apos;s calls →
            </Link>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">Nobody is called, emailed or messaged until you approve them here.</p>
          <div className="mt-3 grid grid-cols-3 gap-2" role="tablist">
            {(
              [
                ["businesses", "Businesses", pendingB],
                ["vehicles", "Vehicles", pendingV],
                ["replies", "Replies", pendingR],
              ] as const
            ).map(([id, label, n]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  tab === id ? "bg-white text-slate-950" : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {label}{" "}
                <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${n ? "bg-amber-400 text-slate-950" : "bg-white/10"}`}>
                  {n}
                </span>
              </button>
            ))}
          </div>
          {total ? (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" aria-label={`${done} of ${total} decided`}>
              <div className="h-full bg-sky-400 transition-all" style={{ width: `${(done / total) * 100}%` }} />
            </div>
          ) : null}
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-4 py-5">
        {error ? (
          <div className="mb-3 rounded-lg bg-rose-500/15 px-3 py-2 text-sm text-rose-200" role="alert">
            {error}
          </div>
        ) : null}

        {current ? (
          <>
            <div className="mb-2 text-xs text-slate-400">
              {pending.length} waiting ·{" "}
              {tab === "businesses"
                ? "a call from you, then an email only if you OK it"
                : tab === "vehicles"
                  ? "a trade message, sent only when you tell Claude"
                  : "your next message in a conversation, sent only when you tell Claude"}
            </div>
            {current.kind === "business" ? (
              <BusinessView c={current} />
            ) : current.kind === "vehicle" ? (
              <VehicleView
                c={current}
                pitch={pitches[key(current)] ?? ""}
                onPitch={(v) => setPitches((p) => ({ ...p, [key(current)]: v }))}
                onFocus={(f) => (editing.current = f)}
              />
            ) : (
              <ReplyView
                c={current}
                draft={pitches[key(current)] ?? ""}
                onDraft={(v) => setPitches((p) => ({ ...p, [key(current)]: v }))}
                onFocus={(f) => (editing.current = f)}
              />
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-6 text-center">
            <div className="text-lg font-semibold">All caught up on {tab}.</div>
            {tab === "businesses" ? (
              <p className="mt-2 text-sm text-slate-300">
                Approved businesses are on your call sheet.{" "}
                <Link href="/dashboard/money" className="text-sky-300 underline">
                  Start calling
                </Link>
                {pendingV ? (
                  <>
                    {" "}
                    or{" "}
                    <button onClick={() => setTab("vehicles")} className="text-sky-300 underline">
                      review {pendingV} vehicle{pendingV === 1 ? "" : "s"}
                    </button>
                  </>
                ) : null}
                .
              </p>
            ) : tab === "replies" ? (
              <p className="mt-2 text-sm text-slate-300">
                When a seller answers with anything but a clear no, Claude drafts your next message here. Clear no&apos;s get your
                thank-you automatically. Approved replies go out when you tell Claude &quot;send approved pitches&quot;.{" "}
                <Link href="/dashboard/money" className="text-sky-300 underline">
                  Next: today&apos;s calls
                </Link>
              </p>
            ) : (
              <p className="mt-2 text-sm text-slate-300">
                Approved pitches go out only when you tell Claude &quot;send approved pitches&quot;.
                {pendingB ? (
                  <>
                    {" "}
                    <button onClick={() => setTab("businesses")} className="text-sky-300 underline">
                      Review {pendingB} business{pendingB === 1 ? "" : "es"}
                    </button>
                  </>
                ) : null}
              </p>
            )}
          </div>
        )}

        {decided.length ? (
          <div className="mt-8">
            <button onClick={() => setShowDecided((s) => !s)} className="text-sm text-slate-300 underline">
              {showDecided ? "Hide" : "Show"} decided ({decided.length})
            </button>
            {showDecided ? (
              <ul className="mt-3 space-y-2">
                {decided.map((c) => {
                  const s = statusOf(c);
                  const locked = !["approved", "vetoed", "held"].includes(s);
                  return (
                    <li key={key(c)} className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.04] px-3 py-2 text-sm">
                      <span className="min-w-0 truncate">
                        <span className={s === "vetoed" ? "line-through opacity-60" : ""}>{c.title}</span>
                        <span className="ml-2 text-xs text-slate-400">{LABEL[s] || s}</span>
                      </span>
                      {locked ? null : (
                        <button onClick={() => void apply(c, "pending")} className="shrink-0 rounded bg-white/10 px-2 py-1 text-xs hover:bg-white/20">
                          Change
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        ) : null}

        <p className="mt-8 hidden text-xs text-slate-500 sm:block">
          Keys: A or → approve · V or ← veto · {tab !== "businesses" ? "H hold · " : ""}S skip · U undo · 1 / 2 / 3 switch tabs
        </p>
      </section>

      {/* Thumb bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-slate-950/95 backdrop-blur">
        <div className="mx-auto max-w-2xl px-4 py-3">
          {flash ? <div className="mb-2 text-center text-xs text-emerald-300">{flash}</div> : null}
          <div className={`grid gap-2 ${tab !== "businesses" ? "grid-cols-3" : "grid-cols-2"}`}>
            <button
              disabled={!current}
              onClick={() => current && void apply(current, "vetoed")}
              className="rounded-xl bg-rose-500/20 py-3.5 text-base font-bold text-rose-100 hover:bg-rose-500/30 disabled:opacity-30"
            >
              Veto
            </button>
            {tab !== "businesses" ? (
              <button
                disabled={!current}
                onClick={() => current && void apply(current, "held")}
                className="rounded-xl bg-white/10 py-3.5 text-base font-bold hover:bg-white/20 disabled:opacity-30"
              >
                Hold
              </button>
            ) : null}
            <button
              disabled={!current}
              onClick={() => current && void apply(current, "approved")}
              className="rounded-xl bg-emerald-500 py-3.5 text-base font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-30"
            >
              Approve
            </button>
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-400">
            <button onClick={undo} disabled={!history.length} className="underline disabled:no-underline disabled:opacity-40">
              Undo
            </button>
            <button onClick={skip} disabled={!current || pending.length < 2} className="underline disabled:no-underline disabled:opacity-40">
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

function BusinessView({ c }: { c: BusinessCard }) {
  const neighbor = /quilcene|brinnon/i.test(c.subtitle);
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <h2 className="text-2xl font-bold leading-tight">{c.title}</h2>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-400">
        <span>{c.subtitle}</span>
        {c.rating ? (
          <span>
            ★ {c.rating} ({c.reviews ?? 0})
          </span>
        ) : null}
        <span>{c.siteState}</span>
        <span>{c.hasEmail ? "has email" : "phone only"}</span>
      </div>
      {neighbor ? (
        <p className="mt-3 rounded-lg bg-sky-400/10 px-3 py-2 text-sm text-sky-100">
          Your neighbor. Veto if you&apos;d rather keep this one personal or off the list.
        </p>
      ) : null}
      {(c.reviews ?? 0) > 300 ? (
        <p className="mt-3 rounded-lg bg-white/5 px-3 py-2 text-sm text-slate-300">
          Big shop ({c.reviews} reviews). Less likely to switch; fine to veto if you want a tighter list.
        </p>
      ) : null}
      {c.hook ? (
        <div className="mt-4">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">What you&apos;d open with</div>
          <p className="mt-1 text-[16px] leading-relaxed text-amber-100">{c.hook}</p>
        </div>
      ) : null}
      {c.giveFirst ? (
        <div className="mt-4">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">Free, no strings</div>
          <p className="mt-1 text-[15px] leading-relaxed">{c.giveFirst}</p>
        </div>
      ) : null}
      {c.opener ? (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-slate-300">The full opener</summary>
          <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 leading-relaxed">{c.opener}</p>
        </details>
      ) : null}
      {c.links.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {c.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener" className="rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
              {l.label}
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}

function VehicleView({
  c,
  pitch,
  onPitch,
  onFocus,
}: {
  c: VehicleCard;
  pitch: string;
  onPitch: (v: string) => void;
  onFocus: (f: boolean) => void;
}) {
  const grade = (c.why || "").match(/^(STEAL|GOOD|FAIR|HIGH)\b/)?.[1];
  const gradeTone =
    grade === "STEAL" ? "bg-emerald-400 text-slate-950" : grade === "GOOD" ? "bg-sky-400 text-slate-950" : grade === "HIGH" ? "bg-rose-400 text-slate-950" : "bg-white/15";
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-2xl font-bold leading-tight">{c.title}</h2>
        <div className="shrink-0 text-right">
          <div className="text-2xl font-bold">{money(c.price)}</div>
          {grade ? <span className={`rounded px-1.5 py-0.5 text-xs font-bold ${gradeTone}`}>{grade}</span> : null}
        </div>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-400">
        {c.place ? <span>{c.place}</span> : null}
        {c.driveMin != null ? <span>{drive(c.driveMin)} away</span> : null}
        {c.source ? <span className="capitalize">{c.source}</span> : null}
        {c.vehicleKind ? <span>{c.vehicleKind}</span> : null}
      </div>
      {c.why ? (
        <div className="mt-4">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">Is it a good deal</div>
          <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed">{c.why.replace(/^(STEAL|GOOD|FAIR|HIGH)\.\s*/, "")}</p>
        </div>
      ) : null}
      <div className="mt-4">
        <label className="text-[11px] uppercase tracking-wide text-slate-400" htmlFor={`pitch-${c.id}`}>
          Message to the seller (edit before you approve)
        </label>
        <textarea
          id={`pitch-${c.id}`}
          value={pitch}
          onChange={(e) => onPitch(e.target.value)}
          onFocus={() => onFocus(true)}
          onBlur={() => onFocus(false)}
          rows={6}
          className="mt-1 w-full rounded-lg bg-slate-900 px-3 py-2 text-[15px] leading-relaxed outline-none ring-1 ring-white/10 focus:ring-sky-400"
        />
      </div>
      {c.url ? (
        <a href={c.url} target="_blank" rel="noopener" className="mt-3 inline-block rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
          Open the listing
        </a>
      ) : null}
    </article>
  );
}

function ReplyView({
  c,
  draft,
  onDraft,
  onFocus,
}: {
  c: ReplyCard;
  draft: string;
  onDraft: (v: string) => void;
  onFocus: (f: boolean) => void;
}) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
      <h2 className="text-2xl font-bold leading-tight">{c.title}</h2>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-slate-400">
        {c.source ? <span className="capitalize">{c.source}</span> : null}
        <span>
          {c.thread.length} message{c.thread.length === 1 ? "" : "s"} so far
        </span>
      </div>
      {c.note ? (
        <div className="mt-4">
          <div className="text-[11px] uppercase tracking-wide text-slate-400">Claude&apos;s read (only you see this)</div>
          <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed">{c.note}</p>
        </div>
      ) : null}
      <div className="mt-4">
        <div className="text-[11px] uppercase tracking-wide text-slate-400">The conversation</div>
        <ol className="mt-2 space-y-2">
          {c.thread.map((m, i) => (
            <li key={i} className={`flex ${m.from === "ben" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-[14px] leading-relaxed ${
                  m.from === "ben" ? "bg-sky-500/25 text-sky-50" : "bg-white/10 text-slate-100"
                }`}
              >
                <div className="mb-0.5 text-[10px] uppercase tracking-wide opacity-60">{m.from === "ben" ? "You" : "Seller"}</div>
                {m.text}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-4">
        <label className="text-[11px] uppercase tracking-wide text-slate-400" htmlFor={`reply-${c.id}`}>
          Your next message (edit before you approve)
        </label>
        <textarea
          id={`reply-${c.id}`}
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onFocus={() => onFocus(true)}
          onBlur={() => onFocus(false)}
          rows={5}
          className="mt-1 w-full rounded-lg bg-slate-900 px-3 py-2 text-[15px] leading-relaxed outline-none ring-1 ring-white/10 focus:ring-sky-400"
        />
      </div>
      {c.url ? (
        <a href={c.url} target="_blank" rel="noopener" className="mt-3 inline-block rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">
          Open the listing
        </a>
      ) : null}
    </article>
  );
}
