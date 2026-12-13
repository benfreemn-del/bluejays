/**
 * Home-base "radar": northwest Kansas and the Colorado line, drawn to
 * scale from real coordinates (equirectangular, lon -102.55..-100.55,
 * lat 38.30..39.55, x squeezed by cos 39°). Towns are placed by their
 * actual lat/long; I-70 and K-27 run through the real towns they connect.
 * The sweep is decoration. No range claims: the rings carry no mileage.
 */

const W = 600;
const H = 482;
const px = (lon: number) => ((lon + 102.55) / 2.0) * W;
const py = (lat: number) => ((39.55 - lat) / 1.25) * H;

const HOME = { x: px(-101.752), y: py(38.898) };

const TOWNS: { name: string; lon: number; lat: number; dx?: number; dy?: number; anchor?: "start" | "end" | "middle" }[] = [
  { name: "Goodland", lon: -101.71, lat: 39.351, dx: 10, dy: 4 },
  { name: "Colby", lon: -101.052, lat: 39.396, dx: 10, dy: 4 },
  { name: "Oakley", lon: -100.864, lat: 39.133, dx: -10, dy: 18, anchor: "end" },
  { name: "Tribune", lon: -101.753, lat: 38.47, dx: 10, dy: 4 },
  { name: "Leoti", lon: -101.358, lat: 38.48, dx: 10, dy: 4 },
  { name: "Scott City", lon: -100.907, lat: 38.482, dx: 0, dy: 20, anchor: "middle" },
  { name: "Burlington", lon: -102.269, lat: 39.306, dx: 10, dy: 4 },
  { name: "Cheyenne Wells", lon: -102.353, lat: 38.821, dx: 10, dy: 16 },
];

const I70 = [
  [-102.55, 39.29],
  [-102.269, 39.306],
  [-101.71, 39.351],
  [-101.052, 39.396],
  [-100.864, 39.133],
  [-100.55, 39.09],
];
const K27 = [
  [-101.71, 39.55],
  [-101.71, 39.351],
  [-101.752, 38.898],
  [-101.753, 38.47],
  [-101.753, 38.3],
];

const path = (pts: number[][]) => pts.map(([lon, lat], i) => `${i ? "L" : "M"}${px(lon).toFixed(1)},${py(lat).toFixed(1)}`).join(" ");

export default function RadarMap() {
  const stateLine = px(-102.0515);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Map of northwest Kansas with Sharon Springs, home base of GHN Repair, at the center">
      <defs>
        <radialGradient id="ghn-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8fe04e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#8fe04e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ghn-wedge" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8fe04e" stopOpacity="0" />
          <stop offset="100%" stopColor="#8fe04e" stopOpacity="0.35" />
        </linearGradient>
        <pattern id="ghn-grid" width="30" height="30" patternUnits="userSpaceOnUse">
          <path d="M30 0H0V30" fill="none" stroke="#ffffff" strokeOpacity="0.05" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#ghn-grid)" />
      <circle cx={HOME.x} cy={HOME.y} r="230" fill="url(#ghn-glow)" />
      {[60, 120, 180, 240].map((r) => (
        <circle key={r} cx={HOME.x} cy={HOME.y} r={r} fill="none" stroke="#8fe04e" strokeOpacity="0.22" strokeDasharray="2 5" />
      ))}
      <g className="ghn-sweep" style={{ transformOrigin: `${HOME.x}px ${HOME.y}px` }}>
        <path d={`M${HOME.x},${HOME.y} L${HOME.x + 260},${HOME.y} A260,260 0 0,0 ${HOME.x + 260 * Math.cos(-0.6)},${HOME.y + 260 * Math.sin(-0.6)} Z`} fill="url(#ghn-wedge)" />
      </g>

      {/* State line */}
      <line x1={stateLine} y1="0" x2={stateLine} y2={H} stroke="#ffffff" strokeOpacity="0.35" strokeDasharray="8 6" />
      <text x={stateLine - 8} y={H - 14} textAnchor="end" className="ghn-map-label" opacity="0.55">COLORADO</text>
      <text x={stateLine + 8} y={H - 14} className="ghn-map-label" opacity="0.55">KANSAS</text>

      {/* Roads */}
      <path d={path(I70)} fill="none" stroke="#d8a64a" strokeOpacity="0.55" strokeWidth="2.5" />
      <path d={path(K27)} fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" />
      <g transform={`translate(${px(-101.4)},${py(39.385)})`}>
        <rect x="-15" y="-10" width="30" height="20" rx="4" fill="#d8a64a" />
        <text x="0" y="4.5" textAnchor="middle" className="ghn-map-shield">I-70</text>
      </g>

      {TOWNS.map((t) => (
        <g key={t.name}>
          <circle cx={px(t.lon)} cy={py(t.lat)} r="3.5" fill="#ece7da" fillOpacity="0.8" />
          <text x={px(t.lon) + (t.dx ?? 10)} y={py(t.lat) + (t.dy ?? 4)} textAnchor={t.anchor ?? "start"} className="ghn-map-town">
            {t.name}
          </text>
        </g>
      ))}

      {/* Home */}
      <circle cx={HOME.x} cy={HOME.y} r="9" fill="#8fe04e" className="ghn-ping" style={{ transformOrigin: `${HOME.x}px ${HOME.y}px` }} />
      <circle cx={HOME.x} cy={HOME.y} r="7" fill="#8fe04e" stroke="#0b0d0a" strokeWidth="2.5" />
      <text x={HOME.x + 14} y={HOME.y - 10} className="ghn-map-home">SHARON SPRINGS</text>
      <text x={HOME.x + 14} y={HOME.y + 8} className="ghn-map-label" fill="#8fe04e">HOME BASE</text>
    </svg>
  );
}
