"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { ChatCircleText, List, Phone, X } from "@phosphor-icons/react";
import { ASSET, BUSINESS } from "./data";

const LINKS = [
  { href: "#price", label: "Price" },
  { href: "#services", label: "What we haul" },
  { href: "#job", label: "Send photos" },
  { href: "#reviews", label: "Reviews" },
  { href: "#area", label: "Area" },
];

/**
 * Sticky header (transparent over the ocean hero, solid once you
 * scroll) plus a thumb-reach action bar on phones: Call · Text · Quote.
 * Also wires the scroll-reveal observer for every .gg-reveal block.
 */
export default function SiteNav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll(".gg-reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("gg-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("gg-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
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
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          solid
            ? "bg-[#0a1f44]/95 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)] backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label={`${BUSINESS.fullName}, home`}>
            <img
              src={`${ASSET}/clownfish-360.webp`}
              alt=""
              width={52}
              height={38}
              className="h-8 w-auto shrink-0 sm:h-10"
            />
            <span className="min-w-0 leading-none text-white">
              <span className="gg-display block truncate text-[19px] font-extrabold tracking-wide sm:text-[23px]">
                Go Getter&rsquo;s
              </span>
              <span className="gg-display block text-[11px] font-semibold tracking-[0.28em] text-[#ffb08c] sm:text-[12px]">
                Junk Removal
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="gg-display text-[15px] font-semibold tracking-[0.12em] text-white/85 transition hover:text-[#ffb08c]"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={BUSINESS.phoneHref}
              className="gg-display hidden items-center gap-2 rounded-full bg-[#f05a28] px-5 py-2.5 text-[16px] font-bold tracking-wide text-white shadow-[0_10px_24px_-10px_rgba(240,90,40,0.9)] transition hover:bg-[#ff6b37] md:inline-flex"
            >
              <Phone size={18} weight="fill" />
              {BUSINESS.phoneDisplay}
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white ring-1 ring-white/25 transition hover:bg-white/10 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <List size={24} weight="bold" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-[60] bg-[#06275a]/97 backdrop-blur-md lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div className="flex h-16 items-center justify-end px-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white ring-1 ring-white/25"
              aria-label="Close menu"
            >
              <X size={24} weight="bold" />
            </button>
          </div>
          <nav className="flex flex-col gap-1 px-7 pt-4" aria-label="Mobile">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="gg-display border-b border-white/10 py-4 text-[30px] font-bold tracking-wide text-white"
              >
                {l.label}
              </a>
            ))}
            <a
              href={BUSINESS.phoneHref}
              className="gg-display mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-[#f05a28] px-6 py-4 text-[20px] font-bold tracking-wide text-white"
            >
              <Phone size={22} weight="fill" /> Call {BUSINESS.phoneDisplay}
            </a>
          </nav>
        </div>
      )}

      {/* Phone action bar: always within thumb reach */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#0a1f44]/97 px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={BUSINESS.phoneHref}
            className="gg-display flex h-12 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-[16px] font-bold tracking-wide text-white active:bg-white/20"
          >
            <Phone size={19} weight="fill" /> Call
          </a>
          <a
            href={BUSINESS.smsHref}
            className="gg-display flex h-12 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-[16px] font-bold tracking-wide text-white active:bg-white/20"
          >
            <ChatCircleText size={19} weight="fill" /> Text
          </a>
          <a
            href="#price"
            className="gg-display flex h-12 items-center justify-center rounded-xl bg-[#f05a28] text-[16px] font-bold tracking-wide text-white active:bg-[#d94a1b]"
          >
            Get a price
          </a>
        </div>
      </div>
    </>
  );
}
