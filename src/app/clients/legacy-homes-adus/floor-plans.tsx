"use client";

import { COUNTY_URL, SIZES, SIZE_KEYS, type SizeKey } from "./data";
import { useSize } from "./size-context";

/** Sample layouts in feet. All three share one scale so they compare honestly. */
type Room = { x: number; y: number; w: number; h: number; name: string[] };
/** x, y, then the swing: up, left, right, or an open doorway. */
type Door = [number, number, "up" | "left" | "right" | "open"];
const PLANS: Record<SizeKey, { rooms: Room[]; doors: Door[] }> = {
  "480": {
    rooms: [
      { x: 0, y: 0, w: 15, h: 20, name: ["Kitchen", "and living"] },
      { x: 15, y: 0, w: 9, h: 7.5, name: ["Bath"] },
      { x: 15, y: 7.5, w: 9, h: 12.5, name: ["Sleep"] },
    ],
    doors: [[6, 20, "up"], [15, 3, "left"], [15, 14, "left"]],
  },
  "600": {
    rooms: [
      { x: 0, y: 0, w: 18, h: 20, name: ["Kitchen", "and living"] },
      { x: 18, y: 0, w: 12, h: 7.5, name: ["Bath", "and laundry"] },
      { x: 18, y: 7.5, w: 12, h: 12.5, name: ["Bedroom"] },
    ],
    doors: [[7.5, 20, "up"], [18, 3, "left"], [18, 14, "left"]],
  },
  "800": {
    rooms: [
      { x: 0, y: 0, w: 20, h: 16, name: ["Kitchen", "and living"] },
      { x: 20, y: 0, w: 12, h: 12.5, name: ["Bedroom"] },
      { x: 20, y: 12.5, w: 12, h: 12.5, name: ["Bedroom"] },
      { x: 0, y: 16, w: 11, h: 9, name: ["Bath", "and laundry"] },
      { x: 11, y: 16, w: 9, h: 9, name: ["Entry"] },
    ],
    doors: [[14, 25, "up"], [20, 8, "left"], [20, 16.5, "left"], [11, 16.5, "left"], [13.5, 16, "open"]],
  },
};

function Plan({ k }: { k: SizeKey }) {
  const { w, d, sqft } = SIZES[k];
  const { rooms, doors } = PLANS[k];
  const s = 10;
  return (
    <svg viewBox="-42 -42 372 302" className="block h-auto w-full" role="img" aria-label={`Sample ${sqft} square foot floor plan, ${w} by ${d} feet`}>
      <g stroke="#2d5bd7" strokeWidth={1.5} fill="#2d5bd7" fontSize={14} fontWeight={700}>
        <path d={`M0 -16H${w * s}M0 -22V-10M${w * s} -22V-10`} fill="none" />
        <text x={(w * s) / 2} y={-23} textAnchor="middle" stroke="none">{w} ft</text>
        <path d={`M-16 0V${d * s}M-22 0H-10M-22 ${d * s}H-10`} fill="none" />
        <text transform={`translate(-24 ${(d * s) / 2}) rotate(-90)`} textAnchor="middle" stroke="none">{d} ft</text>
      </g>
      {rooms.map((r, i) => {
        const cx = (r.x + r.w / 2) * s;
        const cy = (r.y + r.h / 2) * s + 5 - (r.name.length - 1) * 8;
        return (
          <g key={i}>
            <rect x={r.x * s} y={r.y * s} width={r.w * s} height={r.h * s} fill={i === 0 ? "#fff4c9" : "#ffffff"} stroke="#14211d" strokeWidth={3} />
            <text textAnchor="middle" fontSize={14} fontWeight={600} fill="#14211d">
              {r.name.map((t, j) => <tspan key={t} x={cx} y={cy + j * 17}>{t}</tspan>)}
            </text>
          </g>
        );
      })}
      <rect x={0} y={0} width={w * s} height={d * s} fill="none" stroke="#14211d" strokeWidth={7} />
      {doors.map(([x, y, swing], i) => {
        const px = x * s;
        const py = y * s;
        const flat = swing === "up" || swing === "open";
        const arc = { up: `M${px} ${py}v-30a30 30 0 0 1 30 30`, left: `M${px} ${py}h-30a30 30 0 0 0 30 30`, right: `M${px} ${py}h30a30 30 0 0 1 -30 30`, open: "" }[swing];
        return (
          <g key={i}>
            <line x1={px} y1={py} x2={flat ? px + 30 : px} y2={flat ? py : py + 30} stroke="#ffffff" strokeWidth={8} />
            {arc && <path d={arc} fill="none" stroke="#14211d" strokeWidth={1.4} opacity={0.5} />}
          </g>
        );
      })}
    </svg>
  );
}

export default function FloorPlans() {
  const { size, setSize } = useSize();
  return (
    <div className="mt-12 grid gap-x-10 gap-y-16 md:grid-cols-3">
      {SIZE_KEYS.map((k) => {
        const s = SIZES[k];
        return (
          <article key={k} className="flex flex-col">
            <Plan k={k} />
            <h3 className="lh-wide mt-4 text-[34px] font-extrabold leading-none">{s.sqft} sq ft</h3>
            <p className="mt-3 text-[18px] font-bold leading-snug">{s.fit}</p>
            <p className="mt-2 text-[17px] leading-relaxed opacity-80">{s.detail}</p>
            <p className="mt-3 text-[16px] leading-relaxed opacity-80">
              Kitsap County has a permit-ready plan this size, the {s.county}. Permit fees run about {s.fee},{" "}
              <a href={COUNTY_URL} target="_blank" rel="noopener noreferrer" className="lh-link">by the county&rsquo;s estimate</a>.
            </p>
            <div className="mt-auto pt-5">
              <button type="button" onClick={() => setSize(k)} aria-pressed={size === k} className="lh-btn-line">
                {size === k ? "Picked" : `Pick ${s.sqft}`}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
