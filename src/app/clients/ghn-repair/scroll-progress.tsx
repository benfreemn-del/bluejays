"use client";

import { useEffect, useRef } from "react";

/**
 * Phones can't recolor the native scroll indicator (iOS Safari draws its
 * own), so a thin bar along the top fills green-to-white as you scroll.
 * Replaces the site-wide BlueJays blue bar on GHN pages (see
 * components/ScrollProgressBar HIDE_PATTERNS).
 * Writes the transform straight to the DOM: no re-renders on scroll.
 */
export default function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-white/[0.06]">
      <div
        ref={bar}
        className="h-full origin-left"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #8fe04e 0%, #c9f0a6 60%, #ffffff 100%)",
          boxShadow: "0 0 8px rgba(143, 224, 78, 0.6)",
        }}
      />
    </div>
  );
}
