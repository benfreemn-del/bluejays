"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SIZES, SIZE_KEYS } from "./data";
import { useSize } from "./size-context";

/**
 * The hero: an isometric backyard home drawn to scale from its footprint in
 * feet, in five stages. Nothing is an image, so a size change redraws it.
 */

const STAGES = [
  { name: "Layout", note: "String lines and stakes. Walk it now and see how big it really is." },
  { name: "Foundation", note: "Forms set, inspected and poured." },
  { name: "Framing", note: "Walls stood, rafters up. From here on it looks like a house." },
  { name: "Dried in", note: "Wrapped, roofed and windows set, so the rain stops mattering." },
  { name: "Finished", note: "Siding, trim, lights on. Hand over the keys." },
];

const C30 = Math.cos(Math.PI / 6);
const S = 9.2; // pixels per foot
type P3 = [number, number, number];
const pr = ([x, y, z]: P3): [number, number] => [(x - y) * C30 * S, (x + y) * 0.5 * S - z * S];
const pts = (a: P3[]) => a.map((p) => pr(p).map((n) => n.toFixed(1)).join(",")).join(" ");
const line = (a: P3, b: P3) => {
  const [x1, y1] = pr(a);
  const [x2, y2] = pr(b);
  return { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1) };
};
const steps = (from: number, to: number, gap: number) => {
  const n = Math.max(1, Math.round((to - from) / gap));
  return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
};

function Tree({ x, y, h, tone }: { x: number; y: number; h: number; tone: string }) {
  const tier = (top: number, bottom: number, half: number) =>
    `${x},${y - h * top} ${x + h * half},${y - h * bottom} ${x - h * half},${y - h * bottom}`;
  return (
    <g fill={tone}>
      <rect x={x - 3} y={y - h * 0.14} width={6} height={h * 0.14} fill="#4b3a2b" />
      <polygon points={tier(0.72, 0.1, 0.2)} />
      <polygon points={tier(0.88, 0.36, 0.155)} />
      <polygon points={tier(1, 0.6, 0.105)} />
    </g>
  );
}

function House({ w, d, stage }: { w: number; d: number; stage: number }) {
  const B = 1; // top of slab
  const H = 10; // top of wall
  const R = H + d * 0.3; // ridge
  const O = 1.6; // overhang
  const m = d / 2;
  const E = H - (O * (R - H)) / m; // eave height at the overhang
  const on = (n: number) => `lh-stage ${stage >= n ? "is-on" : ""}`;

  const studsX = steps(0, w, 2);
  const studsY = steps(0, d, 2);
  const roofAt = (y: number) => H + (R - H) * (1 - Math.abs(y - m) / m);
  const delay = (ms: number) => ({ transitionDelay: `${ms}ms` });

  const F = (x0: number, x1: number, z0: number, z1: number): P3[] => [[x0, d, z0], [x1, d, z0], [x1, d, z1], [x0, d, z1]];
  const G = (y0: number, y1: number, z0: number, z1: number): P3[] => [[w, y0, z0], [w, y1, z0], [w, y1, z1], [w, y0, z1]];

  const doorX = w * 0.5 - 1.5;
  const frontWin: [number, number][] = [[w * 0.1, w * 0.1 + 5], [w * 0.74, w * 0.74 + 5]];
  const gable: P3[] = [[w, 0, B], [w, d, B], [w, d, H], [w, m, R], [w, 0, H]];
  const roofFront: P3[] = [[-O, d + O, E], [w + O, d + O, E], [w + O, m, R], [-O, m, R]];
  // The far slope still shows past the ridge at this viewing angle.
  const roofBack: P3[] = [[-O, -O, E], [w + O, -O, E], [w + O, m, R], [-O, m, R]];
  const deck = { x0: doorX - 3.5, x1: doorX + 6.5, y1: d + 6 };
  const stakes: [number, number][] = [[-2, -2], [w + 2, -2], [w + 2, d + 2], [-2, d + 2]];

  return (
    <g>
      {/* Stage 0: the layout, always underneath */}
      <polygon points={pts([[-3, -3, 0], [w + 3, -3, 0], [w + 3, d + 3, 0], [-3, d + 3, 0]])} fill="#c7b493" opacity={0.6} />
      <polygon points={pts([[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0]])} fill="none" stroke="#2d5bd7" strokeWidth={2.5} strokeDasharray="7 5" />
      <g className={`lh-fade ${stage < 3 ? "is-on" : ""}`}>
        {stakes.map(([x, y]) => (
          <line key={`${x},${y}`} {...line([x, y, 0], [x, y, 3])} stroke="#a8743a" strokeWidth={5} strokeLinecap="round" />
        ))}
        <polygon points={pts(stakes.map(([x, y]) => [x, y, 2.2] as P3))} fill="none" stroke="#2d5bd7" strokeWidth={1.6} />
      </g>

      {/* Stage 1: slab */}
      <g className={on(1)}>
        <polygon points={pts(F(0, w, 0, B))} fill="#a9b0ac" />
        <polygon points={pts(G(0, d, 0, B))} fill="#8d9591" />
        <polygon points={pts([[0, 0, B], [w, 0, B], [w, d, B], [0, d, B]])} fill="#d5dad7" />
      </g>

      {/* Stage 2: framing. Each member draws itself, a little after the last. */}
      <g className={`${on(2)} lh-frame`}>
        <g stroke="#b98547" strokeWidth={2.6}>
          {studsX.map((x, i) => <line key={`b${i}`} pathLength={1} style={delay(i * 18)} {...line([x, 0, B], [x, 0, H])} />)}
          {studsY.map((y, i) => <line key={`l${i}`} pathLength={1} style={delay(i * 18)} {...line([0, y, B], [0, y, roofAt(y)])} />)}
          <line pathLength={1} {...line([0, 0, H], [w, 0, H])} />
          <line pathLength={1} {...line([0, 0, H], [0, d, H])} />
        </g>
        <g stroke="#dca961" strokeWidth={3.4}>
          {studsX.map((x, i) => <line key={`f${i}`} pathLength={1} style={delay(150 + i * 24)} {...line([x, d, B], [x, d, H])} />)}
          {studsY.map((y, i) => <line key={`r${i}`} pathLength={1} style={delay(200 + i * 24)} {...line([w, y, B], [w, y, roofAt(y)])} />)}
          {[B + 0.15, H - 0.3, H].map((z) => (
            <g key={z}>
              <line pathLength={1} {...line([0, d, z], [w, d, z])} />
              <line pathLength={1} {...line([w, 0, z], [w, d, z])} />
            </g>
          ))}
        </g>
        <g stroke="#e8bd7c" strokeWidth={3}>
          {studsX.map((x, i) => (
            <g key={`t${i}`}>
              <line pathLength={1} style={delay(420 + i * 26)} {...line([x, -O, E], [x, m, R])} />
              <line pathLength={1} style={delay(460 + i * 26)} {...line([x, d + O, E], [x, m, R])} />
            </g>
          ))}
          <line pathLength={1} style={delay(600)} strokeWidth={5} {...line([0, m, R], [w, m, R])} />
        </g>
      </g>

      {/* Stage 3: wrap, windows and underlayment */}
      <g className={on(3)}>
        <polygon points={pts(roofBack)} fill="#6d797d" />
        <polygon points={pts(F(0, w, B, H))} fill="#e9eff2" />
        <polygon points={pts(gable)} fill="#d3dce1" />
        {[4, 7].map((z) => (
          <g key={z} stroke="#2d5bd7" strokeOpacity={0.28} strokeWidth={2}>
            <line {...line([0, d, z], [w, d, z])} />
            <line {...line([w, 0, z], [w, d, z])} />
          </g>
        ))}
        {frontWin.map(([a, b]) => <polygon key={a} points={pts(F(a, b, 4, 8.2))} fill="#33464d" stroke="#fff" strokeWidth={3} />)}
        <polygon points={pts(F(doorX, doorX + 3, B, 8))} fill="#33464d" />
        <polygon points={pts(G(m - 3, m + 3, 4, 8.2))} fill="#2a3b41" stroke="#fff" strokeWidth={3} />
        <polygon points={pts(roofFront)} fill="#5b666a" />
        {[0.33, 0.66].map((t) => (
          <line key={t} stroke="#79858a" strokeWidth={1.5} {...line([-O, d + O - (m + O) * t, E + (R - E) * t], [w + O, d + O - (m + O) * t, E + (R - E) * t])} />
        ))}
      </g>

      {/* Stage 4: siding, standing seam, deck, lights */}
      <g className={on(4)}>
        <polygon points={pts(roofBack)} fill="#4d6067" />
        {steps(-O, w + O, 1.7).map((x, i) => <line key={i} stroke="#64797f" strokeWidth={1.6} {...line([x, -O, E], [x, m, R])} />)}
        <polygon points={pts(F(0, w, B, H))} fill="#2b5a4c" />
        {steps(0, w, 1.6).map((x, i) => <line key={i} stroke="#234b3f" strokeWidth={1.6} {...line([x, d, B], [x, d, H])} />)}
        <polygon points={pts(gable)} fill="#1f4438" />
        {steps(0, d, 1.6).map((y, i) => <line key={i} stroke="#18372d" strokeWidth={1.6} {...line([w, y, B], [w, y, roofAt(y)])} />)}

        {frontWin.map(([a, b]) => (
          <g key={a}>
            <polygon points={pts(F(a - 0.35, b + 0.35, 3.65, 8.55))} fill="#f3f1e8" />
            <polygon points={pts(F(a, b, 4, 8.2))} fill="#ffd981" />
            <line stroke="#f3f1e8" strokeWidth={2.5} {...line([(a + b) / 2, d, 4], [(a + b) / 2, d, 8.2])} />
          </g>
        ))}
        <polygon points={pts(F(doorX - 0.35, doorX + 3.35, B, 8.35))} fill="#f3f1e8" />
        <polygon points={pts(F(doorX, doorX + 3, B, 8))} fill="#f6c51b" />
        <polygon points={pts(F(doorX + 0.6, doorX + 2.4, 5, 7.3))} fill="#fff0bf" />
        <polygon points={pts(G(m - 3.35, m + 3.35, 3.65, 8.55))} fill="#dcdacf" />
        <polygon points={pts(G(m - 3, m + 3, 4, 8.2))} fill="#f3c660" />
        <line stroke="#dcdacf" strokeWidth={2.5} {...line([w, m, 4], [w, m, 8.2])} />

        <polygon points={pts([[deck.x0, deck.y1, 0], [deck.x1, deck.y1, 0], [deck.x1, deck.y1, B], [deck.x0, deck.y1, B]])} fill="#8a5a30" />
        <polygon points={pts([[deck.x1, d, 0], [deck.x1, deck.y1, 0], [deck.x1, deck.y1, B], [deck.x1, d, B]])} fill="#74491f" />
        <polygon points={pts([[deck.x0, d, B], [deck.x1, d, B], [deck.x1, deck.y1, B], [deck.x0, deck.y1, B]])} fill="#c98f52" />
        {steps(d, deck.y1, 1).map((y, i) => <line key={i} stroke="#a87139" strokeWidth={1.2} {...line([deck.x0, y, B], [deck.x1, y, B])} />)}

        <polygon points={pts(roofFront)} fill="#3a4a50" />
        {steps(-O, w + O, 1.7).map((x, i) => <line key={i} stroke="#52656c" strokeWidth={1.6} {...line([x, d + O, E], [x, m, R])} />)}
        <polyline points={pts([[-O, d + O, E], [w + O, d + O, E], [w + O, m, R], [w + O, -O, E]])} fill="none" stroke="#f3f1e8" strokeWidth={4.5} strokeLinejoin="round" />

        {([[w * 0.1, d + 2.4], [w * 0.22, d + 2.2], [w * 0.92, d + 2.3]] as [number, number][]).map(([x, y], i) => {
          const [cx, cy] = pr([x, y, 0.8]);
          return <ellipse key={i} cx={cx} cy={cy} rx={17} ry={13} fill={i % 2 ? "#4f7f52" : "#3f6d47"} />;
        })}
      </g>
    </g>
  );
}

export default function BuildHouse() {
  const { size, setSize } = useSize();
  const [stage, setStage] = useState(0);
  const touched = useRef(false);
  const { w, d, sqft } = SIZES[size];

  // Build once on load, then hand the tape to the visitor.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const plan: [number, number][] = calm ? [[0, 4]] : [[700, 1], [1600, 2], [3100, 3], [4400, 4]];
    const timers = plan.map(([ms, n]) => setTimeout(() => !touched.current && setStage(n), ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  const pull = (n: number) => {
    touched.current = true;
    setStage(n);
  };

  // Center the house in a fixed viewBox whatever its footprint.
  const shift = useMemo(() => {
    const [cx, cy] = pr([w / 2, d / 2, 3]);
    return `translate(${(370 - cx).toFixed(1)} ${(318 - cy).toFixed(1)})`;
  }, [w, d]);

  return (
    <div>
      <svg viewBox="0 0 740 530" role="img" aria-label={`Drawing of a ${sqft} square foot backyard home at the ${STAGES[stage].name.toLowerCase()} stage`} className="block h-auto w-full">
        <ellipse cx={370} cy={365} rx={365} ry={160} fill="#b7c8ab" />
        <ellipse cx={370} cy={357} rx={345} ry={146} fill="#c9d7bc" />
        <Tree x={70} y={330} h={250} tone="#497666" />
        <Tree x={130} y={290} h={265} tone="#305548" />
        <Tree x={205} y={255} h={225} tone="#3f6a5b" />
        <Tree x={540} y={255} h={250} tone="#3f6a5b" />
        <Tree x={610} y={290} h={275} tone="#305548" />
        <Tree x={675} y={325} h={215} tone="#497666" />
        <g transform={shift}>
          <House w={w} d={d} stage={stage} />
        </g>
      </svg>

      <div className="lh-panel">
        <div className="flex items-center justify-between gap-4">
          <p className="lh-wide text-[20px] font-extrabold leading-none sm:text-[24px]" aria-live="polite">{STAGES[stage].name}</p>
          <div className="flex gap-1.5" role="group" aria-label="House size in square feet">
            {SIZE_KEYS.map((k) => (
              <button key={k} type="button" aria-pressed={k === size} onClick={() => setSize(k)} className="lh-chip">
                {k}<span className="hidden sm:inline"> sq ft</span>
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2 min-h-[44px] text-[16px] leading-snug opacity-80">{STAGES[stage].note}</p>

        <div className="lh-tape" style={{ ["--pull" as string]: stage / 4 }}>
          <div className="lh-tape-blade" aria-hidden="true" />
          <input
            type="range"
            min={0}
            max={4}
            step={1}
            value={stage}
            onChange={(e) => pull(Number(e.target.value))}
            aria-label="Pull the tape to build the house"
            aria-valuetext={STAGES[stage].name}
          />
        </div>
        <p className="mt-2 text-center text-[14px] font-semibold opacity-75">Pull the tape to build it</p>
      </div>
    </div>
  );
}
