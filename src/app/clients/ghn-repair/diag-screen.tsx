"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { FIELD_LOG } from "./data";

const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * The hero's "in-cab display": cycles through real jobs from Dalton's
 * Facebook posts like a diagnostic readout. Unit, fault, a diagnosing
 * bar, then the fix. Reduced-motion users get the finished card, no
 * typing. The arrows under it flip jobs by hand: the picked job shows
 * finished and holds for a while before the auto-cycle picks back up.
 */
export default function DiagScreen() {
  const [i, setI] = useState(0);
  const [step, setStep] = useState(0); // 0 unit, 1 fault, 2 diag, 3 fixed
  const [held, setHeld] = useState(false); // true after an arrow click
  const L = FIELD_LOG.length;
  const reduced = useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);
  const phase = reduced ? 3 : step;

  useEffect(() => {
    if (reduced) {
      const t = setInterval(() => setI((n) => (n + 1) % L), held ? 12000 : 6000);
      return () => clearInterval(t);
    }
    const waits = [700, 1100, 1700, held ? 9000 : 3600];
    const t = setTimeout(() => {
      if (step < 3) setStep(step + 1);
      else {
        setStep(0);
        setHeld(false);
        setI((n) => (n + 1) % L);
      }
    }, waits[step]);
    return () => clearTimeout(t);
  }, [step, reduced, held, i, L]);

  const go = (d: number) => {
    setI((n) => (n + d + L) % L);
    setStep(3);
    setHeld(true);
  };

  const e = FIELD_LOG[i];
  return (
    <>
    <div className="ghn-screen" aria-live="off">
      <div className="flex items-center justify-between border-b border-[var(--ghn-acid)]/20 px-4 py-2.5">
        <span className="ghn-mono text-[11px] tracking-[0.2em] text-[var(--ghn-acid)]">GHN · FIELD LOG</span>
        <span className="ghn-mono flex items-center gap-1.5 text-[11px] tracking-[0.16em] text-white/50">
          <span className="ghn-blink inline-block h-2 w-2 rounded-full bg-[var(--ghn-acid)]" />
          {String(i + 1).padStart(2, "0")}/{String(FIELD_LOG.length).padStart(2, "0")}
        </span>
      </div>
      <div className="ghn-mono space-y-2.5 px-4 py-4 text-[13px] leading-snug sm:text-[14px]">
        <Line k="UNIT" v={`${e.machine} · ${e.kind.toUpperCase()}`} show={phase >= 0} />
        <Line k="FAULT" v={e.code} show={phase >= 1} warn />
        <div className={`transition-opacity duration-300 ${phase >= 2 ? "opacity-100" : "opacity-0"}`}>
          <span className="text-white/40">DIAG&nbsp;&nbsp;&nbsp;</span>
          <span className="inline-block h-2.5 w-[60%] overflow-hidden rounded-sm bg-white/10 align-middle">
            <span key={`${i}-${phase >= 2}`} className={`block h-full bg-[var(--ghn-acid)] ${phase >= 2 && !reduced ? "ghn-fill" : ""}`} style={reduced || phase >= 3 ? { width: "100%" } : undefined} />
          </span>
        </div>
        <div className={`transition-all duration-500 ${phase >= 3 ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}>
          <p className="text-[var(--ghn-acid)]">✓ FIXED · BACK IN THE FIELD</p>
          <p className="mt-1.5 font-sans text-[14px] leading-relaxed text-white/75">{e.fix}</p>
        </div>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous job"
        className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/30 text-white/70 transition hover:border-[var(--ghn-acid)] hover:text-[var(--ghn-acid)] active:scale-95"
      >
        <CaretLeft size={16} weight="bold" />
      </button>
      <p className="ghn-mono text-center text-[11px] tracking-[0.16em] text-white/65">REAL JOBS FROM THE FIELD</p>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next job"
        className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/30 text-white/70 transition hover:border-[var(--ghn-acid)] hover:text-[var(--ghn-acid)] active:scale-95"
      >
        <CaretRight size={16} weight="bold" />
      </button>
    </div>
    </>
  );
}

function Line({ k, v, show, warn }: { k: string; v: string; show: boolean; warn?: boolean }) {
  return (
    <p className={`transition-opacity duration-300 ${show ? "opacity-100" : "opacity-0"}`}>
      <span className="text-white/40">{k.padEnd(7, " ")}</span>
      <span className={warn ? "text-[var(--ghn-amber)]" : "text-white"}>{v}</span>
    </p>
  );
}
