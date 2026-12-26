"use client";

import { useEffect, useState } from "react";
import { ChatCircleText, List, Phone, X } from "@phosphor-icons/react";
import { BUSINESS } from "./data";
import { Mark } from "./art";

const LINKS = [
  { href: "#load", label: "Price calculator" },
  { href: "#services", label: "Services" },
  { href: "#how", label: "How it works" },
  { href: "#area", label: "Area" },
];

/**
 * Sticky header, the Call / Text / Quote thumb bar on phones, and the two
 * scroll jobs for the page: hero parallax (--sv-y) and .sv-reveal.
 */
export default function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    let raf = 0;
    const paint = () => {
      raf = 0;
      setSolid(window.scrollY > 40);
      if (window.scrollY < 1200) hero?.style.setProperty("--sv-y", String(window.scrollY));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("sv-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll(".sv-reveal").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 text-white transition-colors duration-300 ${solid ? "bg-[#0d2240] shadow-[0_10px_30px_-15px_rgba(0,0,0,0.7)]" : ""}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3" aria-label={`${BUSINESS.fullName}, home`}>
            <Mark size={46} />
            <span className="sv-display min-w-0 leading-none">
              <span className="block text-[22px] font-extrabold sm:text-[26px]">Sky Valley</span>
              <span className="mt-0.5 block text-[13px] font-semibold text-[#ffd978] sm:text-[15px]">Hauling &amp; Transport</span>
            </span>
          </a>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-[16px] font-semibold text-white/90 transition hover:text-[#ffd978]">{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={BUSINESS.phoneHref} className="sv-btn sv-btn-gold !hidden !min-h-[48px] !px-5 md:!inline-flex">
              <Phone size={20} weight="fill" /> {BUSINESS.phoneDisplay}
            </a>
            <button type="button" onClick={() => setOpen(true)} className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#081629]/60 ring-1 ring-white/30 lg:hidden" aria-label="Open menu" aria-expanded={open}>
              <List size={24} weight="bold" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#0d2240] text-white lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-16 items-center justify-end px-4">
            <button type="button" autoFocus onClick={() => setOpen(false)} className="inline-flex h-12 w-12 items-center justify-center rounded-xl ring-1 ring-white/30" aria-label="Close menu">
              <X size={24} weight="bold" />
            </button>
          </div>
          <nav className="flex flex-col px-7 pt-2" aria-label="Mobile">
            {[...LINKS, { href: "#quote", label: "Send photos" }].map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="sv-display border-b border-white/15 py-4 text-[28px] font-bold">{l.label}</a>
            ))}
            <a href={BUSINESS.phoneHref} className="sv-btn sv-btn-gold mt-8"><Phone size={22} weight="fill" /> Call {BUSINESS.phoneDisplay}</a>
          </nav>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-50 bg-[#0d2240] px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 text-white shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.6)] md:hidden">
        <div className="sv-display grid grid-cols-3 gap-2 text-[17px] font-bold">
          <a href={BUSINESS.phoneHref} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-white/15"><Phone size={19} weight="fill" /> Call</a>
          <a href={BUSINESS.smsHref} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-white/15"><ChatCircleText size={19} weight="fill" /> Text</a>
          <a href="#quote" className="flex h-12 items-center justify-center rounded-xl bg-[#e8a91f] text-[#0d2240]">Get a quote</a>
        </div>
      </div>
    </>
  );
}
