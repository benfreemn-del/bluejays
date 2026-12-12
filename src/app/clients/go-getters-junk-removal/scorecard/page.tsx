/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { ArrowLeft, Check, Minus, X } from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import { Bubbles } from "../ocean";
import { ASSET } from "../data";
import { CRITERIA, FACT_SOURCES, SEARCH_FACTS, SORTED, WEBSITE_FACTS, total } from "./data";

export const metadata: Metadata = {
  title: { absolute: "Website Scorecard: Missoula Junk Removal | Go Getter's" },
  description: "How Go Getter's new website compares to every junk removal site serving Missoula, scored on the 12 things that turn visitors into booked jobs.",
  robots: { index: false, follow: false },
};

/**
 * Competitor scorecard for the Go Getter's pitch.
 *
 * Research 2026-12-11: every junk removal site that shows up for
 * Missoula was opened and scored 0 / 1 / 2 on the same 12 criteria.
 * Excluded: 1-800-GOT-JUNK (no Montana coverage), Clutter Cowboys and
 * 406 Clean Outs (no website, directory listings only), Pro Junk
 * Dispatch (national lead-gen, Atlanta office). Design was judged from
 * page content, so competitors cap at 1 there; we note that openly.
 */

function Mark({ v }: { v: number }) {
  if (v === 2)
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1e6fd9] text-white" aria-label="Full marks">
        <Check size={15} weight="bold" />
      </span>
    );
  if (v === 1)
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#ffd9c7] text-[#b4410f]" aria-label="Partial">
        <Minus size={15} weight="bold" />
      </span>
    );
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0a1f44]/8 text-[#0a1f44]/35" aria-label="Missing">
      <X size={13} weight="bold" />
    </span>
  );
}

export default function ScorecardPage() {
  const best = SORTED.filter((r) => !r.ours)[0];
  const localBest = SORTED.filter((r) => !r.ours && r.kind === "Local")[0];
  return (
    <main className="gg-sand min-h-screen">
      {/* Header */}
      <section className="gg-ocean relative overflow-hidden pb-20 pt-10 sm:pb-28 sm:pt-14">
        <div className="gg-rays" aria-hidden="true" />
        <Bubbles count={14} seed={21} />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <a href="/clients/go-getters-junk-removal" className="inline-flex items-center gap-2 text-[14px] font-semibold text-white/75 hover:text-white">
            <ArrowLeft size={16} weight="bold" /> Back to the site
          </a>
          <div className="mt-8 flex items-center gap-3">
            <img src={`${ASSET}/clownfish-360.webp`} alt="" className="h-12 w-auto" />
            <p className="gg-display text-[15px] font-bold tracking-[0.24em] text-[#ffb08c]">Missoula junk removal · Website scorecard</p>
          </div>
          <h1 className="gg-display mt-4 max-w-4xl text-[46px] font-extrabold leading-[0.9] text-white sm:text-[76px]">
            The biggest fish in the Missoula pond.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-white/80 sm:text-[19px]">
            We scored every junk removal website serving Missoula on the 12 things that turn a visitor into a
            booked job. Not just looks: can they call, text, see a price, send photos and trust you, in under a
            minute on their phone?
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              { big: "24/24", small: "Go Getter's new site" },
              { big: `${total(best)}/24`, small: `Best competitor (${best.name}, national)` },
              { big: `${total(localBest)}/24`, small: `Best local competitor (${localBest.name})` },
            ].map((s, i) => (
              <div key={s.small} className={`rounded-3xl p-5 ring-1 ${i === 0 ? "bg-[#f05a28] ring-[#f05a28]" : "bg-white/[0.07] ring-white/15"}`}>
                <p className="gg-display text-[54px] font-extrabold leading-none text-white">{s.big}</p>
                <p className="mt-1 text-[14px] font-semibold text-white/85">{s.small}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ranking */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="gg-display text-[38px] font-extrabold leading-none text-[#0a1f44] sm:text-[52px]">The ranking</h2>
        <p className="mt-2 text-[15px] text-[#0a1f44]/60">
          Out of 24 points: 12 things, 0 to 2 points each.{" "}
          <a href="#how-scored" className="font-semibold text-[#1e6fd9] underline-offset-4 hover:underline">Where the 24 comes from</a>
        </p>
        <ol className="mt-8 space-y-3">
          {SORTED.map((r, i) => {
            const t = total(r);
            return (
              <li key={r.name} className={`rounded-2xl p-4 sm:p-5 ${r.ours ? "bg-[#0a1f44] text-white shadow-[0_24px_60px_-30px_rgba(6,39,90,0.8)]" : "bg-white ring-1 ring-[#0a1f44]/6"}`}>
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className={`gg-display w-8 shrink-0 text-[26px] font-extrabold ${r.ours ? "text-[#ffb08c]" : "text-[#0a1f44]/30"}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className={`text-[16px] font-bold sm:text-[17px] ${r.ours ? "text-white" : "text-[#0a1f44]"}`}>
                        {r.name} <span className={`text-[13px] font-medium ${r.ours ? "text-white/60" : "text-[#0a1f44]/45"}`}>· {r.kind}</span>
                      </p>
                      <p className={`gg-display text-[26px] font-extrabold leading-none ${r.ours ? "text-[#ffb08c]" : "text-[#0a1f44]"}`}>
                        {t}
                        <span className="text-[15px] opacity-50">/24</span>
                      </p>
                    </div>
                    <div className={`mt-2.5 h-3 overflow-hidden rounded-full ${r.ours ? "bg-white/15" : "bg-[#0a1f44]/8"}`}>
                      <div className={`h-full rounded-full ${r.ours ? "bg-[#f05a28]" : t === 0 ? "" : "bg-[#1e6fd9]"}`} style={{ width: `${(t / 24) * 100}%` }} />
                    </div>
                    {r.note && <p className={`mt-2 text-[13px] leading-snug ${r.ours ? "text-white/60" : "text-[#0a1f44]/55"}`}>{r.note}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Where the 24 comes from */}
      <section id="how-scored" className="scroll-mt-6 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="gg-marker text-[22px] text-[#f05a28]">Where the 24 comes from</p>
          <h2 className="gg-display mt-2 max-w-3xl text-[38px] font-extrabold leading-[0.95] text-[#0a1f44] sm:text-[52px]">
            12 things a customer needs. Up to 2 points each.
          </h2>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-[#0a1f44]/70">
            We picked the 12 things a customer looks for between finding a junk removal company and booking one. Each site
            gets 2 points if it does that thing right, 1 if it only partly does, and 0 if it&rsquo;s missing. 12 times 2 is 24.
            Every site, including Go Getter&rsquo;s, was scored the same way.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] font-semibold text-[#0a1f44]/70">
            <span className="inline-flex items-center gap-2"><Mark v={2} /> 2 points: has it, done right</span>
            <span className="inline-flex items-center gap-2"><Mark v={1} /> 1 point: partly</span>
            <span className="inline-flex items-center gap-2"><Mark v={0} /> 0 points: missing</span>
          </div>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CRITERIA.map((c, i) => (
              <li key={c.key} className="rounded-2xl bg-[#f7fbff] p-5 ring-1 ring-[#0a1f44]/6">
                <p className="gg-display text-[24px] font-bold leading-none text-[#0a1f44]">
                  <span className="mr-2 text-[#1e6fd9]">{i + 1}.</span>
                  {c.short}
                </p>
                <p className="mt-3 flex gap-2 text-[14px] leading-snug text-[#0a1f44]/80">
                  <span className="w-[52px] shrink-0 font-bold text-[#1e6fd9]">2 pts</span>
                  {c.full}
                </p>
                <p className="mt-1.5 flex gap-2 text-[14px] leading-snug text-[#0a1f44]/65">
                  <span className="w-[52px] shrink-0 font-bold text-[#b4410f]">1 pt</span>
                  {c.half}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Website vs no website */}
      <section className="gg-ocean relative overflow-hidden py-16 sm:py-20">
        <div className="gg-rays" aria-hidden="true" />
        <Bubbles count={10} seed={29} />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <p className="gg-marker text-[22px] text-[#ffb08c]">Why a website at all?</p>
          <h2 className="gg-display mt-2 max-w-3xl text-[38px] font-extrabold leading-[0.95] text-white sm:text-[52px]">
            Your 69 reviews send people looking for a website. Right now they find someone else&rsquo;s.
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {WEBSITE_FACTS.map((f) => (
              <div key={f.big} className="rounded-3xl bg-white/[0.08] p-4 ring-1 sm:p-6 ring-white/15 backdrop-blur-sm">
                <p className="gg-display text-[44px] font-extrabold leading-none text-[#ffb08c] sm:text-[56px]">{f.big}</p>
                <p className="mt-2 text-[14px] leading-snug text-white/85 sm:text-[15px]">{f.small}</p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">{f.src}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Matrix */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="gg-display text-[38px] font-extrabold leading-none text-[#0a1f44] sm:text-[52px]">Point by point</h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#0a1f44]/60">
            <span className="inline-flex items-center gap-1.5"><Mark v={2} /> Has it</span>
            <span className="inline-flex items-center gap-1.5"><Mark v={1} /> Partly</span>
            <span className="inline-flex items-center gap-1.5"><Mark v={0} /> Missing</span>
            <span className="sm:hidden">Swipe the table sideways →</span>
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl ring-1 ring-[#0a1f44]/8">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="bg-[#f7fbff]">
                  <th scope="col" className="sticky left-0 z-10 bg-[#f7fbff] px-4 py-3 text-[13px] font-bold text-[#0a1f44]">Site</th>
                  {CRITERIA.map((c) => (
                    <th key={c.key} scope="col" className="px-1.5 py-3 text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-[#0a1f44]/60">
                      {c.short}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right text-[13px] font-bold text-[#0a1f44]">Total</th>
                </tr>
              </thead>
              <tbody>
                {SORTED.map((r) => (
                  <tr key={r.name} className={`border-t border-[#0a1f44]/6 ${r.ours ? "bg-[#fff4ee]" : ""}`}>
                    <th scope="row" className={`sticky left-0 z-10 min-w-[150px] px-4 py-3 text-[14px] font-bold text-[#0a1f44] ${r.ours ? "bg-[#fff4ee]" : "bg-white"}`}>
                      {r.name}
                    </th>
                    {r.scores.map((v, i) => (
                      <td key={i} className="px-1.5 py-3 text-center">
                        <Mark v={v} />
                      </td>
                    ))}
                    <td className="gg-display px-4 py-3 text-right text-[22px] font-extrabold text-[#0a1f44]">{total(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="gg-marker text-[22px] text-[#f05a28]">Looks are the bait. This is the hook.</p>
        <h2 className="gg-display mt-2 max-w-3xl text-[38px] font-extrabold leading-[0.95] text-[#0a1f44] sm:text-[52px]">
          Why every point means more booked jobs
        </h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CRITERIA.map((c) => (
            <div key={c.key} className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_-40px_rgba(6,39,90,0.6)] ring-1 ring-[#0a1f44]/5">
              <h3 className="gg-display text-[24px] font-bold leading-none text-[#0a1f44]">{c.short}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-[#0a1f44]/70">{c.why}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-4 rounded-3xl bg-[#0a1f44] p-6 text-white sm:grid-cols-4 sm:p-8">
          {SEARCH_FACTS.map((s) => (
            <div key={s.big}>
              <p className="gg-display text-[44px] font-extrabold leading-none text-[#ffb08c]">{s.big}</p>
              <p className="mt-1.5 text-[14px] leading-snug text-white/75">{s.small}</p>
            </div>
          ))}
          <p className="text-[12px] text-white/45 sm:col-span-4">
            {FACT_SOURCES}
          </p>
        </div>

        <div className="mt-10 rounded-3xl bg-white p-6 text-[14px] leading-relaxed text-[#0a1f44]/65 ring-1 ring-[#0a1f44]/6 sm:p-8">
          <p className="font-bold text-[#0a1f44]">How we scored</p>
          <p className="mt-2">
            In December 2026 we opened every junk removal website that comes up for Missoula and scored each one 0, 1 or 2
            on the same 12 points. Design was judged from what each page actually contains, so competitors max out at 1
            there. Left out: 1-800-GOT-JUNK (doesn&rsquo;t serve Montana), Clutter Cowboys and 406 Clean Outs (no website,
            directory listings only) and one national lead-gen site with an out-of-state office.
          </p>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <a href="/clients/go-getters-junk-removal" className="gg-display inline-flex items-center gap-2 rounded-full bg-[#f05a28] px-8 py-4 text-[20px] font-bold tracking-wide text-white shadow-[0_18px_40px_-14px_rgba(240,90,40,0.95)] transition hover:bg-[#ff6b37]">
            See the new site
          </a>
          <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 text-[13px] text-[#0a1f44]/50 hover:text-[#0a1f44]">
            <BluejayLogo size={16} /> Scorecard by BlueJays
          </a>
        </div>
      </section>
    </main>
  );
}
