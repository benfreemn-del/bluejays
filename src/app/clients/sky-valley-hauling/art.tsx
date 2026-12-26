/**
 * Hand-drawn vector art for Sky Valley, in the language of their logo:
 * navy + gold, sun arc, snowy Cascades, evergreens, the road, the white
 * pickup with SV on the door and the dark dump trailer.
 *
 * Everything is deterministic (no Math.random) so server and client
 * markup match, and no element ids are used so pieces can repeat safely.
 */
import type { ItemKey } from "./data";

const r1 = (n: number) => Math.round(n * 10) / 10;

/* ─────────────── junk ─────────────── */

/** Each piece is drawn from its own top-left at the size in LOAD_ITEMS. */
export function Junk({ kind }: { kind: ItemKey }) {
  switch (kind) {
    case "couch":
      return (
        <g>
          <rect x="10" y="0" width="98" height="36" rx="10" fill="#b4532f" />
          <rect x="14" y="26" width="44" height="18" rx="5" fill="#d06a41" />
          <rect x="60" y="26" width="44" height="18" rx="5" fill="#d06a41" />
          <rect x="0" y="16" width="18" height="36" rx="8" fill="#9a4325" />
          <rect x="100" y="16" width="18" height="36" rx="8" fill="#9a4325" />
          <rect x="12" y="42" width="94" height="11" rx="3" fill="#863a1f" />
          <path d="M14 53h6v5h-6zM98 53h6v5h-6z" fill="#3b2013" />
        </g>
      );
    case "mattress":
      return (
        <g>
          <rect width="112" height="30" rx="8" fill="#eef3f8" />
          <path d="M0 15h112" stroke="#a9bdd2" strokeWidth="3" />
          <path d="M14 6v18M31 6v18M48 6v18M65 6v18M82 6v18M99 6v18" stroke="#c8d6e4" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case "fridge":
      return (
        <g>
          <rect width="52" height="82" rx="6" fill="#dfe6ec" />
          <rect x="34" width="18" height="82" rx="6" fill="#c3ced8" />
          <path d="M0 29h52" stroke="#8fa0b0" strokeWidth="3" />
          <path d="M9 11v11M9 38v19" stroke="#6d7f90" strokeWidth="4" strokeLinecap="round" />
          <path d="M5 82h8v2H5zM39 82h8v2h-8z" fill="#44525f" />
        </g>
      );
    case "boxes":
      return (
        <g>
          <rect x="0" y="32" width="40" height="34" rx="2" fill="#c8924f" />
          <rect x="41" y="36" width="31" height="30" rx="2" fill="#b57f3f" />
          <rect x="16" y="0" width="38" height="31" rx="2" fill="#dba864" />
          <path d="M16 32h8v12h-8zM53 36h7v10h-7zM31 0h8v11h-8z" fill="#efd3a2" />
        </g>
      );
    case "brush":
      return (
        <g>
          <path d="M0 48C4 30 16 34 20 22c6 6 10-14 24-16 6 6 14-10 26-2 4 10 14 6 18 18 10 2 14 14 16 26z" fill="#3f7a4a" />
          <path d="M12 48c4-12 14-10 18-20 8 6 16-10 26-8 6 8 14 4 20 14 6 2 10 6 12 14z" fill="#5a9a5e" />
          <path d="M8 44 34 20M26 46 58 16M52 46 78 18M74 46l20-18" stroke="#6b4a2b" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      );
    case "lumber":
      return (
        <g>
          <path d="M0 26h116v9H0z" fill="#b98a55" />
          <path d="M8 16h104v9H8z" fill="#d3a56d" />
          <path d="m4 13 106-13 1 8L5 21z" fill="#e4bd8a" />
          <path d="M0 26h12v9H0zM8 16h10v9H8z" fill="#8f653a" />
          <path d="m60 4 26-3 2 34H64z" fill="#dfe4e8" />
        </g>
      );
  }
}

/* ─────────────── the rig ─────────────── */

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#0b1524" />
      <g className="sv-wheel">
        <circle r={r * 0.58} fill="#d5dde5" />
        <circle r={r * 0.4} fill="#7e8d9d" />
        {[0, 60, 120].map((a) => (
          <rect key={a} x={-r * 0.54} y={-r * 0.07} width={r * 1.08} height={r * 0.14} fill="#d5dde5" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r={r * 0.13} fill="#e8a91f" />
    </g>
  );
}

/** White SV pickup pulling the loaded dump trailer, facing right. 800 x 250. */
export function Rig() {
  return (
    <g>
      <ellipse cx="400" cy="238" rx="392" ry="9" fill="#040b16" opacity="0.35" />
      {/* load */}
      <g transform="translate(36 34)"><Junk kind="boxes" /></g>
      <g transform="translate(112 42)"><Junk kind="couch" /></g>
      <g transform="translate(238 16)"><Junk kind="fridge" /></g>
      <g transform="translate(292 50)"><Junk kind="brush" /></g>
      <g transform="translate(118 14)"><Junk kind="mattress" /></g>
      {/* trailer */}
      <path d="M16 92h396l-14 92H30z" fill="#1b2735" />
      <path d="M12 84h404v13H12z" fill="#2d3d50" />
      <path d="M76 97v87M142 97v87M208 97v87M274 97v87M340 97v87" stroke="#2d3d50" strokeWidth="9" />
      <path d="M26 156h378" stroke="#e8a91f" strokeWidth="5" />
      <path d="M24 184h384l42 16h52v9h-56l-44-14H24z" fill="#101a27" />
      <path d="M140 186a62 34 0 0 1 134 0z" fill="#101a27" />
      <Wheel x={174} y={208} r={28} />
      <Wheel x={240} y={208} r={28} />
      <path d="M14 162h12v16H14z" fill="#d8402b" />
      {/* pickup */}
      <path d="M494 118h132l28-52q5-9 16-9h52q11 0 18 9l32 47 22 7q12 4 12 17v53q0 8-8 8H502q-8 0-8-8z" fill="#fbfcfd" />
      <path d="M494 172h312v18q0 8-8 8H502q-8 0-8-8z" fill="#d9e1e9" />
      <path d="M646 113 668 73q3-5 9-5h16v45zM703 68h17q7 0 11 6l27 39h-55z" fill="#17314f" />
      <path d="m710 74 12 0 26 37h-12z" fill="#3a628c" />
      <path d="M640 118v68M698 118v74M766 120v30" stroke="#c0ccd8" strokeWidth="3" />
      <path d="M494 118h132" stroke="#b7c4d1" strokeWidth="5" />
      <path d="M708 128h13" stroke="#8393a4" strokeWidth="5" strokeLinecap="round" />
      <text x="669" y="164" textAnchor="middle" fontSize="33" fontWeight="800" fill="#0d2240" style={{ fontFamily: "var(--font-sv-display)" }}>SV</text>
      <path d="M648 172h42" stroke="#e8a91f" strokeWidth="5" />
      <path d="M786 134h20v16h-14q-6 0-6-6z" fill="#ffd978" />
      <path d="M494 132h9v24h-9z" fill="#d8402b" />
      <path d="M784 184h26v12h-26z" fill="#8393a4" />
      <path d="M516 198a40 40 0 0 1 80 0zM716 198a40 40 0 0 1 80 0z" fill="#0f1d30" />
      <Wheel x={556} y={204} r={32} />
      <Wheel x={756} y={204} r={32} />
    </g>
  );
}

/* ─────────────── the valley ─────────────── */

/** One snow-capped Cascade: lit side, shaded side, ragged snow line. */
function Peak({ x, y, half, base, lit, shade, snow = true }: { x: number; y: number; half: number; base: number; lit: string; shade: string; snow?: boolean }) {
  const h = base - y;
  const L = (t: number) => r1(x - half * t);
  const R = (t: number) => r1(x + half * t);
  const Y = (t: number) => r1(y + h * t);
  return (
    <g>
      <path d={`M${x} ${y}L${L(0.22)} ${Y(0.26)}L${L(0.38)} ${Y(0.34)}L${L(1)} ${base}H${R(1)}L${R(0.52)} ${Y(0.46)}L${R(0.3)} ${Y(0.33)}Z`} fill={lit} />
      <path d={`M${x} ${y}L${R(0.3)} ${Y(0.33)}L${R(0.52)} ${Y(0.46)}L${R(1)} ${base}H${L(0.12)}L${R(0.16)} ${Y(0.62)}L${L(0.05)} ${Y(0.36)}Z`} fill={shade} />
      {snow && (
        <>
          <path d={`M${x} ${y}L${L(0.22)} ${Y(0.26)}L${L(0.38)} ${Y(0.34)}L${L(0.3)} ${Y(0.42)}L${L(0.2)} ${Y(0.35)}L${L(0.13)} ${Y(0.5)}L${L(0.05)} ${Y(0.36)}Z`} fill="#fffaf0" />
          <path d={`M${x} ${y}L${R(0.3)} ${Y(0.33)}L${R(0.38)} ${Y(0.38)}L${R(0.3)} ${Y(0.47)}L${R(0.2)} ${Y(0.37)}L${R(0.1)} ${Y(0.48)}L${L(0.05)} ${Y(0.36)}Z`} fill="#b9cbe0" />
        </>
      )}
    </g>
  );
}

/** A standing row of evergreens. Height varies by a fixed wobble. */
export function Trees({ from, to, base, size, gap, fill, seed = 1 }: { from: number; to: number; base: number; size: number; gap: number; fill: string; seed?: number }) {
  let d = "";
  for (let i = 0, x = from; x < to; i++, x += gap) {
    const wob = Math.abs(Math.sin((i + 1) * 12.9898 * seed));
    const h = size * (0.62 + wob * 0.5);
    const w = h * 0.24;
    const cx = x + (wob - 0.5) * gap * 0.6;
    const p = (dx: number, t: number) => `${r1(cx + dx * w)} ${r1(base - h * (1 - t))}`;
    d += `M${p(0, 0)}L${p(0.42, 0.3)}L${p(0.2, 0.28)}L${p(0.7, 0.6)}L${p(0.36, 0.57)}L${p(1, 0.93)}L${p(0.12, 0.9)}L${p(0.12, 1.04)}L${p(-0.12, 1.04)}L${p(-0.12, 0.9)}L${p(-1, 0.93)}L${p(-0.36, 0.57)}L${p(-0.7, 0.6)}L${p(-0.2, 0.28)}L${p(-0.42, 0.3)}Z`;
  }
  return <path d={d} fill={fill} />;
}

const BOX = { viewBox: "0 0 1600 700", preserveAspectRatio: "xMidYMax slice" } as const;

/** Sunrise over the Cascades. Layers drift apart as the page scrolls (--sv-y). */
export function Valley() {
  return (
    <div className="sv-valley" aria-hidden="true">
      <div className="sv-sunwrap">
        <div className="sv-sunrays" />
        <div className="sv-sun" />
      </div>
      <svg {...BOX} className="sv-layer" style={{ "--k": 0.22 } as React.CSSProperties}>
        <Peak x={150} y={405} half={300} base={620} lit="#4a6c95" shade="#34547d" />
        <Peak x={600} y={385} half={300} base={620} lit="#4a6c95" shade="#34547d" />
        <Peak x={1400} y={205} half={360} base={620} lit="#55789f" shade="#3a5b84" />
        <Peak x={1010} y={305} half={250} base={620} lit="#4a6c95" shade="#34547d" />
      </svg>
      <svg {...BOX} className="sv-layer" style={{ "--k": 0.13 } as React.CSSProperties}>
        <Peak x={390} y={455} half={330} base={650} lit="#28496f" shade="#1d3a5d" snow={false} />
        <Peak x={820} y={430} half={330} base={650} lit="#28496f" shade="#1d3a5d" snow={false} />
        <Peak x={1250} y={370} half={330} base={650} lit="#28496f" shade="#1d3a5d" snow={false} />
        <Peak x={-20} y={460} half={300} base={650} lit="#28496f" shade="#1d3a5d" snow={false} />
        <Peak x={1620} y={360} half={260} base={650} lit="#28496f" shade="#1d3a5d" snow={false} />
        <Trees from={-20} to={1640} base={545} size={62} gap={19} fill="#17324f" seed={1.3} />
        <path d="M0 540h1600v160H0z" fill="#17324f" />
      </svg>
      <svg {...BOX} className="sv-layer" style={{ "--k": 0.05 } as React.CSSProperties}>
        {/* the river, catching the sun */}
        <path d="M0 556c260-16 430 16 700 4s560-22 900 2v50H0z" fill="#1f8a92" />
        <path d="M905 563h330M860 575h250M990 586h340" stroke="#ffe3a0" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
        <path d="M80 574h210M340 584h170M1390 573h140" stroke="#7fd0d2" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        <Trees from={-10} to={430} base={612} size={150} gap={44} fill="#0e2540" seed={2.1} />
        <Trees from={1270} to={1640} base={612} size={165} gap={46} fill="#0e2540" seed={3.4} />
        <path d="M0 596c300-14 560 12 860 4s520-10 740 2v98H0z" fill="#0e2540" />
      </svg>
      <svg {...BOX} className="sv-layer">
        <path d="M0 622h1600v78H0z" fill="#16202d" />
        <path d="M0 624h1600" stroke="#3a4a5d" strokeWidth="4" />
        <path className="sv-dashes" d="M-120 668h1840" stroke="#e8a91f" strokeWidth="6" strokeDasharray="56 40" />
      </svg>
      <div className="sv-rig">
        <svg viewBox="0 0 800 250"><g className="sv-bounce"><Rig /></g></svg>
      </div>
    </div>
  );
}

/** Round badge drawn after their logo. Swap for the real file when it arrives. */
export function Mark({ size = 48 }: { size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="50" cy="50" r="49" fill="#fff" />
      <circle cx="50" cy="50" r="45" fill="#0d2240" />
      <path d="M22 52a28 28 0 0 1 56 0z" fill="#e8a91f" />
      <path d="M8.5 66 30 34l9 12 13-20 15 22 8-9 16.5 27z" fill="#fff" />
      <path d="m52 26 15 22 8-9 16.5 27H60l-6-16 3-8z" fill="#9fb6cf" />
      <path d="M5.200 58Q50 52 94.800 58A45 45 0 0 1 5.200 58z" fill="#14305a" />
      <path d="M44 56h11l19 32a45 45 0 0 1-46 1.5z" fill="#0a1729" />
      <path d="m49.500 59 1 6m.5 6 1 8m.5 5 .4 6" stroke="#e8a91f" strokeWidth="3" />
      <path d="m18 48 8 14h-4l7 11H7l7-11h-4zM84 46l8 14h-4l5 11H74l6-11h-4z" fill="#1d6b52" />
    </svg>
  );
}

/** Treeline edge between two sections: `fill` is the section below. */
export function Treeline({ fill, seed = 1 }: { fill: string; seed?: number }) {
  return (
    <svg viewBox="0 0 1600 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[56px] w-full sm:h-[84px]">
      <Trees from={-10} to={1620} base={80} size={64} gap={25} fill={fill} seed={seed} />
      <path d="M0 72h1600v18H0z" fill={fill} />
    </svg>
  );
}
