/** Hand-drawn style botanical SVGs for Crowne & Company. Pure SVG: crisp, tiny, no image requests. */

const INK = "#4f5d45";
const ROSE = "#c99189";
const GOLD = "#b8935a";

export function Crown({ size = 44, color = GOLD }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 60 43" aria-hidden="true">
      <path d="M5 34 2 10l14 11L30 3l14 18 14-11-3 24z" fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M6 40h48" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="2.5" cy="8.5" r="2.4" fill={color} />
      <circle cx="30" cy="2.6" r="2.4" fill={color} />
      <circle cx="57.5" cy="8.5" r="2.4" fill={color} />
      <circle cx="30" cy="26" r="3" fill={ROSE} />
    </svg>
  );
}

export function Fern({ className = "", color = INK }: { className?: string; color?: string }) {
  const leaves = Array.from({ length: 11 }, (_, i) => i);
  return (
    <svg className={className} viewBox="0 0 120 300" aria-hidden="true" fill="none">
      <path d="M60 296C58 220 62 120 60 8" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      {leaves.map((i) => {
        const y = 270 - i * 24;
        const len = 46 - i * 3.2;
        return (
          <g key={i}>
            <path d={`M60 ${y}c-${len * 0.5}-6-${len}-${16 + i}-${len}-${30 + i}c${len * 0.3} 4 ${len * 0.75} 14 ${len} ${30 + i}z`} fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.6" />
            <path d={`M60 ${y}c${len * 0.5}-6 ${len}-${16 + i} ${len}-${30 + i}c-${len * 0.3} 4-${len * 0.75} 14-${len} ${30 + i}z`} fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1.6" />
          </g>
        );
      })}
    </svg>
  );
}

export function Daisy({ className = "", petal = "#fffaf3", center = GOLD, stroke = INK }: { className?: string; petal?: string; center?: string; stroke?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx="50" cy="24" rx="7.5" ry="20" fill={petal} stroke={stroke} strokeWidth="1.4" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="11" fill={center} stroke={stroke} strokeWidth="1.4" />
      <circle cx="46" cy="46" r="2" fill={stroke} opacity=".35" />
      <circle cx="54" cy="52" r="2" fill={stroke} opacity=".35" />
    </svg>
  );
}

export function Sprig({ className = "", color = INK, berry = ROSE }: { className?: string; color?: string; berry?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 120" aria-hidden="true" fill="none">
      <path d="M8 104C60 92 120 64 192 14" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      {[
        [40, 95, -30], [70, 84, -40], [100, 70, -45], [130, 54, -50], [158, 37, -55],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y - 14} rx="7" ry="15" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.5" transform={`rotate(${r} ${x} ${y})`} />
          <ellipse cx={x + 6} cy={y + 10} rx="6" ry="13" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.5" transform={`rotate(${r + 100} ${x} ${y})`} />
        </g>
      ))}
      {[[178, 30], [186, 20], [170, 22]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill={berry} stroke={color} strokeWidth="1.2" />
      ))}
    </svg>
  );
}

export function Wildflower({ className = "", color = INK, bloom = ROSE }: { className?: string; color?: string; bloom?: string }) {
  return (
    <svg className={className} viewBox="0 0 90 220" aria-hidden="true" fill="none">
      <path d="M45 216C44 160 47 100 45 50" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M45 150c-14-6-24-20-26-36 12 4 22 16 26 36zM45 120c14-6 22-18 24-32-12 4-20 14-24 32z" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.5" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <ellipse key={r} cx="45" cy="30" rx="9" ry="16" fill={bloom} fillOpacity=".85" stroke={color} strokeWidth="1.3" transform={`rotate(${r} 45 44)`} />
      ))}
      <circle cx="45" cy="44" r="7" fill={GOLD} stroke={color} strokeWidth="1.3" />
    </svg>
  );
}

/** Teacup: the "grandma's house" category mark. */
export function Teacup({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true" fill="none">
      <path d="M18 30h66c0 26-14 42-33 42S18 56 18 30z" fill="#fffaf3" stroke={INK} strokeWidth="2.2" />
      <path d="M84 38c14-2 18 14 4 20-3 1-7 1-10 0" stroke={INK} strokeWidth="2.2" />
      <path d="M8 78c20 6 76 6 100 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M30 44c4 4 10 4 14 0M56 44c4 4 10 4 14 0" stroke={ROSE} strokeWidth="2" strokeLinecap="round" />
      <circle cx="51" cy="52" r="4" fill={ROSE} />
      <path d="M40 22c-4-6 4-10 0-16M54 22c-4-6 4-10 0-16" stroke={INK} strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Hanger: the vintage category mark. */
export function Hanger({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 90" aria-hidden="true" fill="none">
      <path d="M60 30c-8 0-8-12 0-14 7-2 12 6 6 11-3 2-6 4-6 7L10 72c-4 3-2 8 3 8h94c5 0 7-5 3-8L60 34" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="60" cy="58" r="6" fill={ROSE} />
      <path d="M54 58c-8-6-6-14 0-12M66 58c8-6 6-14 0-12" stroke={INK} strokeWidth="1.5" />
    </svg>
  );
}

/** Scalloped lace edge used between sections. */
export function Scallop({ fill = "#efe3d1", flip = false }: { fill?: string; flip?: boolean }) {
  return (
    <svg className="cc-scallop" viewBox="0 0 1200 28" preserveAspectRatio="none" aria-hidden="true" style={flip ? { transform: "scaleY(-1)" } : undefined}>
      <path d={`M0 28V14${"a20 14 0 0 1 40 0".repeat(30)}V28z`} fill={fill} />
    </svg>
  );
}

/** The hero composition: an arched window framing a botanical arrangement. */
export function ArchArt() {
  return (
    <div className="cc-arch" aria-hidden="true">
      <div className="cc-arch-inner">
        <Fern className="cc-a-fern1" />
        <Fern className="cc-a-fern2" color="#7f8f6e" />
        <Wildflower className="cc-a-wf1" />
        <Wildflower className="cc-a-wf2" bloom="#e7c3b4" />
        <Sprig className="cc-a-sprig" />
        <Daisy className="cc-a-daisy1" />
        <Daisy className="cc-a-daisy2" petal="#f6dcd3" />
        <Daisy className="cc-a-daisy3" />
        <div className="cc-a-crown"><Crown size={70} /></div>
      </div>
    </div>
  );
}
