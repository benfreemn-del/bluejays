"use client";

import { useState } from "react";
import { SIZES, SIZE_KEYS, type SizeKey } from "./data";
import { useSize } from "./size-context";

function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4 text-[17px] font-semibold">
        {label} <span className="lh-wide shrink-0 text-[24px] font-extrabold tabular-nums">{value} ft</span>
      </span>
      <input type="range" className="lh-range mt-2" min={min} max={max} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

/** Draws the visitor's back yard to scale and drops the chosen size into it. */
export default function YardFit() {
  const { size, setSize } = useSize();
  const [w, setW] = useState(60);
  const [d, setD] = useState(50);
  const [gap, setGap] = useState(10);

  /** Tries both ways round, long side along the yard first. */
  const place = (k: SizeKey) => {
    const s = SIZES[k];
    const iw = w - gap * 2;
    const id = d - gap * 2;
    if (s.w <= iw && s.d <= id) return { pw: s.w, pd: s.d };
    if (s.d <= iw && s.w <= id) return { pw: s.d, pd: s.w };
    return null;
  };
  const s = SIZES[size];
  const spot = place(size);
  const fits = SIZE_KEYS.filter(place);
  const scale = Math.min(470 / w, 330 / d);
  const W = w * scale;
  const D = d * scale;
  const ox = (520 - W) / 2;
  const oy = (340 - D) / 2 + 34;

  return (
    <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1fr_1.35fr]">
      <div className="space-y-8">
        <Slider label="Back yard, side to side" value={w} min={20} max={150} onChange={setW} />
        <Slider label="Back yard, house to back line" value={d} min={20} max={150} onChange={setD} />
        <Slider label="Space to keep clear at the edges" value={gap} min={0} max={30} onChange={setGap} />
        <div className="flex flex-wrap gap-2" role="group" aria-label="House size">
          {SIZE_KEYS.map((k) => (
            <button key={k} type="button" aria-pressed={k === size} onClick={() => setSize(k)} className="lh-chip lh-chip-dark">{k} sq ft</button>
          ))}
        </div>
      </div>
      <div>
        <svg viewBox="0 0 520 380" className="block h-auto w-full" role="img" aria-label={spot ? `A ${s.sqft} square foot home fits in this yard` : `A ${s.sqft} square foot home does not fit in this yard`}>
          <text x={260} y={oy - 12} textAnchor="middle" fontSize={16} fontWeight={700} fill="#e7ede8">Your house is on this side</text>
          <rect x={ox} y={oy} width={W} height={D} rx={3} fill="#34604f" stroke="#e7ede8" strokeWidth={3} />
          {gap > 0 && W > gap * 2 * scale && D > gap * 2 * scale && (
            <rect x={ox + gap * scale} y={oy + gap * scale} width={W - gap * 2 * scale} height={D - gap * 2 * scale} fill="none" stroke="#a9c1ff" strokeWidth={2} strokeDasharray="8 6" />
          )}
          {spot ? (
            <g>
              <rect className="lh-unit" x={ox + W / 2 - (spot.pw * scale) / 2} y={oy + D / 2 - (spot.pd * scale) / 2} width={spot.pw * scale} height={spot.pd * scale} fill="#f6c51b" />
              <text x={260} y={oy + D / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#14211d">{spot.pw} × {spot.pd}</text>
            </g>
          ) : (
            <text x={260} y={oy + D / 2 + 6} textAnchor="middle" fontSize={18} fontWeight={800} fill="#fff">Too tight</text>
          )}
        </svg>
        <p className="mt-5 text-[20px] font-bold leading-snug" aria-live="polite">
          {spot
            ? `${s.sqft} sq ft fits, with about ${(w * d - s.sqft).toLocaleString("en-US")} sq ft of yard left over.`
            : fits.length
              ? `${s.sqft} sq ft won't fit, but ${fits.join(" or ")} will.`
              : "Tight at these numbers. An attached unit could be the better route."}
        </p>
        <p className="mt-2 text-[16px] leading-relaxed text-white/80">
          This is a rough picture, not a permit answer. Setbacks, septic, wells and slopes all change it, and that&rsquo;s what a site visit is for.
        </p>
      </div>
    </div>
  );
}
