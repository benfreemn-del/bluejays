/* eslint-disable @next/next/no-img-element -- decorative sprites */
/**
 * Underwater decoration for Go Getter's. All deterministic (no
 * Math.random) so server and client render the same markup, all
 * aria-hidden, all switched off by prefers-reduced-motion in gg.css.
 */
import { ASSET } from "./data";

/** Pseudo-random but stable: same seed, same layout every render. */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function Bubbles({ count = 18, seed = 1 }: { count?: number; seed?: number }) {
  return (
    <div className="gg-bubbles" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const r = (k: number) => seeded(seed * 100 + i * 7 + k);
        const size = 6 + Math.round(r(1) * 22);
        return (
          <span
            key={i}
            className="gg-bubble"
            style={{
              left: `${Math.round(r(2) * 100)}%`,
              width: size,
              height: size,
              animationDuration: `${9 + r(3) * 12}s`,
              animationDelay: `${-r(4) * 20}s`,
            }}
          />
        );
      })}
    </div>
  );
}

/** Clownfish (the logo mark) swimming right to left across the section. */
export function Swimmers({
  fish,
}: {
  fish: { top: string; width: number; duration: number; delay: number; opacity?: number }[];
}) {
  return (
    <>
      {fish.map((f, i) => (
        <div
          key={i}
          className="gg-swimmer"
          aria-hidden="true"
          style={{
            top: f.top,
            width: f.width,
            opacity: f.opacity ?? 1,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <img src={`${ASSET}/clownfish-360.webp`} alt="" width={360} height={265} />
        </div>
      ))}
    </>
  );
}

export function Seaweed({
  side,
  color = "#0f6b5c",
  height = 180,
}: {
  side: "left" | "right";
  color?: string;
  height?: number;
}) {
  const blades = side === "left" ? [0, 26, 50] : [0, 22, 48];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 z-0 hidden sm:block"
      style={{ [side]: 12, width: 90, height }}
    >
      {blades.map((x, i) => (
        <svg
          key={i}
          className="gg-weed"
          style={{
            left: x,
            height: height - i * 34,
            animationDelay: `${-i * 1.3}s`,
            animationDuration: `${4.5 + i}s`,
          }}
          viewBox="0 0 30 200"
          preserveAspectRatio="none"
          width="30"
        >
          <path
            d="M15 200 C 2 160, 28 130, 14 95 C 2 65, 26 40, 15 0 C 22 40, 8 68, 20 96 C 34 132, 10 160, 18 200 Z"
            fill={color}
            opacity={0.85 - i * 0.15}
          />
        </svg>
      ))}
    </div>
  );
}

/** Wavy edge between sections. `from` is the color above, `to` below. */
export function Wave({
  to,
  flip = false,
  className = "",
}: {
  to: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 ${flip ? "top-0 rotate-180" : "bottom-0"} h-[60px] overflow-hidden sm:h-[90px] ${className}`}
    >
      <svg
        className="gg-wave-anim absolute bottom-0 h-full"
        style={{ width: "200%" }}
        viewBox="0 0 2880 90"
        preserveAspectRatio="none"
      >
        <path
          d="M0 50 C 240 10, 480 90, 720 50 S 1200 10, 1440 50 S 1920 90, 2160 50 S 2640 10, 2880 50 V 90 H 0 Z"
          fill={to}
          opacity="0.45"
        />
      </svg>
      <svg className="absolute bottom-0 h-full w-full" viewBox="0 0 1440 90" preserveAspectRatio="none">
        <path d="M0 58 C 320 20, 560 92, 860 56 S 1260 26, 1440 52 V 90 H 0 Z" fill={to} />
      </svg>
    </div>
  );
}

/** Little bubble-trail divider used inside light sections. */
export function BubbleRule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-2 ${className}`}>
      {[6, 9, 12, 9, 6].map((s, i) => (
        <span
          key={i}
          className="rounded-full border border-[#1e6fd9]/40 bg-white"
          style={{ width: s, height: s }}
        />
      ))}
    </div>
  );
}
