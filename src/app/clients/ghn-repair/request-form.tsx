"use client";

/* eslint-disable @next/next/no-img-element -- local blob previews */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle,
  Crosshair,
  ImageSquare,
  Warning,
  X,
} from "@phosphor-icons/react";
import { BUSINESS, MACHINE_TYPES, MAKES, PRESET_EVENT, SYMPTOMS, URGENCY, WHEN_OPTIONS, HOURS_NOTE, type Preset } from "./data";

/**
 * The service request, built around what a field tech needs before he
 * rolls the truck: the machine (make, model, year, hours, serial), what
 * it's doing and the exact fault codes, photos of the display / leak /
 * serial plate, how urgent it is, and WHERE it is. Fields in western
 * Kansas rarely have a street address, so "Use my location" drops a GPS
 * pin straight into the request.
 *
 * A live work order builds beside the form as they fill it in (desktop),
 * so the farmer sees exactly what Dalton will get.
 *
 * Posts multipart to /api/clients/ghn-repair/request (photos to storage,
 * work order emailed). Preview: lands with BlueJays, not Dalton, until he
 * says go.
 */

const MAX_PHOTOS = 6;
const MAX_EDGE = 1600;
const STEPS = ["Machine", "Problem", "Where", "You"] as const;

type Photo = { id: string; file: File; url: string };

// Work order number: made once in the browser (a server-rendered random
// number would not match the client's).
let ticketNo = "";
const getTicket = () => (ticketNo ||= `GHN-${Math.floor(1000 + Math.random() * 9000)}`);
const noop = () => () => {};

export default function RequestForm() {
  const [step, setStep] = useState(0);
  const [machine, setMachine] = useState("");
  const [make, setMake] = useState("John Deere");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [hours, setHours] = useState("");
  const [serial, setSerial] = useState("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [codes, setCodes] = useState("");
  const [details, setDetails] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busyPhotos, setBusyPhotos] = useState(false);
  const [urgency, setUrgency] = useState("");
  const [sitting, setSitting] = useState("In the field");
  const [when, setWhen] = useState<string[]>([]);
  const [whenNote, setWhenNote] = useState("");
  const [gps, setGps] = useState<{ lat: number; lng: number; acc: number } | null>(null);
  const [gpsState, setGpsState] = useState<"idle" | "busy" | "err">("idle");
  const [directions, setDirections] = useState("");
  const [town, setTown] = useState("");
  const [name, setName] = useState("");
  const [farm, setFarm] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactBy, setContactBy] = useState("Text");
  const [hp, setHp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
  const ticket = useSyncExternalStore(noop, getTicket, () => "GHN-····");
  const loadedAt = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
    const onPreset = (e: Event) => {
      const p = (e as CustomEvent<Preset>).detail;
      if (p.machine) setMachine(p.machine);
      if (p.urgency) setUrgency(p.urgency);
      if (p.symptom) setSymptoms([p.symptom]);
      if (p.note) setDetails(p.note);
      setStep(0);
    };
    window.addEventListener(PRESET_EVENT, onPreset);
    return () => window.removeEventListener(PRESET_EVENT, onPreset);
  }, []);

  const photosRef = useRef<Photo[]>([]);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  function go(n: number) {
    setErr("");
    setStep(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function next() {
    if (step === 0 && !machine) return setErr("Pick what kind of machine it is.");
    if (step === 1 && symptoms.length === 0 && !codes.trim() && !details.trim())
      return setErr("Tell us what it's doing: tap a problem, add a code, or write a sentence.");
    if (step === 2 && !urgency) return setErr("How urgent is it?");
    if (step === 2 && !gps && !directions.trim() && !town.trim())
      return setErr("Where is it? Drop your location, or tell us the town or directions.");
    go(step + 1);
  }

  function locate() {
    if (!("geolocation" in navigator)) {
      setGpsState("err");
      return;
    }
    setGpsState("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps({ lat: pos.coords.latitude, lng: pos.coords.longitude, acc: Math.round(pos.coords.accuracy) });
        setGpsState("idle");
      },
      () => setGpsState("err"),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    setErr("");
    const room = MAX_PHOTOS - photos.length;
    const incoming = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (incoming.length > room) setErr(`Up to ${MAX_PHOTOS} photos. We kept the first ${room}.`);
    setBusyPhotos(true);
    const out: Photo[] = [];
    for (const f of incoming.slice(0, Math.max(0, room))) {
      const shrunk = await shrink(f);
      if (!shrunk) {
        setErr(`One photo couldn't be read. Try a JPG, or text it to ${BUSINESS.phoneDisplay}.`);
        continue;
      }
      out.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, file: shrunk, url: URL.createObjectURL(shrunk) });
    }
    setPhotos((prev) => [...prev, ...out]);
    setBusyPhotos(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const p = prev.find((x) => x.id === id);
      if (p) URL.revokeObjectURL(p.url);
      return prev.filter((x) => x.id !== id);
    });
  }

  const urgencyLabel = URGENCY.find((u) => u.key === urgency)?.label ?? "";
  const unit = [year, make !== "Other" ? make : "", model].filter(Boolean).join(" ");
  const gpsText = gps ? `${gps.lat.toFixed(5)}, ${gps.lng.toFixed(5)}` : "";

  async function submit() {
    if (!name.trim()) return setErr("What's your name?");
    if (!phone.trim() && !email.trim()) return setErr("Leave a phone number or email so I can reach you.");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr("That email doesn't look right.");
    const bytes = photos.reduce((n, p) => n + p.file.size, 0);
    if (bytes > 4_000_000) return setErr(`Those photos are too big to send together. Remove one, or text them to ${BUSINESS.phoneDisplay}.`);
    setErr("");
    setStatus("sending");
    const fd = new FormData();
    const set = (k: string, v: string) => fd.set(k, v);
    set("ticket", ticket);
    set("name", name.trim());
    set("farm", farm.trim());
    set("phone", phone.trim());
    set("email", email.trim());
    set("contact_by", contactBy);
    set("machine", machine);
    set("make", make);
    set("model", model.trim());
    set("year", year.trim());
    set("hours", hours.trim());
    set("serial", serial.trim());
    set("symptoms", symptoms.join(", "));
    set("codes", codes.trim());
    set("details", details.trim());
    set("urgency", urgencyLabel);
    set("sitting", sitting);
    set("preferred", urgency === "down" ? "" : [...when, whenNote.trim()].filter(Boolean).join(", "));
    set("gps", gps ? `${gpsText} (±${gps.acc} m)` : "");
    set("directions", directions.trim());
    set("town", town.trim());
    set("website", hp);
    set("_loadedAt", String(loadedAt.current));
    photos.forEach((p, i) => fd.append("photos", p.file, `photo-${i + 1}.jpg`));
    try {
      const res = await fetch("/api/clients/ghn-repair/request", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("err");
        setErr(data.error || `That didn't go through. Call or text ${BUSINESS.phoneDisplay}.`);
        return;
      }
      setStatus("ok");
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setStatus("err");
      setErr(`Network hiccup. Call or text ${BUSINESS.phoneDisplay}.`);
    }
  }

  if (status === "ok") {
    return (
      <div ref={topRef} className="ghn-panel scroll-mt-28 p-8 text-center sm:p-12">
        <CheckCircle size={60} weight="fill" className="mx-auto text-[var(--ghn-acid)]" />
        <p className="ghn-mono mt-5 text-[13px] tracking-[0.2em] text-[var(--ghn-acid)]">WORK ORDER {ticket} · RECEIVED</p>
        <h3 className="ghn-display mt-3 text-[40px] leading-none text-white sm:text-[56px]">It&rsquo;s on my phone.</h3>
        <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-white/70">
          Your request{photos.length ? ` and ${photos.length} photo${photos.length > 1 ? "s" : ""}` : ""} went through. Expect a{" "}
          {contactBy === "Email" ? "reply by email" : contactBy === "Call" ? "call" : "text"} back. If you&rsquo;re down in the field,
          call {BUSINESS.phoneDisplay} too.
        </p>
      </div>
    );
  }

  const chip = (on: boolean) =>
    `min-h-[46px] rounded-xl border px-4 text-[15px] font-semibold transition ${
      on ? "border-[var(--ghn-acid)] bg-[var(--ghn-acid)] text-[#0b0d0a]" : "border-white/15 bg-white/[0.03] text-white/85 hover:border-[var(--ghn-acid)]/60"
    }`;

  return (
    <div ref={topRef} className="scroll-mt-28 grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="ghn-panel overflow-hidden">
        {/* progress */}
        <div className="border-b border-white/10 px-5 py-4 sm:px-8">
          <ol className="grid grid-cols-4 gap-2" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => i < step && go(i)}
                  disabled={i >= step}
                  className="w-full text-left disabled:cursor-default"
                  aria-current={i === step ? "step" : undefined}
                >
                  <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-[var(--ghn-acid)]" : "bg-white/10"}`} />
                  <span className={`ghn-mono mt-2 block text-[11px] tracking-[0.16em] sm:text-[12px] ${i === step ? "text-[var(--ghn-acid)]" : "text-white/40"}`}>
                    {String(i + 1).padStart(2, "0")} {s.toUpperCase()}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="p-5 sm:p-8">
          {step === 0 && (
            <div>
              <h3 className="ghn-display text-[30px] leading-none text-white sm:text-[36px]">What are we working on?</h3>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MACHINE_TYPES.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={machine === m.key}
                    onClick={() => setMachine(m.key)}
                    className={`rounded-xl border p-3 text-left transition ${
                      machine === m.key ? "border-[var(--ghn-acid)] bg-[var(--ghn-acid)]/12" : "border-white/12 bg-white/[0.03] hover:border-white/30"
                    }`}
                  >
                    <span className={`block text-[16px] font-bold ${machine === m.key ? "text-[var(--ghn-acid)]" : "text-white"}`}>{m.key}</span>
                    <span className="mt-0.5 block text-[12px] text-white/50">{m.hint}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Make">
                  <select className="ghn-input" value={make} onChange={(e) => setMake(e.target.value)}>
                    {MAKES.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Model">
                  <input className="ghn-input" value={model} onChange={(e) => setModel(e.target.value)} placeholder="S780, 8R 370, R4045..." />
                </Field>
                <Field label="Year">
                  <input className="ghn-input" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value.replace(/[^\d]/g, "").slice(0, 4))} placeholder="2019" />
                </Field>
                <Field label="Engine hours">
                  <input className="ghn-input" inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="3,200" />
                </Field>
                <Field label="Serial / PIN (optional)" className="sm:col-span-2">
                  <input className="ghn-input" value={serial} onChange={(e) => setSerial(e.target.value.toUpperCase())} placeholder="On the plate, or snap a photo of it in step 2" />
                </Field>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="ghn-display text-[30px] leading-none text-white sm:text-[36px]">What&rsquo;s it doing?</h3>
              <p className="mt-1.5 text-[14px] text-white/55">Tap everything that fits.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {SYMPTOMS.map((s) => {
                  const on = symptoms.includes(s);
                  return (
                    <button key={s} type="button" aria-pressed={on} onClick={() => setSymptoms((p) => (on ? p.filter((x) => x !== s) : [...p, s]))} className={chip(on)}>
                      {s}
                    </button>
                  );
                })}
              </div>
              <Field label="Fault codes on the display" className="mt-5">
                <input className="ghn-input ghn-mono uppercase" value={codes} onChange={(e) => setCodes(e.target.value)} placeholder="SPN 3251 FMI 0, ECU 000102.04..." />
              </Field>
              <Field label="Tell me what's happening" className="mt-4">
                <textarea
                  className="ghn-input min-h-[110px] resize-y"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="When does it happen? Hot or cold? After a rain? Anything you already tried or replaced?"
                />
                <p className="mt-2 text-[13px] text-white/55">The more info you give me, the more time I can save you.</p>
              </Field>

              <p className="ghn-mono mt-6 text-[12px] tracking-[0.16em] text-[var(--ghn-acid)]">PHOTOS · UP TO {MAX_PHOTOS}</p>
              <p className="mt-1 text-[14px] text-white/55">The display with the codes, the leak, the serial plate. A good photo can save a trip.</p>
              <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" id="ghn-photos" onChange={(e) => addFiles(e.target.files)} />
              <label
                htmlFor="ghn-photos"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                className={`mt-3 flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed px-4 py-5 transition ${
                  photos.length >= MAX_PHOTOS ? "pointer-events-none opacity-40" : "border-[var(--ghn-acid)]/50 bg-[var(--ghn-acid)]/[0.06] hover:bg-[var(--ghn-acid)]/[0.1]"
                }`}
              >
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ghn-acid)] text-[#0b0d0a]">
                  <Camera size={24} weight="fill" />
                </span>
                <span>
                  <span className="block text-[17px] font-bold text-white">{busyPhotos ? "Getting your photos ready..." : "Take or choose photos"}</span>
                  <span className="block text-[13px] text-white/50">Opens your camera. Got a video? Text it to {BUSINESS.phoneDisplay}.</span>
                </span>
              </label>
              {photos.length > 0 && (
                <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {photos.map((p, i) => (
                    <li key={p.id} className="relative aspect-square overflow-hidden rounded-lg bg-white/5">
                      <img src={p.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        aria-label={`Remove photo ${i + 1}`}
                        className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white"
                      >
                        <X size={14} weight="bold" />
                      </button>
                    </li>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <li>
                      <label htmlFor="ghn-photos" className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-white/20 text-white/45 hover:text-[var(--ghn-acid)]">
                        <ImageSquare size={22} />
                        <span className="text-[11px] font-semibold">Add</span>
                      </label>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="ghn-display text-[30px] leading-none text-white sm:text-[36px]">How bad, and where?</h3>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {URGENCY.map((u) => (
                  <button
                    key={u.key}
                    type="button"
                    aria-pressed={urgency === u.key}
                    onClick={() => setUrgency(u.key)}
                    className={`rounded-xl border p-4 text-left transition ${
                      urgency === u.key
                        ? u.key === "down"
                          ? "border-[var(--ghn-red)] bg-[var(--ghn-red)]/15"
                          : "border-[var(--ghn-acid)] bg-[var(--ghn-acid)]/12"
                        : "border-white/12 bg-white/[0.03] hover:border-white/30"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-[16px] font-bold text-white">
                      {u.key === "down" && <span className="ghn-blink inline-block h-2.5 w-2.5 rounded-full bg-[var(--ghn-red)]" />}
                      {u.label}
                    </span>
                    <span className="mt-0.5 block text-[13px] text-white/55">{u.sub}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-white/55">{HOURS_NOTE}</p>
              {urgency === "down" && (
                <p className="mt-3 rounded-xl border border-[var(--ghn-red)]/40 bg-[var(--ghn-red)]/10 px-4 py-3 text-[14px] text-white/85">
                  Emergency, even on a weekend? Send this, then call{" "}
                  <a href={BUSINESS.phoneHref} className="font-bold text-white underline underline-offset-4">
                    {BUSINESS.phoneDisplay}
                  </a>
                  . A call gets the fastest answer.
                </p>
              )}

              {urgency && urgency !== "down" && (
                <>
                  <p className="ghn-mono mt-6 text-[12px] tracking-[0.16em] text-[var(--ghn-acid)]">WHEN WORKS FOR YOU? TAP ALL THAT FIT</p>
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {WHEN_OPTIONS.map((w) => (
                      <button
                        key={w}
                        type="button"
                        aria-pressed={when.includes(w)}
                        onClick={() => setWhen((cur) => (cur.includes(w) ? cur.filter((x) => x !== w) : [...cur, w]))}
                        className={chip(when.includes(w))}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  <input
                    className="ghn-input mt-2"
                    value={whenNote}
                    onChange={(e) => setWhenNote(e.target.value)}
                    placeholder="Any days that don't work? (optional)"
                  />
                  <p className="mt-2 text-[13px] text-white/55">I&rsquo;ll confirm the day with you before I head out.</p>
                </>
              )}

              <p className="ghn-mono mt-6 text-[12px] tracking-[0.16em] text-[var(--ghn-acid)]">WHERE&rsquo;S THE MACHINE?</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["In the field", "Shop or yard", "On the road"].map((s) => (
                  <button key={s} type="button" aria-pressed={sitting === s} onClick={() => setSitting(s)} className={chip(sitting === s)}>
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={locate}
                className="mt-3 flex w-full items-center gap-4 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-4 text-left transition hover:border-[var(--ghn-acid)]/60"
              >
                <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${gps ? "bg-[var(--ghn-acid)] text-[#0b0d0a]" : "bg-white/10 text-[var(--ghn-acid)]"}`}>
                  <Crosshair size={24} weight="bold" className={gpsState === "busy" ? "animate-spin" : ""} />
                </span>
                <span>
                  <span className="block text-[17px] font-bold text-white">
                    {gps ? "Pin dropped" : gpsState === "busy" ? "Finding you..." : "Use my location"}
                  </span>
                  <span className="ghn-mono block text-[12px] text-white/55">
                    {gps
                      ? `${gpsText} · ±${gps.acc} m`
                      : gpsState === "err"
                        ? "Couldn't get your location. Type directions below."
                        : "Standing by the machine? One tap sends me the exact spot."}
                  </span>
                </span>
              </button>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_200px]">
                <Field label="Directions or field name">
                  <input className="ghn-input" value={directions} onChange={(e) => setDirections(e.target.value)} placeholder="Rd 12 and K-27, north quarter, east gate" />
                </Field>
                <Field label="Nearest town">
                  <input className="ghn-input" value={town} onChange={(e) => setTown(e.target.value)} placeholder="Sharon Springs" />
                </Field>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <h3 className="ghn-display text-[30px] leading-none text-white sm:col-span-2 sm:text-[36px]">Who am I calling?</h3>
              <Field label="Your name *">
                <input className="ghn-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Farm or business">
                <input className="ghn-input" value={farm} onChange={(e) => setFarm(e.target.value)} autoComplete="organization" />
              </Field>
              <Field label="Cell">
                <input className="ghn-input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="(785) 555-0100" />
              </Field>
              <Field label="Email">
                <input className="ghn-input" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </Field>
              <fieldset className="sm:col-span-2">
                <legend className="ghn-mono text-[12px] tracking-[0.16em] text-[var(--ghn-acid)]">BEST WAY TO REACH YOU</legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["Text", "Call", "Email"].map((c) => (
                    <button key={c} type="button" aria-pressed={contactBy === c} onClick={() => setContactBy(c)} className={chip(contactBy === c)}>
                      {c}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
                </label>
              </div>
              <p className="text-[13px] text-white/45 sm:col-span-2 lg:hidden">
                Sending: {[unit || machine, urgencyLabel, photos.length ? `${photos.length} photo${photos.length > 1 ? "s" : ""}` : null, gps ? "GPS pin" : town || null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          )}

          {err && (
            <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-[var(--ghn-red)]/40 bg-[var(--ghn-red)]/10 px-4 py-3 text-[14px] text-white/90">
              <Warning size={18} weight="fill" className="mt-0.5 shrink-0 text-[var(--ghn-red)]" />
              {err}
            </p>
          )}

          <div className="mt-7 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className="inline-flex min-h-[48px] items-center gap-1.5 px-2 text-[15px] font-semibold text-white/60 hover:text-white">
                <ArrowLeft size={18} weight="bold" /> Back
              </button>
            ) : (
              <span />
            )}
            {step < 3 ? (
              <button type="button" onClick={next} disabled={busyPhotos} className="ghn-btn">
                {step === 1 && photos.length === 0 ? "Next, no photos" : "Next"} <ArrowRight size={19} weight="bold" />
              </button>
            ) : (
              <button type="button" onClick={submit} disabled={status === "sending"} className="ghn-btn disabled:cursor-wait disabled:opacity-60">
                {status === "sending" ? "Sending..." : "Send to Dalton"}
                {status !== "sending" && <ArrowRight size={19} weight="bold" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live work order */}
      <aside className="hidden lg:block" aria-label="Your work order so far">
        <div className="ghn-ticket sticky top-24">
          <div className="flex items-center justify-between border-b border-dashed border-black/25 pb-3">
            <span className="ghn-mono text-[12px] font-bold tracking-[0.18em]">WORK ORDER</span>
            <span className="ghn-mono text-[12px] font-bold">{ticket}</span>
          </div>
          <TicketRow k="Unit" v={unit || machine} />
          <TicketRow k="Type" v={machine} />
          <TicketRow k="Hours" v={hours} />
          <TicketRow k="Serial" v={serial} />
          <TicketRow k="Problem" v={symptoms.join(", ")} />
          <TicketRow k="Codes" v={codes.toUpperCase()} mono />
          <TicketRow k="Photos" v={photos.length ? `${photos.length} attached` : ""} />
          <TicketRow k="Priority" v={urgencyLabel} hot={urgency === "down"} />
          <TicketRow k="Location" v={gps ? `GPS ${gpsText}` : [directions, town].filter(Boolean).join(", ")} />
          <TicketRow k="Sitting" v={step >= 2 ? sitting : ""} />
          <TicketRow k="When" v={urgency === "down" ? "" : [...when, whenNote.trim()].filter(Boolean).join(", ")} />
          <TicketRow k="Customer" v={[name, farm].filter(Boolean).join(" · ")} />
          <div className="mt-4 border-t border-dashed border-black/25 pt-3">
            <p className="ghn-mono text-[10px] leading-relaxed tracking-[0.12em] text-black/50">
              GHN REPAIR LLC · SHARON SPRINGS, KS
              <br />
              FILLS IN AS YOU GO
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="ghn-mono text-[12px] tracking-[0.16em] text-[var(--ghn-acid)]">{label.toUpperCase()}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function TicketRow({ k, v, mono, hot }: { k: string; v: string; mono?: boolean; hot?: boolean }) {
  return (
    <div className="flex gap-3 border-b border-black/10 py-2 text-[13px]">
      <span className="ghn-mono w-[72px] shrink-0 pt-px text-[11px] tracking-[0.12em] text-black/50">{k.toUpperCase()}</span>
      <span className={`min-w-0 flex-1 break-words font-semibold ${v ? (hot ? "text-[#b3261e]" : "text-black") : "text-black/25"} ${mono ? "ghn-mono" : ""}`}>
        {v || "____"}
      </span>
    </div>
  );
}

/** Shrink on the device: long edge 1600px, JPEG 0.82. */
async function shrink(file: File): Promise<File | null> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no ctx");
    ctx.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    if (!blob) throw new Error("no blob");
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file.size <= 3 * 1024 * 1024 && /^image\/(jpeg|png|webp)$/.test(file.type) ? file : null;
  }
}
