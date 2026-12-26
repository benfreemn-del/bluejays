"use client";

import { useState } from "react";
import { Broom } from "@phosphor-icons/react";
import type { ItemKey } from "./data";
import { Junk } from "./art";

/**
 * Drag the broom: a drawn garage goes from buried to swept. It is an
 * illustration and says so. Swap in a real before/after pair of the SAME
 * job when the owner has one (CLAUDE.md before/after rules).
 */

const PILE: [ItemKey, number, number, number][] = [
  ["fridge", 60, 250, 2.6], ["boxes", 205, 318, 2.3], ["mattress", 330, 262, 2.5], ["couch", 340, 345, 2.4],
  ["boxes", 610, 300, 2.4], ["lumber", 560, 236, 2.2], ["fridge", 790, 262, 2.4], ["brush", 700, 400, 2.2],
  ["boxes", 120, 430, 2.2], ["lumber", 270, 480, 2.4], ["couch", 530, 450, 2.3], ["mattress", 30, 545, 2.2], ["boxes", 800, 455, 2.1],
];

function Garage() {
  return (
    <>
      <path d="M0 0h1000v430H0z" fill="#dbe6ee" />
      <path d="M0 0h1000v54H0z" fill="#c3d3df" />
      <path d="M0 430h1000v220H0z" fill="#b8c3cc" />
      <path d="M0 430h1000v12H0z" fill="#8fa1b0" />
      <path d="M330 442 180 650M670 442l150 208M500 442v208" stroke="#a3b0bb" strokeWidth="3" />
      {/* window onto the valley */}
      <g transform="translate(400 96)">
        <path d="M-10-10h220v150H-10z" fill="#fff" />
        <path d="M0 0h200v130H0z" fill="#f6c766" />
        <circle cx="128" cy="66" r="28" fill="#fff0c2" />
        <path d="m0 100 50-62 34 40 40-52 76 74v30H0z" fill="#34547d" />
        <path d="m50 38 15 18-9 8-10-6-11 6zM124 26l17 19-10 10-9-7-12 9z" fill="#fff" />
        <path d="M0 104h200v26H0z" fill="#17324f" />
        <path d="M96 0h8v130h-8z" fill="#fff" />
      </g>
      {/* pegboard + bench */}
      <path d="M690 104h236v128H690z" fill="#c99a5f" />
      <path d="M728 124v66M718 124h20M780 128v78M770 128q10-14 20 0" stroke="#3a4a5d" strokeWidth="9" strokeLinecap="round" fill="none" />
      <circle cx="850" cy="160" r="26" fill="none" stroke="#d8402b" strokeWidth="9" />
      <path d="M668 300h282v20H668z" fill="#8f653a" />
      <path d="M684 320h18v122h-18zM916 320h18v122h-18z" fill="#744f2b" />
      {/* tidy shelf */}
      <path d="M62 150h252v12H62zM62 262h252v12H62z" fill="#744f2b" />
      <path d="M84 98h62v52H84zM162 108h52v42h-52zM232 92h60v58h-60z" fill="#1f8a92" />
      <path d="M84 212h70v50H84zM172 206h56v56h-56zM244 218h52v44h-52z" fill="#e8a91f" />
    </>
  );
}

export default function Sweep() {
  const [pos, setPos] = useState(56);
  return (
    <div className="relative aspect-[4/3.4] select-none overflow-hidden rounded-3xl shadow-[0_40px_80px_-45px_rgba(0,0,0,0.9)] ring-[6px] ring-white sm:aspect-[1000/650]">
      <svg viewBox="0 0 1000 650" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <Garage />
        <path d="M250 560h420M340 600h300" stroke="#dbe3e9" strokeWidth="9" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 1000 650" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} aria-hidden="true">
        <Garage />
        <path d="M0 0h1000v650H0z" fill="#0d2240" opacity="0.24" />
        {PILE.map(([k, x, y, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${(i % 3) * 4 - 4})`}><Junk kind={k} /></g>
        ))}
      </svg>
      <span className="sv-display absolute left-4 top-4 rounded-lg bg-[#e8a91f] px-3 py-1.5 text-[17px] font-bold text-[#0d2240]">After</span>
      <span className="sv-display absolute right-4 top-4 rounded-lg bg-[#0d2240] px-3 py-1.5 text-[17px] font-bold text-white">Before</span>
      <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-[62%] inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0d2240] shadow-xl"><Broom size={34} weight="fill" /></span>
      </div>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Sweep the garage: drag to compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
