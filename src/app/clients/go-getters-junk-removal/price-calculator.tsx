"use client";

/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { ArrowDown, Check, Minus, Plus } from "@phosphor-icons/react";
import {
  ASSET,
  BUSINESS,
  ESTIMATE_EVENT,
  EXTRAS,
  LOADS,
  priceEstimate,
  type ExtraKey,
  type LoadKey,
} from "./data";

/**
 * "Fishing for a price?" calculator. Pick how full the trailer gets,
 * add the awkward stuff, get a ballpark range. The trailer is drawn as
 * a fish tank whose water rises with the load, and the clownfish swims
 * in it. "Send this with my photos" hands the estimate to the job form.
 *
 * Numbers come from data.ts (PLACEHOLDER until Go Getter's sets theirs).
 */
export default function PriceCalculator() {
  const [load, setLoad] = useState<LoadKey>("quarter");
  const [extras, setExtras] = useState<Partial<Record<ExtraKey, number>>>({});

  const est = useMemo(() => priceEstimate(load, extras), [load, extras]);
  const fill = LOADS.find((l) => l.key === load)?.fill ?? 0.3;

  function bump(key: ExtraKey, delta: number, max = 9) {
    setExtras((prev) => {
      const n = Math.max(0, Math.min(max, (prev[key] ?? 0) + delta));
      return { ...prev, [key]: n };
    });
  }

  function sendToForm() {
    window.dispatchEvent(new CustomEvent(ESTIMATE_EVENT, { detail: est }));
    document.getElementById("job")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
      {/* ── Inputs ── */}
      <div className="rounded-3xl bg-white p-5 shadow-[0_30px_70px_-40px_rgba(6,39,90,0.5)] ring-1 ring-[#0a1f44]/5 sm:p-8">
        <p className="gg-display text-[14px] font-bold tracking-[0.2em] text-[#1e6fd9]">
          1 · How much stuff?
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {LOADS.map((l) => {
            const active = l.key === load;
            return (
              <button
                key={l.key}
                type="button"
                onClick={() => setLoad(l.key)}
                aria-pressed={active}
                className={`group relative overflow-hidden rounded-2xl border-2 px-3 py-3 text-left transition ${
                  active
                    ? "border-[#1e6fd9] bg-[#eaf3fe]"
                    : "border-[#0a1f44]/10 bg-white hover:border-[#1e6fd9]/50"
                }`}
              >
                <MiniTank fill={l.fill} active={active} />
                <span className="gg-display mt-2 block text-[18px] font-bold leading-none text-[#0a1f44]">
                  {l.label}
                </span>
                <span className="mt-1 block text-[13px] leading-snug text-[#0a1f44]/60">{l.sub}</span>
                {active && (
                  <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#1e6fd9] text-white">
                    <Check size={14} weight="bold" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="gg-display mt-7 text-[14px] font-bold tracking-[0.2em] text-[#1e6fd9]">
          2 · Anything tricky?
        </p>
        <ul className="mt-3 divide-y divide-[#0a1f44]/8 rounded-2xl border border-[#0a1f44]/10">
          {EXTRAS.map((e) => {
            const n = extras[e.key] ?? 0;
            return (
              <li key={e.key} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#0a1f44]">{e.label}</p>
                  <p className="text-[13px] text-[#0a1f44]/55">{e.sub}</p>
                </div>
                {e.per ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <StepBtn label={`One fewer ${e.label}`} onClick={() => bump(e.key, -1)} disabled={n === 0}>
                      <Minus size={16} weight="bold" />
                    </StepBtn>
                    <span className="gg-display w-7 text-center text-[22px] font-bold tabular-nums text-[#0a1f44]" aria-live="polite">
                      {n}
                    </span>
                    <StepBtn label={`One more ${e.label}`} onClick={() => bump(e.key, 1)}>
                      <Plus size={16} weight="bold" />
                    </StepBtn>
                  </div>
                ) : (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={n > 0}
                    aria-label={e.label}
                    onClick={() => bump(e.key, n > 0 ? -1 : 1, 1)}
                    className={`relative h-8 w-14 shrink-0 rounded-full transition ${
                      n > 0 ? "bg-[#f05a28]" : "bg-[#0a1f44]/15"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                        n > 0 ? "left-7" : "left-1"
                      }`}
                    />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* ── Result ── */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden rounded-3xl bg-[#0a1f44] p-6 text-white shadow-[0_30px_70px_-30px_rgba(6,39,90,0.8)] sm:p-8">
          <BigTank fill={fill} />
          <p className="gg-display mt-5 text-[14px] font-bold tracking-[0.22em] text-[#ffb08c]">
            Your ballpark
          </p>
          <p className="gg-display mt-1 text-[52px] font-extrabold leading-none tabular-nums sm:text-[60px]" aria-live="polite">
            ${est.low}
            <span className="mx-1.5 text-[34px] text-white/50 sm:text-[40px]">to</span>${est.high}
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-white/70">{est.summary.split(":")[0]}</p>
          <button
            type="button"
            onClick={sendToForm}
            className="gg-display mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f05a28] px-6 py-4 text-[19px] font-bold tracking-wide text-white shadow-[0_14px_30px_-12px_rgba(240,90,40,0.9)] transition hover:bg-[#ff6b37]"
          >
            Lock it in with photos <ArrowDown size={20} weight="bold" />
          </button>
          <a
            href={BUSINESS.smsHref}
            className="mt-3 block text-center text-[14px] font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
          >
            Or text a photo to {BUSINESS.phoneDisplay}
          </a>
          <p className="mt-5 border-t border-white/10 pt-4 text-[12px] leading-relaxed text-white/50">
            A ballpark, not a bill. Your real price is confirmed before any work starts, once the
            crew sees the pile in person or in your photos.
          </p>
        </div>
      </div>
    </div>
  );
}

function StepBtn({
  children,
  onClick,
  disabled,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1e6fd9]/30 text-[#1e6fd9] transition hover:bg-[#eaf3fe] disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/** Small trailer-tank icon on each load button. */
function MiniTank({ fill, active }: { fill: number; active: boolean }) {
  return (
    <svg viewBox="0 0 120 54" className="h-9 w-auto" aria-hidden="true">
      <rect x="2" y="4" width="96" height="36" rx="5" fill="#fff" stroke={active ? "#1e6fd9" : "#9fb3cf"} strokeWidth="3" />
      <rect
        x="5"
        y={7 + 30 * (1 - fill)}
        width="90"
        height={30 * fill}
        rx="2"
        fill={active ? "#3b8ff0" : "#b9d4f5"}
      />
      <path d="M98 30 h16" stroke={active ? "#1e6fd9" : "#9fb3cf"} strokeWidth="3" strokeLinecap="round" />
      <circle cx="28" cy="46" r="6" fill="#0a1f44" />
      <circle cx="72" cy="46" r="6" fill="#0a1f44" />
    </svg>
  );
}

/** The big trailer: a glass tank with rising water and a swimming fish. */
function BigTank({ fill }: { fill: number }) {
  const innerH = 150;
  const water = Math.max(0.06, fill) * innerH;
  return (
    <div className="relative mx-auto w-full max-w-[420px]" aria-hidden="true">
      <div className="relative ml-0 mr-[11%] h-[170px] rounded-2xl border-[5px] border-white/80 bg-white/[0.04] p-[5px]">
        <div className="relative h-full overflow-hidden rounded-[10px]">
          <div
            className="gg-fill absolute inset-x-0 bottom-0 overflow-hidden bg-gradient-to-b from-[#3b8ff0] to-[#1e6fd9]"
            style={{ height: water }}
          >
            <svg className="gg-wave-anim absolute -top-[9px] left-0 h-[12px]" style={{ width: "200%" }} viewBox="0 0 800 12" preserveAspectRatio="none">
              <path d="M0 6 Q 50 0 100 6 T 200 6 T 300 6 T 400 6 T 500 6 T 600 6 T 700 6 T 800 6 V 12 H 0 Z" fill="#3b8ff0" />
            </svg>
            {[18, 46, 71].map((l, i) => (
              <span key={i} className="gg-bubble" style={{ left: `${l}%`, width: 7 + i * 3, height: 7 + i * 3, animationDuration: `${3.5 + i}s`, animationDelay: `${-i}s` }} />
            ))}
          </div>
          <img
            src={`${ASSET}/clownfish-360.webp`}
            alt=""
            className="gg-fill absolute left-1/2 w-[78px] -translate-x-1/2 transition-[bottom] duration-700"
            style={{ bottom: Math.max(8, water - 52) }}
          />
        </div>
      </div>
      {/* hitch + wheels */}
      <div className="absolute right-0 top-[118px] h-[6px] w-[13%] rounded-full bg-white/80" />
      <div className="mt-[-12px] flex justify-around pr-[11%]">
        <span className="h-9 w-9 rounded-full border-[6px] border-[#1b2d55] bg-[#0b1630] shadow-[inset_0_0_0_6px_#40598f]" />
        <span className="h-9 w-9 rounded-full border-[6px] border-[#1b2d55] bg-[#0b1630] shadow-[inset_0_0_0_6px_#40598f]" />
      </div>
    </div>
  );
}
