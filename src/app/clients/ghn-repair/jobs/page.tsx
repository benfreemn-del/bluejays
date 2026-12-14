"use client";

/**
 * Dalton's job board (ghnrepair.com/jobs). Built for his phone: ~100 calls
 * and 80 texts a day, so the whole point is one list he can trust.
 *
 *   To schedule → every web request + anything he adds from a call/text.
 *                 Emergencies (down in the field) float to the top.
 *   Schedule    → booked jobs grouped by day, with the hours each day holds.
 *   Done        → the last 30 days.
 *
 * Scheduling a job gives him: an "Add to Google Calendar" button (puts it
 * on his calendar in one tap), a pre-written confirmation text he sends
 * from his own phone, and an optional confirmation email to the customer.
 *
 * Access: the link Ben sends has ?k=<key>; we keep the key on this phone
 * and strip it from the address bar.
 *
 * Preview: /jobs?demo=1 runs the same board on sample jobs that live only
 * in the browser (no key, nothing saved, no emails), so Ben can show
 * Dalton the design without handing out the real link.
 */

import { useCallback, useEffect, useMemo, useState } from "react";

type Job = {
  id: string;
  created_at: string;
  source: string;
  status: "new" | "scheduled" | "done" | "cancelled";
  priority: string | null;
  customer_name: string;
  phone: string | null;
  email: string | null;
  town: string | null;
  machine: string | null;
  issue: string | null;
  preferred: string | null;
  maps_link: string | null;
  scheduled_at: string | null;
  est_hours: number | null;
  notes: string | null;
};

const TZ = "America/Denver";
const STORE = "ghn-jobs-key";
const PRIORITIES = ["Down in the field", "Running, but not right", "Schedule it", "Inspection"];
const TIMES = Array.from({ length: 22 }, (_, i) => {
  const h = 7 + Math.floor(i / 2);
  const m = i % 2 ? "30" : "00";
  return `${String(h).padStart(2, "0")}:${m}`;
}); // 07:00 … 17:30

const DEMO = "__demo__";
let demoStore: Job[] | null = null;
function demoJobs(): Job[] {
  if (demoStore) return demoStore;
  const now = Date.now();
  const hrsAgo = (h: number) => new Date(now - h * 3600_000).toISOString();
  // Tomorrow-ish weekdays at Mountain wall-clock times (winter = UTC-7).
  const day = (addDays: number, hh: number) => {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() + addDays);
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1);
    d.setUTCHours(hh + 7, 0, 0, 0);
    return d.toISOString();
  };
  const base = { email: null, maps_link: null, notes: null, scheduled_at: null, est_hours: null, preferred: null } as const;
  demoStore = [
    { ...base, id: "d1", created_at: hrsAgo(0.3), source: "web", status: "new", priority: "Down in the field", customer_name: "Sample: Wade K. · K Bar Farms", phone: "6205550101", town: "Weskan", machine: "2018 John Deere S780", issue: "Engine derate, won't go over 1,200 rpm · Codes: SPN 3251 FMI 0", maps_link: "https://www.google.com/maps?q=38.86,-101.96", notes: "3 photo(s) in the email" },
    { ...base, id: "d2", created_at: hrsAgo(2), source: "call", status: "new", priority: "Running, but not right", customer_name: "Sample: Jim R.", phone: "7855550102", town: "Oakley", machine: "John Deere 8R 370", issue: "Hydraulics slow when warm", preferred: "This week, Mornings" },
    { ...base, id: "d3", created_at: hrsAgo(5), source: "text", status: "new", priority: "Inspection", customer_name: "Sample: Cody M.", phone: "7195550103", email: "sample@example.com", town: "Cheyenne Wells, CO", machine: "2014 John Deere 4730 sprayer", issue: "Pre-purchase inspection", preferred: "Next week" },
    { ...base, id: "d4", created_at: hrsAgo(26), source: "web", status: "scheduled", priority: "Schedule it", customer_name: "Sample: Tom H. · H Farms", phone: "6205550104", town: "Sharon Springs", machine: "John Deere 1770NT planter", issue: "Row unit monitor errors", scheduled_at: day(1, 8), est_hours: 3 },
    { ...base, id: "d5", created_at: hrsAgo(30), source: "call", status: "scheduled", priority: "Running, but not right", customer_name: "Sample: Luke P.", phone: "7855550105", town: "Wallace", machine: "Peterbilt 389", issue: "DEF warning light", scheduled_at: day(1, 13), est_hours: 2 },
    { ...base, id: "d6", created_at: hrsAgo(50), source: "web", status: "scheduled", priority: "Inspection", customer_name: "Sample: Kyle D.", phone: "6205550106", town: "Goodland", machine: "2016 John Deere S680", issue: "Pre-season combine inspection", scheduled_at: day(2, 7), est_hours: 4 },
    { ...base, id: "d7", created_at: hrsAgo(80), source: "text", status: "done", priority: "Down in the field", customer_name: "Sample: Ray S.", phone: "7195550107", town: "Kit Carson, CO", machine: "John Deere 9570R", issue: "No start, cranks fine" },
  ];
  return demoStore;
}
function demoApi(method: string, body?: unknown) {
  const store = demoJobs();
  const b = (body ?? {}) as Record<string, unknown>;
  if (method === "GET") return { ok: true, jobs: [...store] };
  if (method === "POST") {
    const j: Job = {
      id: `d${Date.now()}`, created_at: new Date().toISOString(), status: "new", source: String(b.source ?? "call"),
      priority: String(b.priority ?? "") || null, customer_name: String(b.customer_name ?? "New job"), phone: String(b.phone ?? "") || null,
      email: null, town: String(b.town ?? "") || null, machine: String(b.machine ?? "") || null, issue: String(b.issue ?? "") || null,
      preferred: String(b.preferred ?? "") || null, maps_link: null, scheduled_at: null, est_hours: null, notes: null,
    };
    store.unshift(j);
    return { ok: true, id: j.id };
  }
  const i = store.findIndex((x) => x.id === b.id);
  if (i < 0) throw new Error("Job not found.");
  const j = { ...store[i] };
  const a = String(b.action);
  if (a === "schedule") Object.assign(j, { status: "scheduled", scheduled_at: new Date(`${b.date}T${b.time}:00-07:00`).toISOString(), est_hours: Number(b.est_hours) || 2 });
  else if (a === "unschedule") Object.assign(j, { status: "new", scheduled_at: null });
  else if (a === "done") j.status = "done";
  else if (a === "reopen") j.status = j.scheduled_at ? "scheduled" : "new";
  else if (a === "cancel") j.status = "cancelled";
  store[i] = j;
  return { ok: true, job: j, emailed: a === "onmyway" || Boolean(b.email_customer) };
}

const isDown = (j: Job) => /down/i.test(j.priority ?? "");
const digits = (p: string) => p.replace(/[^\d+]/g, "");
const first = (n: string) => n.split(/[ ·]/)[0] || n;

function mt(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleString("en-US", { timeZone: TZ, ...opts });
}
function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
}
function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.round(h / 24)} days ago`;
}
function hm12(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
/** Next weekday in Mountain time, as YYYY-MM-DD. */
function nextWorkday() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: TZ }));
  do d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function weekendOf(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const day = new Date(y, m - 1, d).getDay();
  return day === 0 || day === 6;
}
function gcalLink(j: Job) {
  if (!j.scheduled_at) return "#";
  const start = new Date(j.scheduled_at);
  const end = new Date(start.getTime() + (j.est_hours ?? 2) * 3600_000);
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const details = [
    j.phone && `Phone: ${j.phone}`,
    j.machine && `Machine: ${j.machine}`,
    j.issue && `Problem: ${j.issue}`,
    j.maps_link && `Pin: ${j.maps_link}`,
    j.notes && `Notes: ${j.notes}`,
    "From the GHN job board",
  ].filter(Boolean).join("\n");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${first(j.customer_name)}${j.machine ? ` · ${j.machine}` : ""}`,
    dates: `${z(start)}/${z(end)}`,
    details,
    location: j.town ?? "",
    ctz: TZ,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}
function confirmText(j: Job) {
  if (!j.scheduled_at || !j.phone) return "#";
  const when = mt(j.scheduled_at, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const body = `Hi ${first(j.customer_name)}, this is Dalton with GHN Repair. You're on my schedule for ${when}${j.machine ? ` for the ${j.machine}` : ""}. Text me if that doesn't work.`;
  return `sms:${digits(j.phone)}?&body=${encodeURIComponent(body)}`;
}

export default function JobBoard() {
  const [key, setKey] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [tab, setTab] = useState<"new" | "scheduled" | "done">("new");
  const [err, setErr] = useState("");
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  // Read the key after mount (localStorage + URL are browser-only).
  useEffect(() => {
    const t = setTimeout(() => {
      const url = new URL(window.location.href);
      if (url.searchParams.get("demo") === "1") {
        setKey(DEMO);
        setReady(true);
        return;
      }
      const k = url.searchParams.get("k");
      if (k) {
        localStorage.setItem(STORE, k);
        url.searchParams.delete("k");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      setKey(k || localStorage.getItem(STORE));
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const api = useCallback(
    async (method: string, body?: unknown) => {
      if (key === DEMO) return demoApi(method, body);
      const res = await fetch("/api/clients/ghn-repair/jobs", {
        method,
        headers: { "x-jobs-key": key ?? "", ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) throw new Error(j.error || "Something went wrong.");
      return j;
    },
    [key],
  );

  const load = useCallback(async () => {
    if (!key) return;
    try {
      const j = await api("GET");
      setJobs(j.jobs);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't load jobs.");
    }
  }, [api, key]);

  useEffect(() => {
    if (!key) return;
    const first = setTimeout(load, 0);
    const t = setInterval(load, 60_000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => {
      clearTimeout(first);
      clearInterval(t);
      window.removeEventListener("focus", onFocus);
    };
  }, [key, load]);

  const groups = useMemo(() => {
    const fresh = jobs
      .filter((j) => j.status === "new")
      .sort((a, b) => Number(isDown(b)) - Number(isDown(a)) || +new Date(a.created_at) - +new Date(b.created_at));
    const booked = jobs
      .filter((j) => j.status === "scheduled" && j.scheduled_at)
      .sort((a, b) => +new Date(a.scheduled_at!) - +new Date(b.scheduled_at!));
    const finished = jobs.filter((j) => j.status === "done" || j.status === "cancelled");
    return { fresh, booked, finished };
  }, [jobs]);

  const byDay = useMemo(() => {
    const m = new Map<string, Job[]>();
    for (const j of groups.booked) {
      const k = dayKey(j.scheduled_at!);
      m.set(k, [...(m.get(k) ?? []), j]);
    }
    return [...m.entries()];
  }, [groups.booked]);

  async function act(id: string, action: string, extra: Record<string, unknown> = {}) {
    try {
      const j = await api("PATCH", { id, action, ...extra });
      setJobs((cur) => cur.map((x) => (x.id === id ? j.job : x)));
      setOpenId(null);
      return j;
    } catch (e) {
      alert(e instanceof Error ? e.message : "That didn't save.");
    }
  }

  if (!ready) return <Shell><p className="text-white/50">Loading…</p></Shell>;
  if (!key)
    return (
      <Shell>
        <p className="text-white/70">This is Dalton&rsquo;s job board. Open it from the link Ben sent you.</p>
      </Shell>
    );

  const counts = { new: groups.fresh.length, scheduled: groups.booked.length, done: groups.finished.length };

  return (
    <Shell>
      <div className="flex items-center justify-between gap-3">
        <h1 className="ghn-display text-[34px] leading-none text-white">Job board</h1>
        <button onClick={() => setAdding((v) => !v)} className="ghn-btn !min-h-[44px] !px-4 !text-[15px]">
          {adding ? "Close" : "+ Add a job"}
        </button>
      </div>
      <p className="mt-1 text-[13px] text-white/45">Web requests land here on their own. Add calls and texts with the button.</p>
      {key === DEMO && (
        <p className="mt-3 rounded-xl border border-[var(--ghn-amber)]/50 bg-[var(--ghn-amber)]/10 p-3 text-[13px] text-white/85">
          Preview with sample jobs. Tap around: nothing is saved and nobody gets a text or email.
        </p>
      )}

      {adding && <AddJob onSaved={() => { setAdding(false); setTab("new"); load(); }} api={api} />}
      {err && <p className="mt-4 rounded-xl border border-[var(--ghn-red)]/40 bg-[var(--ghn-red)]/10 p-3 text-[14px]">{err}</p>}

      <div className="sticky top-0 z-10 -mx-4 mt-5 grid grid-cols-3 gap-1 bg-[var(--ghn-ink)] px-4 py-2">
        {([["new", "To schedule"], ["scheduled", "Schedule"], ["done", "Done"]] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`min-h-[44px] rounded-xl text-[14px] font-bold ${tab === k ? "bg-[var(--ghn-acid)] text-[#0b0d0a]" : "bg-white/[0.05] text-white/75"}`}
          >
            {label} ({counts[k]})
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-3">
        {tab === "new" &&
          (groups.fresh.length ? (
            groups.fresh.map((j) => (
              <Card key={j.id} j={j} open={openId === j.id} onToggle={() => setOpenId(openId === j.id ? null : j.id)} act={act} />
            ))
          ) : (
            <Empty>Nothing waiting. New requests show up here.</Empty>
          ))}

        {tab === "scheduled" &&
          (byDay.length ? (
            byDay.map(([day, list]) => {
              const hrs = list.reduce((n, j) => n + (j.est_hours ?? 2), 0);
              return (
                <div key={day}>
                  <p className="ghn-mono mt-4 text-[12px] tracking-[0.14em] text-[var(--ghn-acid)]">
                    {mt(list[0].scheduled_at!, { weekday: "long", month: "short", day: "numeric" }).toUpperCase()} · {list.length} JOB{list.length > 1 ? "S" : ""} · ~{hrs} HR{hrs === 1 ? "" : "S"}
                    {hrs > 11 ? " · FULL DAY" : ""}
                  </p>
                  <div className="mt-2 space-y-3">
                    {list.map((j) => (
                      <Card key={j.id} j={j} open={openId === j.id} onToggle={() => setOpenId(openId === j.id ? null : j.id)} act={act} />
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <Empty>No jobs on the schedule yet.</Empty>
          ))}

        {tab === "done" &&
          (groups.finished.length ? (
            groups.finished.map((j) => (
              <Card key={j.id} j={j} open={openId === j.id} onToggle={() => setOpenId(openId === j.id ? null : j.id)} act={act} />
            ))
          ) : (
            <Empty>Finished jobs from the last 30 days show here.</Empty>
          ))}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-2xl px-4 pb-24 pt-6">{children}</main>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-white/15 p-6 text-center text-[14px] text-white/45">{children}</p>;
}

function Card({
  j, open, onToggle, act,
}: {
  j: Job;
  open: boolean;
  onToggle: () => void;
  act: (id: string, action: string, extra?: Record<string, unknown>) => Promise<unknown>;
}) {
  const down = isDown(j);
  const [omw, setOmw] = useState(false);
  const tag = "rounded-full px-2 py-0.5 text-[11px] font-bold";
  const link = "inline-flex min-h-[42px] items-center justify-center rounded-xl px-3 text-[14px] font-bold";
  return (
    <div className={`rounded-2xl border p-4 ${down && j.status === "new" ? "border-[var(--ghn-red)]/60 bg-[var(--ghn-red)]/[0.07]" : "border-white/10 bg-white/[0.03]"}`}>
      <div className="flex flex-wrap items-center gap-1.5">
        {j.priority && <span className={`${tag} ${down ? "bg-[var(--ghn-red)] text-white" : "bg-white/10 text-white/75"}`}>{down ? "🚨 " : ""}{j.priority}</span>}
        <span className={`${tag} bg-white/5 text-white/50`}>{j.source === "web" ? "Website" : j.source === "text" ? "Text" : j.source === "call" ? "Call" : "Added"}</span>
        <span className="ml-auto text-[12px] text-white/40">{ago(j.created_at)}</span>
      </div>
      <p className="mt-2 text-[18px] font-bold text-white">{j.customer_name}</p>
      {j.status === "scheduled" && j.scheduled_at && (
        <p className="mt-0.5 text-[15px] font-bold text-[var(--ghn-acid)]">
          {mt(j.scheduled_at, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} · ~{j.est_hours ?? 2} hr
        </p>
      )}
      <div className="mt-1 space-y-0.5 text-[14px] leading-snug text-white/75">
        {j.machine && <p>{j.machine}</p>}
        {j.issue && <p className="text-white/60">{j.issue}</p>}
        {j.town && <p className="text-white/60">📍 {j.town}</p>}
        {j.preferred && <p className="text-white/60">🗓 Wants: {j.preferred}</p>}
        {j.notes && <p className="text-white/50">📝 {j.notes}</p>}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {j.phone && <a href={`tel:${digits(j.phone)}`} className={`${link} bg-[var(--ghn-acid)] text-[#0b0d0a]`}>Call</a>}
        {j.phone && <a href={`sms:${digits(j.phone)}`} className={`${link} bg-white/10 text-white`}>Text</a>}
        {j.maps_link && <a href={j.maps_link} target="_blank" rel="noreferrer" className={`${link} bg-white/10 text-white`}>Map pin</a>}
        {j.status === "scheduled" && (
          <>
            <a href={gcalLink(j)} target="_blank" rel="noreferrer" className={`${link} bg-white text-[#0b0d0a]`}>+ Google Calendar</a>
            {j.phone && <a href={confirmText(j)} className={`${link} bg-white/10 text-white`}>Text confirmation</a>}
          </>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
        {(j.status === "new" || j.status === "scheduled") && (
          <button onClick={onToggle} className={`${link} border border-[var(--ghn-acid)]/60 text-[var(--ghn-acid)]`}>
            {open ? "Close" : j.status === "new" ? "Schedule it" : "Reschedule"}
          </button>
        )}
        {(j.status === "new" || j.status === "scheduled") && (
          <button onClick={() => act(j.id, "done")} className={`${link} bg-white/[0.06] text-white/80`}>Mark done</button>
        )}
        {j.status === "scheduled" && (
          <button onClick={() => act(j.id, "unschedule")} className={`${link} bg-white/[0.06] text-white/60`}>Take off schedule</button>
        )}
        {(j.status === "new" || j.status === "scheduled") && (
          <button onClick={() => setOmw((v) => !v)} className={`${link} bg-white/[0.06] text-white`}>🚚 On my way</button>
        )}
        {j.status === "new" && (
          <button onClick={() => confirm("Cancel this job?") && act(j.id, "cancel")} className={`${link} bg-white/[0.06] text-white/50`}>Cancel</button>
        )}
        {(j.status === "done" || j.status === "cancelled") && (
          <button onClick={() => act(j.id, "reopen")} className={`${link} bg-white/[0.06] text-white/70`}>{j.status === "cancelled" ? "Cancelled · reopen" : "Reopen"}</button>
        )}
      </div>

      {open && <ScheduleForm j={j} act={act} />}
      {omw && <OnMyWay j={j} act={act} />}
    </div>
  );
}

function onMyWaySms(j: Job, eta: number) {
  if (!j.phone) return "#";
  const body = `Hi ${first(j.customer_name)}, this is Dalton with GHN Repair. I'm on my way${eta ? `, about ${eta} minutes out` : ""}.`;
  return `sms:${digits(j.phone)}?&body=${encodeURIComponent(body)}`;
}

function OnMyWay({ j, act }: { j: Job; act: (id: string, action: string, extra?: Record<string, unknown>) => Promise<unknown> }) {
  const [eta, setEta] = useState(30);
  const [sending, setSending] = useState(false);
  const pill = (on: boolean) => `min-h-[42px] rounded-xl text-[14px] font-bold ${on ? "bg-[var(--ghn-acid)] text-[#0b0d0a]" : "bg-white/[0.06] text-white/80"}`;
  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3">
      <p className="text-[12px] text-white/50">How far out are you?</p>
      <div className="mt-1 grid grid-cols-5 gap-1.5">
        {[0, 15, 30, 45, 60].map((m) => (
          <button key={m} onClick={() => setEta(m)} className={pill(eta === m)}>{m ? `${m}m` : "Now"}</button>
        ))}
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {j.phone && (
          <a href={onMyWaySms(j, eta)} className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[var(--ghn-acid)] text-[15px] font-bold text-[#0b0d0a]">
            Text {first(j.customer_name)}
          </a>
        )}
        {j.email && (
          <button
            disabled={sending}
            onClick={async () => {
              setSending(true);
              const r = await act(j.id, "onmyway", { eta });
              setSending(false);
              if (r) alert(`Emailed ${first(j.customer_name)} that you're on your way.`);
            }}
            className="min-h-[46px] rounded-xl bg-white text-[15px] font-bold text-[#0b0d0a]"
          >
            {sending ? "Sending…" : `Email ${first(j.customer_name)}`}
          </button>
        )}
      </div>
      {!j.phone && !j.email && <p className="mt-2 text-[13px] text-white/50">No phone or email on this job.</p>}
    </div>
  );
}

function ScheduleForm({ j, act }: { j: Job; act: (id: string, action: string, extra?: Record<string, unknown>) => Promise<unknown> }) {
  const [date, setDate] = useState(j.scheduled_at ? dayKey(j.scheduled_at) : nextWorkday());
  const [time, setTime] = useState(
    j.scheduled_at ? mt(j.scheduled_at, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : "08:00",
  );
  const [est, setEst] = useState(String(j.est_hours ?? 2));
  const [emailIt, setEmailIt] = useState(Boolean(j.email));
  const [saving, setSaving] = useState(false);
  const off = weekendOf(date) || time < "07:00" || time >= "18:00";
  const sel = "ghn-input !h-11 !text-[15px]";
  return (
    <div className="mt-3 rounded-xl border border-white/10 bg-black/30 p-3">
      <div className="grid grid-cols-2 gap-2">
        <label className="col-span-2 text-[12px] text-white/50">
          Day
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${sel} mt-1`} />
        </label>
        <label className="text-[12px] text-white/50">
          Start (Mountain)
          <select value={time} onChange={(e) => setTime(e.target.value)} className={`${sel} mt-1`}>
            {(TIMES.includes(time) ? TIMES : [time, ...TIMES]).map((t) => <option key={t} value={t}>{hm12(t)}</option>)}
          </select>
        </label>
        <label className="text-[12px] text-white/50">
          About how long
          <select value={est} onChange={(e) => setEst(e.target.value)} className={`${sel} mt-1`}>
            {["1", "2", "3", "4", "6", "8", "10"].map((h) => <option key={h} value={h}>{h} hr{h === "1" ? "" : "s"}</option>)}
          </select>
        </label>
      </div>
      {off && (
        <p className="mt-2 text-[13px] text-[var(--ghn-amber)]">
          That&rsquo;s outside your regular hours (weekdays 7 to 6). Fine for an emergency.
        </p>
      )}
      {j.email && (
        <label className="mt-2 flex items-center gap-2 text-[14px] text-white/75">
          <input type="checkbox" checked={emailIt} onChange={(e) => setEmailIt(e.target.checked)} className="h-5 w-5" />
          Email {first(j.customer_name)} the day and time
        </label>
      )}
      <button
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          const r = (await act(j.id, "schedule", { date, time, est_hours: Number(est), email_customer: emailIt })) as { emailed?: boolean } | undefined;
          setSaving(false);
          if (r && emailIt && j.email && !r.emailed) alert("Saved, but the email to the customer didn't send. Text them instead.");
        }}
        className="ghn-btn mt-3 w-full !min-h-[46px]"
      >
        {saving ? "Saving…" : "Put it on the schedule"}
      </button>
      <p className="mt-2 text-[12px] text-white/45">Then tap &ldquo;+ Google Calendar&rdquo; on the card to add it to your calendar.</p>
    </div>
  );
}

function AddJob({ onSaved, api }: { onSaved: () => void; api: (m: string, b?: unknown) => Promise<{ id?: string }> }) {
  const [f, setF] = useState({ customer_name: "", phone: "", machine: "", issue: "", town: "", priority: "Running, but not right", source: "call", preferred: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const inp = "ghn-input !h-11 !text-[15px]";
  return (
    <div className="mt-4 space-y-2 rounded-2xl border border-[var(--ghn-acid)]/40 bg-white/[0.03] p-4">
      <div className="grid grid-cols-2 gap-2">
        {(["call", "text"] as const).map((s) => (
          <button key={s} onClick={() => setF({ ...f, source: s })} className={`min-h-[42px] rounded-xl text-[14px] font-bold ${f.source === s ? "bg-[var(--ghn-acid)] text-[#0b0d0a]" : "bg-white/[0.06] text-white/75"}`}>
            From a {s}
          </button>
        ))}
      </div>
      <input className={inp} placeholder="Name (and farm)" value={f.customer_name} onChange={set("customer_name")} />
      <input className={inp} placeholder="Phone" type="tel" inputMode="tel" value={f.phone} onChange={set("phone")} />
      <input className={inp} placeholder="Machine (2019 JD S780)" value={f.machine} onChange={set("machine")} />
      <textarea className="ghn-input min-h-[70px] !text-[15px]" placeholder="What's wrong" value={f.issue} onChange={set("issue")} />
      <input className={inp} placeholder="Town or where it's sitting" value={f.town} onChange={set("town")} />
      <select className={inp} value={f.priority} onChange={set("priority")}>
        {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
      </select>
      <input className={inp} placeholder="When works for them (optional)" value={f.preferred} onChange={set("preferred")} />
      {msg && <p className="text-[14px] text-[var(--ghn-red)]">{msg}</p>}
      <button
        disabled={saving}
        onClick={async () => {
          if (!f.customer_name.trim()) return setMsg("Add a name.");
          setSaving(true);
          try {
            await api("POST", f);
            onSaved();
          } catch (e) {
            setMsg(e instanceof Error ? e.message : "That didn't save.");
          } finally {
            setSaving(false);
          }
        }}
        className="ghn-btn w-full !min-h-[46px]"
      >
        {saving ? "Saving…" : "Add to the board"}
      </button>
    </div>
  );
}
