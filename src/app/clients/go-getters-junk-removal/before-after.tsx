"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { PHOTO } from "./data";

/** Drag (or arrow-key) slider: the same shed, before and after a cleanout. */
export default function BeforeAfter() {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative aspect-[4/5] select-none overflow-hidden rounded-3xl bg-[#0a1f44] shadow-[0_30px_70px_-40px_rgba(6,39,90,0.8)] sm:aspect-[5/4]">
      <img
        src={PHOTO("yard-cleared-after", true)}
        alt="After: the yard beside the red shed, cleared and swept"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img
          src={PHOTO("shed-cleanout-before", true)}
          alt="Before: the same shed with an exercise bike, dresser and junk piled outside"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <span className="gg-display absolute left-4 top-4 rounded-full bg-[#0a1f44]/80 px-3 py-1 text-[14px] font-bold tracking-[0.18em] text-white backdrop-blur">Before</span>
      <span className="gg-display absolute right-4 top-4 rounded-full bg-[#f05a28] px-3 py-1 text-[14px] font-bold tracking-[0.18em] text-white">After</span>
      <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#0a1f44] shadow-lg">
          <CaretLeft size={16} weight="bold" />
          <CaretRight size={16} weight="bold" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Slide to compare before and after"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
