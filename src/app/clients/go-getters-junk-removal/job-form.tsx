"use client";

/* eslint-disable @next/next/no-img-element -- local blob previews */
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle,
  ImageSquare,
  Warning,
  X,
} from "@phosphor-icons/react";
import { BUSINESS, ESTIMATE_EVENT, SERVICES, type Estimate } from "./data";

/**
 * "Tell us about the job" intake, built to be the one junk crews wish
 * they had: four short steps, big tap targets, photos straight from the
 * phone camera roll (shrunk on the device first so a 6-photo upload is
 * fast on one bar of LTE), and the calculator's ballpark riding along.
 *
 * Posts multipart to /api/clients/go-getters-junk-removal/job, which
 * stores the photos and emails the crew a job card with photo links.
 */

const MAX_PHOTOS = 6;
const MAX_EDGE = 1600;

type Photo = { id: string; file: File; url: string };

const STEPS = ["The junk", "Photos", "Where & when", "You"] as const;

export default function JobForm() {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [details, setDetails] = useState("");
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busyPhotos, setBusyPhotos] = useState(false);
  const [address, setAddress] = useState("");
  const [town, setTown] = useState("Missoula");
  const [timing, setTiming] = useState("As soon as you can");
  const [date, setDate] = useState("");
  const [access, setAccess] = useState("Curbside or driveway");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [contactBy, setContactBy] = useState("Text");
  const [hp, setHp] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [err, setErr] = useState("");
  const loadedAt = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadedAt.current = Date.now();
    const onEst = (e: Event) => {
      const est = (e as CustomEvent<Estimate>).detail;
      setEstimate(est);
      setStep(0);
    };
    window.addEventListener(ESTIMATE_EVENT, onEst);
    return () => window.removeEventListener(ESTIMATE_EVENT, onEst);
  }, []);

  // Free blob URLs when photos leave.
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
    if (step === 0 && picked.length === 0 && !details.trim() && !estimate) {
      setErr("Pick what's going, or tell us in a sentence.");
      return;
    }
    if (step === 2 && !town.trim() && !address.trim()) {
      setErr("Which town is the pickup in?");
      return;
    }
    go(step + 1);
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
        setErr("One photo couldn't be read. Try a JPG or PNG, or text it to us.");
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

  async function submit() {
    if (!name.trim()) return setErr("What's your name?");
    if (!phone.trim() && !email.trim()) return setErr("Leave a phone number or email so we can reach you.");
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErr("That email doesn't look right.");
    const bytes = photos.reduce((n, p) => n + p.file.size, 0);
    if (bytes > 4_000_000) return setErr("Those photos are too big to send together. Remove one, or text them to us.");
    setErr("");
    setStatus("sending");
    const fd = new FormData();
    fd.set("name", name.trim());
    fd.set("phone", phone.trim());
    fd.set("email", email.trim());
    fd.set("contact_by", contactBy);
    fd.set("services", picked.join(", "));
    fd.set("details", details.trim());
    fd.set("estimate", estimate ? estimate.summary : "");
    fd.set("address", address.trim());
    fd.set("town", town.trim());
    fd.set("timing", timing === "Pick a day" && date ? `Pick a day: ${date}` : timing);
    fd.set("access", access);
    fd.set("website", hp);
    fd.set("_loadedAt", String(loadedAt.current));
    photos.forEach((p, i) => fd.append("photos", p.file, `photo-${i + 1}.jpg`));
    try {
      const res = await fetch("/api/clients/go-getters-junk-removal/job", { method: "POST", body: fd });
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
      <div ref={topRef} className="scroll-mt-28 rounded-3xl bg-white p-8 text-center shadow-[0_30px_70px_-40px_rgba(6,39,90,0.55)] sm:p-12">
        <CheckCircle size={56} weight="fill" className="mx-auto text-[#1e6fd9]" />
        <h3 className="gg-display mt-4 text-[36px] font-extrabold leading-none text-[#0a1f44] sm:text-[44px]">
          Hook, line and sinker.
        </h3>
        <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-[#0a1f44]/70">
          Your job{photos.length ? ` and ${photos.length} photo${photos.length > 1 ? "s" : ""}` : ""} landed with the
          crew. Expect a {contactBy.toLowerCase() === "email" ? "reply by email" : contactBy.toLowerCase() === "call" ? "call" : "text"} soon,
          usually the same day. In a hurry? Call {BUSINESS.phoneDisplay}.
        </p>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-28 overflow-hidden rounded-3xl bg-white shadow-[0_30px_70px_-40px_rgba(6,39,90,0.55)] ring-1 ring-[#0a1f44]/5">
      {/* progress */}
      <div className="border-b border-[#0a1f44]/8 bg-[#f7fbff] px-5 py-4 sm:px-8">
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
                <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? "bg-[#1e6fd9]" : "bg-[#0a1f44]/10"}`} />
                <span className={`gg-display mt-2 block text-[12px] font-bold tracking-[0.14em] sm:text-[13px] ${i === step ? "text-[#1e6fd9]" : "text-[#0a1f44]/45"}`}>
                  <span className="hidden sm:inline">{i + 1}. </span>
                  {s}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="p-5 sm:p-8">
        {estimate && step === 0 && (
          <div className="mb-5 flex items-start justify-between gap-3 rounded-2xl bg-[#fff1ea] px-4 py-3 ring-1 ring-[#f05a28]/25">
            <p className="text-[14px] leading-snug text-[#7a2c10]">
              <span className="font-bold">Your ballpark is attached: </span>
              {estimate.summary}
            </p>
            <button type="button" onClick={() => setEstimate(null)} aria-label="Remove ballpark" className="shrink-0 text-[#7a2c10]/60 hover:text-[#7a2c10]">
              <X size={18} weight="bold" />
            </button>
          </div>
        )}

        {step === 0 && (
          <fieldset>
            <legend className="gg-display text-[26px] font-extrabold leading-none text-[#0a1f44] sm:text-[30px]">
              What&rsquo;s going?
            </legend>
            <p className="mt-1.5 text-[14px] text-[#0a1f44]/60">Tap all that apply.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SERVICES.map((s) => {
                const on = picked.includes(s.title);
                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked((p) => (on ? p.filter((x) => x !== s.title) : [...p, s.title]))}
                    className={`min-h-[44px] rounded-full border-2 px-4 text-[15px] font-semibold transition ${
                      on ? "border-[#1e6fd9] bg-[#1e6fd9] text-white" : "border-[#0a1f44]/12 bg-white text-[#0a1f44] hover:border-[#1e6fd9]/50"
                    }`}
                  >
                    {s.title}
                  </button>
                );
              })}
            </div>
            <label className="mt-5 block">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Tell us about it</span>
              <textarea
                className="gg-input mt-2 min-h-[110px] resize-y"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Old couch, a broken treadmill and about ten boxes in the garage. Gate code is 1234."
              />
            </label>
          </fieldset>
        )}

        {step === 1 && (
          <div>
            <h3 className="gg-display text-[26px] font-extrabold leading-none text-[#0a1f44] sm:text-[30px]">
              Show us the pile
            </h3>
            <p className="mt-1.5 text-[14px] text-[#0a1f44]/60">
              Photos get you the most accurate price. Up to {MAX_PHOTOS}. Optional, but the crew loves them.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              id="gg-photos"
              onChange={(e) => addFiles(e.target.files)}
            />
            <label
              htmlFor="gg-photos"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles(e.dataTransfer.files);
              }}
              className={`mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                photos.length >= MAX_PHOTOS ? "pointer-events-none opacity-40" : "border-[#1e6fd9]/40 bg-[#f3f8ff] hover:bg-[#eaf3fe]"
              }`}
            >
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1e6fd9] text-white shadow-[0_10px_24px_-10px_rgba(30,111,217,0.9)]">
                <Camera size={28} weight="fill" />
              </span>
              <span className="gg-display text-[20px] font-bold text-[#0a1f44]">
                {busyPhotos ? "Getting your photos ready..." : "Take or choose photos"}
              </span>
              <span className="text-[13px] text-[#0a1f44]/55">Opens your camera or camera roll. On a computer, drag them here.</span>
            </label>

            {photos.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                {photos.map((p, i) => (
                  <li key={p.id} className="relative aspect-square overflow-hidden rounded-xl bg-[#0a1f44]/5">
                    <img src={p.url} alt={`Photo ${i + 1} of the job`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(p.id)}
                      aria-label={`Remove photo ${i + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0a1f44]/75 text-white backdrop-blur"
                    >
                      <X size={16} weight="bold" />
                    </button>
                  </li>
                ))}
                {photos.length < MAX_PHOTOS && (
                  <li>
                    <label
                      htmlFor="gg-photos"
                      className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#0a1f44]/15 text-[#0a1f44]/50 hover:border-[#1e6fd9]/50 hover:text-[#1e6fd9]"
                    >
                      <ImageSquare size={26} />
                      <span className="text-[12px] font-semibold">Add more</span>
                    </label>
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <h3 className="gg-display text-[26px] font-extrabold leading-none text-[#0a1f44] sm:col-span-2 sm:text-[30px]">
              Where &amp; when
            </h3>
            <label className="block sm:col-span-2">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Street address</span>
              <input className="gg-input mt-2" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="123 Higgins Ave" />
            </label>
            <label className="block">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Town</span>
              <input className="gg-input mt-2" value={town} onChange={(e) => setTown(e.target.value)} autoComplete="address-level2" />
            </label>
            <label className="block">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Where is it sitting?</span>
              <select className="gg-input mt-2" value={access} onChange={(e) => setAccess(e.target.value)}>
                <option>Curbside or driveway</option>
                <option>In the garage</option>
                <option>Inside the house, ground floor</option>
                <option>Upstairs or in a basement</option>
                <option>Out in the yard</option>
                <option>A mix of places</option>
              </select>
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">When works?</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {["As soon as you can", "This week", "Next week", "Pick a day"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={timing === t}
                    onClick={() => setTiming(t)}
                    className={`min-h-[48px] rounded-xl border-2 px-3 text-[14px] font-semibold transition ${
                      timing === t ? "border-[#1e6fd9] bg-[#eaf3fe] text-[#0a1f44]" : "border-[#0a1f44]/12 text-[#0a1f44]/75"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {timing === "Pick a day" && (
                <input type="date" className="gg-input mt-3 sm:max-w-xs" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Pickup day" />
              )}
            </fieldset>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <h3 className="gg-display text-[26px] font-extrabold leading-none text-[#0a1f44] sm:col-span-2 sm:text-[30px]">
              Who do we call?
            </h3>
            <label className="block sm:col-span-2">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Name *</span>
              <input className="gg-input mt-2" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </label>
            <label className="block">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Phone</span>
              <input className="gg-input mt-2" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="(406) 555-0100" />
            </label>
            <label className="block">
              <span className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Email</span>
              <input className="gg-input mt-2" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="gg-display text-[14px] font-bold tracking-[0.16em] text-[#1e6fd9]">Best way to reach you</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["Text", "Call", "Email"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={contactBy === c}
                    onClick={() => setContactBy(c)}
                    className={`min-h-[48px] rounded-xl border-2 text-[15px] font-semibold transition ${
                      contactBy === c ? "border-[#1e6fd9] bg-[#eaf3fe] text-[#0a1f44]" : "border-[#0a1f44]/12 text-[#0a1f44]/75"
                    }`}
                  >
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
            <div className="rounded-2xl bg-[#f7fbff] p-4 text-[14px] leading-relaxed text-[#0a1f44]/75 sm:col-span-2">
              <span className="font-bold text-[#0a1f44]">Sending: </span>
              {[picked.join(", ") || null, photos.length ? `${photos.length} photo${photos.length > 1 ? "s" : ""}` : "no photos", town || address || null, timing === "Pick a day" && date ? date : timing]
                .filter(Boolean)
                .join(" · ")}
            </div>
          </div>
        )}

        {err && (
          <p role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-[#fdecea] px-4 py-3 text-[14px] text-[#8a1c15]">
            <Warning size={18} weight="fill" className="mt-0.5 shrink-0" />
            {err}
          </p>
        )}

        <div className="mt-7 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold text-[#0a1f44]/70 hover:text-[#0a1f44]"
            >
              <ArrowLeft size={18} weight="bold" /> Back
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button
              type="button"
              onClick={next}
              disabled={busyPhotos}
              className="gg-display inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#1e6fd9] px-7 text-[18px] font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(30,111,217,0.9)] transition hover:bg-[#2a7ff0] disabled:opacity-60"
            >
              {step === 1 && photos.length === 0 ? "Skip photos" : "Next"} <ArrowRight size={19} weight="bold" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={status === "sending"}
              className="gg-display inline-flex min-h-[52px] items-center gap-2 rounded-full bg-[#f05a28] px-7 text-[18px] font-bold tracking-wide text-white shadow-[0_12px_28px_-12px_rgba(240,90,40,0.9)] transition hover:bg-[#ff6b37] disabled:cursor-wait disabled:opacity-60"
            >
              {status === "sending" ? "Sending..." : "Send it to the crew"}
              {status !== "sending" && <ArrowRight size={19} weight="bold" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Shrink a photo on the device before upload: long edge 1600px, JPEG
 * 0.82. A 4 MB phone shot becomes about 300 KB. If the browser can't
 * decode it (HEIC on desktop Chrome), send the original when it's
 * small enough, otherwise give up on that one file.
 */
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
