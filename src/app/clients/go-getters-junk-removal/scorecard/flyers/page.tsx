/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Calculator, Camera, ChatCircleText, Check, Phone, Star } from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import { Bubbles } from "../../ocean";
import { ASSET } from "../../data";
import { CRITERIA, FACT_SOURCES, SORTED, WEBSITE_FACTS, total } from "../data";

export const metadata: Metadata = {
  title: { absolute: "Flyers | Go Getter's scorecard" },
  robots: { index: false, follow: false },
};

/**
 * Three 1080x1350 info flyers (#flyer-1..3) that get screenshotted to
 * PNG and texted/emailed alongside the preview link. Fixed pixel sizes
 * on purpose: this page is a print plate, not a responsive page.
 */

const SITE = "bluejayportfolio.com/clients/go-getters-junk-removal";

function Card({ id, children, light = false }: { id: string; children: React.ReactNode; light?: boolean }) {
  return (
    <div
      id={id}
      className={`relative isolate flex h-[1350px] w-[1080px] shrink-0 flex-col overflow-hidden p-[72px] ${light ? "gg-sand text-[#0a1f44]" : "gg-ocean text-white"}`}
    >
      {!light && <div className="gg-rays" aria-hidden="true" />}
      {!light && <Bubbles count={16} seed={id.length * 7} />}
      {children}
    </div>
  );
}

function Footer({ light = false }: { light?: boolean }) {
  return (
    <div className={`mt-auto flex items-center justify-between border-t pt-7 ${light ? "border-[#0a1f44]/15" : "border-white/20"}`}>
      <div className="flex items-center gap-4">
        <img src={`${ASSET}/clownfish-360.webp`} alt="" className="h-14 w-auto" />
        <div>
          <p className="gg-display text-[30px] font-extrabold leading-none">Go Getter&rsquo;s new website</p>
          <p className={`mt-1 text-[22px] ${light ? "text-[#0a1f44]/60" : "text-white/70"}`}>{SITE}</p>
        </div>
      </div>
      <p className={`flex items-center gap-2 text-[20px] font-semibold ${light ? "text-[#0a1f44]/55" : "text-white/60"}`}>
        <BluejayLogo size={26} /> BlueJays
      </p>
    </div>
  );
}

export default function FlyersPage() {
  return (
    <main className="flex flex-col items-center gap-10 bg-[#111] py-10">
      {/* 1 · The scorecard */}
      <Card id="flyer-1">
        <p className="gg-display text-[28px] font-bold tracking-[0.24em] text-[#ffb08c]">Missoula junk removal websites, scored</p>
        <h1 className="gg-display mt-3 text-[92px] font-extrabold leading-[0.86]">
          The biggest fish
          <span className="block text-[#ffb08c]">in the pond.</span>
        </h1>
        <p className="mt-5 text-[25px] leading-snug text-white/80">
          Every junk removal site serving Missoula, scored 0 to 24 on what turns a visitor into a booked job.
        </p>
        <ol className="mb-8 mt-8 space-y-[10px]">
          {SORTED.map((r) => {
            const t = total(r);
            return (
              <li key={r.name} className={`rounded-2xl px-6 py-[10px] ${r.ours ? "bg-[#f05a28] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]" : "bg-white/[0.08] ring-1 ring-white/12"}`}>
                <div className="flex items-baseline justify-between">
                  <p className={`text-[25px] font-bold ${r.ours ? "text-white" : "text-white/90"}`}>
                    {r.name} <span className="text-[19px] font-medium text-white/55">· {r.kind}</span>
                  </p>
                  <p className="gg-display text-[34px] font-extrabold leading-none">
                    {t}
                    <span className="text-[22px] opacity-60">/24</span>
                  </p>
                </div>
                <div className={`mt-2 h-[10px] overflow-hidden rounded-full ${r.ours ? "bg-white/30" : "bg-white/10"}`}>
                  <div className={`h-full rounded-full ${r.ours ? "bg-white" : "bg-[#3b8ff0]"}`} style={{ width: `${(t / 24) * 100}%` }} />
                </div>
              </li>
            );
          })}
        </ol>
        <Footer />
      </Card>

      {/* 2 · Why a website */}
      <Card id="flyer-2" light>
        <p className="gg-display text-[28px] font-bold tracking-[0.24em] text-[#f05a28]">Website vs. no website</p>
        <h1 className="gg-display mt-4 text-[96px] font-extrabold leading-[0.88]">
          Your 69 reviews send people looking for your website.
        </h1>
        <p className="mt-6 text-[30px] leading-snug text-[#0a1f44]/70">Right now they find someone else&rsquo;s.</p>
        <div className="mt-12 grid grid-cols-2 gap-6">
          {WEBSITE_FACTS.map((f) => (
            <div key={f.big} className="rounded-[28px] bg-white p-8 shadow-[0_24px_50px_-35px_rgba(6,39,90,0.6)]">
              <p className="gg-display text-[100px] font-extrabold leading-none text-[#1e6fd9]">{f.big}</p>
              <p className="mt-3 text-[27px] font-semibold leading-snug">{f.small}</p>
              <p className="mt-4 text-[17px] font-bold uppercase tracking-[0.14em] text-[#0a1f44]/40">{f.src}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-[17px] leading-snug text-[#0a1f44]/45">{FACT_SOURCES}</p>
        <Footer light />
      </Card>

      {/* 3 · What's on it */}
      <Card id="flyer-3">
        <p className="gg-display text-[28px] font-bold tracking-[0.24em] text-[#ffb08c]">Built for Go Getter&rsquo;s</p>
        <h1 className="gg-display mt-4 text-[100px] font-extrabold leading-[0.86]">
          A website that
          <span className="block text-[#ffb08c]">books the job.</span>
        </h1>
        <div className="relative mt-10 h-[540px]">
          <div className="absolute left-0 top-0 w-[760px] overflow-hidden rounded-[22px] bg-[#0a1f44] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] ring-[6px] ring-white/15">
            <div className="flex gap-2 bg-[#0a1f44] px-4 py-3">
              {[0, 1, 2].map((i) => <span key={i} className="h-3 w-3 rounded-full bg-white/25" />)}
            </div>
            <img src={`${ASSET}/flyer/site-desktop.jpg`} alt="" className="block w-full" />
          </div>
          <div className="absolute right-0 top-[40px] h-[480px] w-[236px] overflow-hidden rounded-[38px] border-[10px] border-[#0b1630] bg-[#0b1630] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.8)]">
            <img src={`${ASSET}/flyer/site-phone.jpg`} alt="" className="block w-full rounded-[30px]" />
          </div>
        </div>
        <ul className="mb-8 mt-4 grid grid-cols-2 gap-x-8 gap-y-5">
          {[
            { Icon: Calculator, t: "Instant price calculator" },
            { Icon: Camera, t: "Send-us-photos job form" },
            { Icon: Phone, t: "Tap to call on every screen" },
            { Icon: ChatCircleText, t: "Tap to text a photo" },
            { Icon: Star, t: "5.0 reviews up front" },
            { Icon: Check, t: "Hours, towns and services" },
          ].map(({ Icon, t }) => (
            <li key={t} className="flex items-center gap-4 text-[28px] font-semibold">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f05a28]">
                <Icon size={30} weight="fill" />
              </span>
              {t}
            </li>
          ))}
        </ul>
        <Footer />
      </Card>
      {/* 4 · Where the 24 comes from */}
      <Card id="flyer-4" light>
        <p className="gg-display text-[28px] font-bold tracking-[0.24em] text-[#f05a28]">How the scorecard works</p>
        <h1 className="gg-display mt-3 text-[84px] font-extrabold leading-[0.88]">
          12 things. 2 points each.
          <span className="block text-[#1e6fd9]">That&rsquo;s the 24.</span>
        </h1>
        <p className="mt-4 text-[24px] leading-snug text-[#0a1f44]/70">
          2 if a site does it right, 1 if it partly does, 0 if it&rsquo;s missing. Every site scored the same way.
        </p>
        <ol className="mb-7 mt-7 grid grid-cols-2 gap-x-5 gap-y-[12px]">
          {CRITERIA.map((c, i) => (
            <li key={c.key} className="rounded-[18px] bg-white px-5 py-[12px] shadow-[0_14px_30px_-26px_rgba(6,39,90,0.7)]">
              <p className="gg-display text-[27px] font-bold leading-none">
                <span className="mr-2 text-[#1e6fd9]">{i + 1}.</span>
                {c.short}
              </p>
              <p className="mt-[7px] text-[17px] leading-snug text-[#0a1f44]/75">
                <span className="font-bold text-[#1e6fd9]">2 pts </span>
                {c.full}
              </p>
              <p className="mt-[3px] text-[17px] leading-snug text-[#0a1f44]/55">
                <span className="font-bold text-[#b4410f]">1 pt </span>
                {c.half}
              </p>
            </li>
          ))}
        </ol>
        <Footer light />
      </Card>
    </main>
  );
}
