import { ArrowLeft, Check, Minus, X } from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import { FACT_SOURCES, SEARCH_FACTS, WEBSITE_FACTS } from "../go-getters-junk-removal/scorecard/data";

/**
 * Shared competitor scorecard (same method as the Go Getter's one, PR 57/58):
 * every site gets 0 / 1 / 2 on the same 12 points. Themed per client with
 * three colors. Private folder (_shared), so it is not a route.
 */

export type Criterion = { key: string; short: string; full: string; half: string; why: string };
export type Row = { name: string; kind: string; scores: number[]; ours?: boolean; today?: boolean; note?: string };
export type Theme = { dark: string; accent: string; soft: string; display: string };

const total = (r: Row) => r.scores.reduce((a, b) => a + b, 0);

function Mark({ v, t }: { v: number; t: Theme }) {
  if (v === 2)
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ background: t.dark }} aria-label="Full marks">
        <Check size={15} weight="bold" />
      </span>
    );
  if (v === 1)
    return (
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full" style={{ background: t.soft, color: t.dark }} aria-label="Partial">
        <Minus size={15} weight="bold" />
      </span>
    );
  return (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.06] text-black/30" aria-label="Missing">
      <X size={13} weight="bold" />
    </span>
  );
}

export default function Scorecard({
  theme,
  backHref,
  kicker,
  title,
  intro,
  criteria,
  rows,
  howScored,
  whyHeading,
  ctaLabel,
  planHref,
}: {
  theme: Theme;
  backHref: string;
  kicker: string;
  title: string;
  intro: string;
  criteria: Criterion[];
  rows: Row[];
  howScored: string;
  whyHeading: string;
  ctaLabel: string;
  planHref?: string;
}) {
  const sorted = [...rows].sort((a, b) => total(b) - total(a));
  const ours = rows.find((r) => r.ours)!;
  const today = rows.find((r) => r.today);
  const best = sorted.filter((r) => !r.ours && !r.today)[0];
  const t = theme;
  const D = { fontFamily: t.display };
  return (
    <main className="min-h-screen bg-[#fbf8f2] text-[#1d1a16]">
      <section className="relative overflow-hidden pb-20 pt-10 text-white sm:pb-24 sm:pt-14" style={{ background: t.dark }}>
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <a href={backHref} className="inline-flex items-center gap-2 text-[14px] font-semibold" style={{ color: "rgba(255,255,255,.78)" }}>
            <ArrowLeft size={16} weight="bold" /> Back to the site
          </a>
          <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.2em]" style={{ color: t.accent }}>{kicker}</p>
          <h1 className="mt-3 max-w-4xl text-[42px] font-bold leading-[0.98] sm:text-[68px]" style={D}>{title}</h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-white/80 sm:text-[19px]">{intro}</p>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              { big: `${total(ours)}/24`, small: ours.name, hi: true },
              { big: `${total(best)}/24`, small: `Best competitor (${best.name})` },
              today ? { big: `${total(today)}/24`, small: today.name } : null,
            ]
              .filter(Boolean)
              .map((s) => (
                <div key={s!.small} className="rounded-3xl p-5 ring-1" style={s!.hi ? { background: t.accent, borderColor: t.accent, color: t.dark } : { background: "rgba(255,255,255,.07)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.15)" }}>
                  <p className="text-[52px] font-bold leading-none" style={D}>{s!.big}</p>
                  <p className={`mt-1 text-[14px] font-semibold ${s!.hi ? "" : "text-white/85"}`}>{s!.small}</p>
                </div>
              ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="text-[36px] font-bold leading-none sm:text-[50px]" style={{ ...D, color: t.dark }}>The ranking</h2>
        <p className="mt-2 text-[15px] text-black/60">
          Out of 24 points: 12 things, 0 to 2 points each.{" "}
          <a href="#how-scored" className="font-semibold underline-offset-4 hover:underline" style={{ color: t.dark }}>Where the 24 comes from</a>
        </p>
        <ol className="mt-8 space-y-3">
          {sorted.map((r, i) => {
            const n = total(r);
            return (
              <li key={r.name} className={`rounded-2xl p-4 sm:p-5 ${r.ours ? "text-white shadow-[0_24px_60px_-30px_rgba(0,0,0,0.6)]" : "bg-white ring-1 ring-black/[0.06]"}`} style={r.ours ? { background: t.dark } : undefined}>
                <div className="flex items-center gap-3 sm:gap-4">
                  <span className="w-8 shrink-0 text-[26px] font-bold" style={{ ...D, color: r.ours ? t.accent : "rgba(0,0,0,.3)" }}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="text-[16px] font-bold sm:text-[17px]">
                        {r.name} <span className={`text-[13px] font-medium ${r.ours ? "text-white/60" : "text-black/45"}`}>· {r.kind}</span>
                      </p>
                      <p className="text-[26px] font-bold leading-none" style={{ ...D, color: r.ours ? t.accent : t.dark }}>
                        {n}
                        <span className="text-[15px] opacity-50">/24</span>
                      </p>
                    </div>
                    <div className={`mt-2.5 h-3 overflow-hidden rounded-full ${r.ours ? "bg-white/15" : "bg-black/[0.06]"}`}>
                      <div className="h-full rounded-full" style={{ width: `${(n / 24) * 100}%`, background: r.ours ? t.accent : r.today ? "#b4410f" : t.dark }} />
                    </div>
                    {r.note && <p className={`mt-2 text-[13px] leading-snug ${r.ours ? "text-white/65" : "text-black/55"}`}>{r.note}</p>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section id="how-scored" className="scroll-mt-6 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em]" style={{ color: t.dark }}>Where the 24 comes from</p>
          <h2 className="mt-2 max-w-3xl text-[36px] font-bold leading-[0.98] sm:text-[50px]" style={{ ...D, color: t.dark }}>12 things a customer needs. Up to 2 points each.</h2>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-black/70">
            Each site gets 2 points if it does that thing right, 1 if it only partly does, and 0 if it&rsquo;s missing. 12 times 2 is 24. Every site, including yours, was scored the same way.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] font-semibold text-black/70">
            <span className="inline-flex items-center gap-2"><Mark v={2} t={t} /> 2 points: has it, done right</span>
            <span className="inline-flex items-center gap-2"><Mark v={1} t={t} /> 1 point: partly</span>
            <span className="inline-flex items-center gap-2"><Mark v={0} t={t} /> 0 points: missing</span>
          </div>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {criteria.map((c, i) => (
              <li key={c.key} className="rounded-2xl bg-[#fbf8f2] p-5 ring-1 ring-black/[0.06]">
                <p className="text-[22px] font-bold leading-none" style={{ ...D, color: t.dark }}>
                  <span className="mr-2 opacity-60">{i + 1}.</span>
                  {c.short}
                </p>
                <p className="mt-3 flex gap-2 text-[14px] leading-snug text-black/80"><span className="w-[52px] shrink-0 font-bold" style={{ color: t.dark }}>2 pts</span>{c.full}</p>
                <p className="mt-1.5 flex gap-2 text-[14px] leading-snug text-black/65"><span className="w-[52px] shrink-0 font-bold text-[#b4410f]">1 pt</span>{c.half}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 text-white sm:py-20" style={{ background: t.dark }}>
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-[13px] font-bold uppercase tracking-[0.18em]" style={{ color: t.accent }}>Why a great website at all?</p>
          <h2 className="mt-2 max-w-3xl text-[36px] font-bold leading-[0.98] sm:text-[50px]" style={D}>People check the website before they make the drive.</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {WEBSITE_FACTS.map((f) => (
              <div key={f.big} className="rounded-3xl bg-white/[0.08] p-4 ring-1 ring-white/15 sm:p-6">
                <p className="text-[44px] font-bold leading-none sm:text-[54px]" style={{ ...D, color: t.accent }}>{f.big}</p>
                <p className="mt-2 text-[14px] leading-snug text-white/85 sm:text-[15px]">{f.small}</p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">{f.src}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="text-[36px] font-bold leading-none sm:text-[50px]" style={{ ...D, color: t.dark }}>Point by point</h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-black/60">
            <span className="inline-flex items-center gap-1.5"><Mark v={2} t={t} /> Has it</span>
            <span className="inline-flex items-center gap-1.5"><Mark v={1} t={t} /> Partly</span>
            <span className="inline-flex items-center gap-1.5"><Mark v={0} t={t} /> Missing</span>
            <span className="sm:hidden">Swipe the table sideways →</span>
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl ring-1 ring-black/[0.08]">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="bg-[#fbf8f2]">
                  <th scope="col" className="sticky left-0 z-10 bg-[#fbf8f2] px-4 py-3 text-[13px] font-bold">Site</th>
                  {criteria.map((c) => (
                    <th key={c.key} scope="col" className="px-1.5 py-3 text-center text-[11px] font-bold uppercase leading-tight tracking-wide text-black/55">{c.short}</th>
                  ))}
                  <th scope="col" className="px-4 py-3 text-right text-[13px] font-bold">Total</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.name} className="border-t border-black/[0.06]" style={r.ours ? { background: "#fff6e0" } : undefined}>
                    <th scope="row" className="sticky left-0 z-10 min-w-[160px] px-4 py-3 text-[14px] font-bold" style={{ background: r.ours ? "#fff6e0" : "#fff" }}>{r.name}</th>
                    {r.scores.map((v, i) => (
                      <td key={i} className="px-1.5 py-3 text-center"><Mark v={v} t={t} /></td>
                    ))}
                    <td className="px-4 py-3 text-right text-[22px] font-bold" style={D}>{total(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <h2 className="max-w-3xl text-[36px] font-bold leading-[0.98] sm:text-[50px]" style={{ ...D, color: t.dark }}>{whyHeading}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {criteria.map((c) => (
            <div key={c.key} className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_-40px_rgba(0,0,0,0.5)] ring-1 ring-black/[0.05]">
              <h3 className="text-[22px] font-bold leading-none" style={{ ...D, color: t.dark }}>{c.short}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-black/70">{c.why}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-4 rounded-3xl p-6 text-white sm:grid-cols-4 sm:p-8" style={{ background: t.dark }}>
          {SEARCH_FACTS.map((s) => (
            <div key={s.big}>
              <p className="text-[42px] font-bold leading-none" style={{ ...D, color: t.accent }}>{s.big}</p>
              <p className="mt-1.5 text-[14px] leading-snug text-white/75">{s.small}</p>
            </div>
          ))}
          <p className="text-[12px] text-white/45 sm:col-span-4">{FACT_SOURCES}</p>
        </div>

        <div className="mt-10 rounded-3xl bg-white p-6 text-[14px] leading-relaxed text-black/65 ring-1 ring-black/[0.06] sm:p-8">
          <p className="font-bold text-black">How we scored</p>
          <p className="mt-2">{howScored}</p>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap justify-center gap-3">
            <a href={backHref} className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-[18px] font-bold" style={{ background: t.dark, color: "#fff" }}>{ctaLabel}</a>
            {planHref && (
              <a href={planHref} className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-[18px] font-bold ring-2" style={{ color: t.dark, boxShadow: `inset 0 0 0 2px ${t.dark}` }}>The plan + what we&rsquo;ll do</a>
            )}
          </div>
          <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 text-[13px] text-black/50 hover:text-black"><BluejayLogo size={16} /> Scorecard by BlueJays</a>
        </div>
      </section>
    </main>
  );
}
