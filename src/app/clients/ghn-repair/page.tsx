/* eslint-disable @next/next/no-img-element -- static client photos, sized by hand */
import {
  ArrowRight,
  Certificate,
  ChatText,
  ClipboardText,
  FacebookLogo,
  Phone,
  Quotes,
  Truck,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import { BUSINESS, CREDENTIALS, FIELD_LOG, INSPECTIONS, INSPECTION_INCLUDES, MACHINES, REVIEW } from "./data";
import DiagScreen from "./diag-screen";
import PresetButton from "./preset-button";
import RadarMap from "./radar-map";
import RequestForm from "./request-form";

const A = "/clients/ghn-repair";

const WORK = [
  { title: "Combines", body: "S-series and STS. Feeder houses, reversers, sheaves, chains, leaks and the electrical gremlins in between.", img: `${A}/photos/field-combines.jpg`, pos: "50% 60%" },
  { title: "Tractors", body: "Row crop and 4WD. IVT and transmission faults, DEF and emissions systems, controllers and calibrations.", img: `${A}/photos/shop-8530.jpg`, pos: "60% 50%" },
  { title: "Sprayers + precision", body: "Spray application and See & Spray certified. Booms, nozzle bodies, Boomtrac, displays and calibration.", img: `${A}/photos/sprayer-cab.jpg`, pos: "50% 40%" },
  { title: "Engines + diesel trucks", body: "Diagnostics on the laptop, then the fix. Semis, service trucks and the diesel that keeps the farm moving.", img: `${A}/photos/engine-bay.jpg`, pos: "45% 50%" },
];

const SKILLS = ["Diagnostics + fault codes", "Electrical + CAN wiring", "DEF + emissions repair", "AC + heat", "Hydraulics + leaks", "Calibrations", "Drills + planters", "Pre-purchase inspections"];

export default function GhnHome() {
  return (
    <main className="pb-24 lg:pb-0">
      {/* ── Nav ── */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b0d0a]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <img src={`${A}/logo.png`} alt="" className="h-11 w-auto" />
            <span className="ghn-display text-[22px] leading-none text-white">GHN Repair</span>
          </a>
          <nav className="hidden items-center gap-7 text-[14px] font-semibold text-white/70 md:flex">
            <a href="#request" className="hover:text-white">Request service</a>
            <a href="#inspections" className="hover:text-white">Inspections</a>
            <a href="#field-log" className="hover:text-white">Field log</a>
            <a href="#dalton" className="hover:text-white">About</a>
          </nav>
          <a href={BUSINESS.phoneHref} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--ghn-acid)] px-4 text-[15px] font-bold text-[#0b0d0a]">
            <Phone size={17} weight="fill" /> <span className="hidden sm:inline">{BUSINESS.phoneDisplay}</span>
            <span className="sm:hidden">Call</span>
          </a>
        </div>
      </header>

      {/* ── Hero ── */}
      <section id="top" className="relative isolate overflow-hidden pt-16">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <img src={`${A}/photos/field-combines.jpg`} alt="" className="ghn-hero-img h-full w-full object-cover" style={{ objectPosition: "50% 55%" }} />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,13,10,.96)_0%,rgba(11,13,10,.82)_45%,rgba(11,13,10,.45)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0d0a] to-transparent" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:pb-28">
          <div>
            <p className="ghn-mono inline-flex items-center gap-2 rounded-full border border-[var(--ghn-acid)]/40 bg-black/40 px-3 py-1.5 text-[11px] tracking-[0.18em] text-[var(--ghn-acid)] sm:text-[12px]">
              <span className="ghn-blink inline-block h-2 w-2 rounded-full bg-[var(--ghn-acid)]" />
              MOBILE AG + DIESEL REPAIR<span className="hidden sm:inline"> · SHARON SPRINGS, KS</span>
            </p>
            <h1 className="ghn-display mt-6 text-[58px] leading-[0.86] text-white sm:text-[88px] lg:text-[104px]">
              <span className="sr-only">GHN Repair: mobile farm equipment and diesel repair in Sharon Springs, Kansas. </span>
              Down in the field?
              <span className="block text-[var(--ghn-acid)]">The shop comes to you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/80 sm:text-[19px]">
              {BUSINESS.years} years as a John Deere technician and a service truck that comes to you. Honest prices, and quality is
              the standard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#request" className="ghn-btn">
                Request service <ArrowRight size={20} weight="bold" />
              </a>
              <a href={BUSINESS.phoneHref} className="ghn-btn-ghost">
                <Phone size={20} weight="fill" /> {BUSINESS.phoneDisplay}
              </a>
            </div>
            <p className="mt-5 text-[14px] text-white/55">Photos, fault codes and your GPS pin, all in one request. Takes about a minute.</p>
          </div>
          <div className="mx-auto w-full max-w-[460px] lg:mx-0 lg:justify-self-end">
            <DiagScreen />
          </div>
        </div>
      </section>

      {/* ── Credential ticker ── */}
      <div className="ghn-hazard" />
      <div className="overflow-hidden border-b border-white/10 bg-[#10140e] py-4">
        <div className="ghn-marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
              {[...CREDENTIALS, ...MACHINES].map((c) => (
                <span key={c} className="ghn-display flex items-center gap-6 px-6 text-[22px] text-white/80">
                  {c}
                  <span className="h-1.5 w-1.5 rotate-45 bg-[var(--ghn-acid)]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Gauges ── */}
      <section className="ghn-plate border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-4 py-10 sm:px-6 lg:grid-cols-4">
          {[
            { big: `${BUSINESS.years} yrs`, small: "as a John Deere technician" },
            { big: "6", small: "credentials, Master Tech to Mac AC" },
            { big: "$350", small: "inspections start here" },
            { big: "4K", small: "follow the work on Facebook" },
          ].map((g) => (
            <div key={g.small} className="p-4 sm:p-6">
              <p className="ghn-display text-[48px] leading-none text-[var(--ghn-acid)] sm:text-[64px]">{g.big}</p>
              <p className="mt-2 text-[14px] leading-snug text-white/70 sm:text-[15px]">{g.small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">HOW IT WORKS</p>
        <h2 className="ghn-display mt-3 max-w-3xl text-[48px] leading-[0.9] text-white sm:text-[68px]">Three steps from broke down to back in the field.</h2>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {[
            { n: "01", icon: ClipboardText, t: "Send the request", b: "The machine, what it's doing, the codes on the display, a few photos and a GPS pin. All from your phone, standing next to it." },
            { n: "02", icon: ChatText, t: "I get back to you", b: "With your photos and codes in hand, the first call can be about the fix, not twenty questions." },
            { n: "03", icon: Truck, t: "The truck rolls out", b: "My service truck, a diagnostics laptop and 13 years of experience, right to the machine." },
          ].map((s) => (
            <li key={s.n} className="ghn-panel relative p-7">
              <span className="ghn-display absolute right-6 top-4 text-[64px] leading-none text-white/[0.06]">{s.n}</span>
              <s.icon size={34} weight="duotone" className="text-[var(--ghn-acid)]" />
              <h3 className="ghn-display mt-5 text-[30px] leading-none text-white">{s.t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-white/65">{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Request ── */}
      <section id="request" className="scroll-mt-16 border-y border-white/10 bg-[#0e110c] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">SERVICE REQUEST</p>
            <h2 className="ghn-display mt-3 text-[48px] leading-[0.9] text-white sm:text-[68px]">Tell me what broke.</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-white/70">
              <span className="font-bold text-white">The more info you give me, the more time I can save you.</span> Your work order builds on the right as you go.
            </p>
          </div>
          <div className="mt-10">
            <RequestForm />
          </div>
        </div>
      </section>

      {/* ── What he works on ── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">WHAT I WORK ON</p>
        <h2 className="ghn-display mt-3 max-w-3xl text-[48px] leading-[0.9] text-white sm:text-[68px]">If it runs a field, I can fix it.</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {WORK.map((w) => (
            <article key={w.title} className="group relative min-h-[320px] overflow-hidden rounded-[22px] ring-1 ring-white/10">
              <img src={w.img} alt={w.title} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" style={{ objectPosition: w.pos }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0d0a] via-[#0b0d0a]/55 to-transparent" />
              <div className="relative flex h-full min-h-[320px] flex-col justify-end p-7">
                <h3 className="ghn-display text-[38px] leading-none text-white">{w.title}</h3>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-white/80">{w.body}</p>
              </div>
            </article>
          ))}
        </div>
        <ul className="mt-6 flex flex-wrap gap-2">
          {SKILLS.map((s) => (
            <li key={s} className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-[14px] font-semibold text-white/80">
              <Wrench size={15} weight="bold" className="text-[var(--ghn-acid)]" /> {s}
            </li>
          ))}
        </ul>
      </section>

      {/* ── Inspections ── */}
      <section id="inspections" className="scroll-mt-16 relative overflow-hidden border-y border-white/10 bg-[#12160f] py-20 sm:py-24">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-[var(--ghn-acid)]/10 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">INSPECTIONS · FLAT PRICE</p>
          <h2 className="ghn-display mt-3 max-w-3xl text-[48px] leading-[0.9] text-white sm:text-[68px]">Don&rsquo;t get caught in the field.</h2>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-white/70">
            Catch it in the yard instead of mid-harvest. Book one before the season, or before you buy a machine at auction.
          </p>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {INSPECTIONS.map((p, i) => (
              <div key={p.key} className={`ghn-panel flex flex-col p-7 ${i === 0 ? "ring-2 ring-[var(--ghn-acid)]/70" : ""}`}>
                <p className="ghn-mono text-[12px] tracking-[0.18em] text-white/50">{p.machine.toUpperCase()}</p>
                <p className="ghn-display mt-3 text-[80px] leading-none text-white">
                  <span className="align-top text-[36px] text-[var(--ghn-acid)]">$</span>
                  {p.price}
                </p>
                <ul className="mt-5 space-y-2 text-[15px] text-white/75">
                  {INSPECTION_INCLUDES.map((x) => (
                    <li key={x} className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rotate-45 bg-[var(--ghn-acid)]" /> {x}
                    </li>
                  ))}
                </ul>
                <PresetButton
                  preset={{ machine: p.machine === "Row crop tractor" ? "Tractor" : p.machine, urgency: "inspect", symptom: "Inspection", note: `${p.machine} inspection ($${p.price}).` }}
                  label="Book this inspection"
                  className="ghn-btn mt-7 w-full justify-center !text-[17px]"
                />
              </div>
            ))}
          </div>
          <p className="mt-6 text-[14px] text-white/55">Farm calls welcome. Mileage is added from Sharon Springs.</p>
        </div>
      </section>

      {/* ── Field log ── */}
      <section id="field-log" className="scroll-mt-16 mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">FIELD LOG</p>
            <h2 className="ghn-display mt-3 max-w-3xl text-[48px] leading-[0.9] text-white sm:text-[68px]">Recent calls. Real fixes.</h2>
          </div>
          <a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer" className="ghn-btn-ghost !text-[17px]">
            <FacebookLogo size={20} weight="fill" /> Watch the videos
          </a>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FIELD_LOG.slice(0, 9).map((e, i) => (
            <article key={`${e.machine}-${i}`} className="ghn-wo p-5">
              <div className="flex items-center justify-between">
                <span className="ghn-mono text-[11px] tracking-[0.16em] text-white/40">WO-{String(101 + i)}</span>
                <span className="ghn-mono rounded-md bg-[var(--ghn-acid)]/15 px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-[var(--ghn-acid)]">FIXED</span>
              </div>
              <h3 className="ghn-display mt-3 text-[34px] leading-none text-white">
                {e.machine} <span className="text-[18px] text-white/45">{e.kind}</span>
              </h3>
              <p className="ghn-mono mt-3 text-[12px] leading-snug tracking-[0.06em] text-[var(--ghn-amber)]">⚠ {e.code}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">{e.fix}</p>
            </article>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { src: `${A}/photos/diag-dash.jpg`, alt: "Laptop diagnostics on a semi" },
            { src: `${A}/photos/night-monitor.jpg`, alt: "In-cab display, working at night" },
            { src: `${A}/photos/clutch-pack.jpg`, alt: "Worn clutch pack on the bench" },
          ].map((p) => (
            <img key={p.src} src={p.src} alt={p.alt} className="aspect-square w-full rounded-2xl object-cover ring-1 ring-white/10 sm:aspect-[4/3]" />
          ))}
        </div>
      </section>

      {/* ── Dalton ── */}
      <section id="dalton" className="scroll-mt-16 border-y border-white/10 bg-[#0e110c] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div className="relative">
            <img src={`${A}/photos/shop-8530.jpg`} alt="GHN Repair service truck working on a tractor in a shop" className="aspect-[4/3] w-full rounded-[22px] object-cover ring-1 ring-white/10" />
            <div className="absolute -bottom-8 -right-3 w-[150px] rounded-2xl bg-[#0b0d0a] p-3 ring-1 ring-white/10 sm:-right-8 sm:w-[190px]">
              <img src={`${A}/logo.png`} alt="GHN Repair LLC, Sharon Springs Kansas" className="w-full" />
            </div>
          </div>
          <div>
            <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">WHO SHOWS UP</p>
            <h2 className="ghn-display mt-3 text-[48px] leading-[0.9] text-white sm:text-[68px]">Dalton Richards.</h2>
            <blockquote className="mt-6 border-l-4 border-[var(--ghn-acid)] pl-5 text-[19px] leading-relaxed text-white/85">
              &ldquo;I have strived to be the best in the business. I&rsquo;m a 13 year experienced Deere technician and finally have the
              opportunity to open the doors and provide my service at an affordable and honest price. Quality is standard with GHN Repair!&rdquo;
            </blockquote>
            <ul className="mt-8 grid gap-2 sm:grid-cols-2">
              {CREDENTIALS.map((c) => (
                <li key={c} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] font-semibold text-white/85">
                  <Certificate size={20} weight="duotone" className="shrink-0 text-[var(--ghn-acid)]" /> {c}
                </li>
              ))}
            </ul>
            <figure className="mt-8 rounded-2xl bg-[var(--ghn-bone)] p-6 text-[#111]">
              <Quotes size={28} weight="fill" className="text-[#3c6b1f]" />
              <blockquote className="mt-2 text-[18px] font-semibold leading-snug">&ldquo;{REVIEW.quote}&rdquo;</blockquote>
              <figcaption className="mt-3 text-[14px] text-black/60">
                {REVIEW.name} · {REVIEW.source}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* ── Home base ── */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="ghn-mono text-[12px] tracking-[0.2em] text-[var(--ghn-acid)]">HOME BASE</p>
          <h2 className="ghn-display mt-3 text-[48px] leading-[0.9] text-white sm:text-[68px]">Out of Sharon Springs, out to your field.</h2>
          <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-white/70">
            I work Monday to Friday, 7 AM to 6 PM Mountain time. Weekends and after hours are for emergencies, like a machine you need
            running today to feed cattle. I cover Wallace, Logan, Sherman and Barton counties in Kansas, and Kit Carson, Lincoln,
            Yuma, Kiowa and Prowers counties in Colorado. Mileage is figured from Sharon Springs. Not sure if you&rsquo;re in range? Send
            the request and ask.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#request" className="ghn-btn">
              Request service <ArrowRight size={20} weight="bold" />
            </a>
            <a href={BUSINESS.smsHref} className="ghn-btn-ghost">
              <ChatText size={20} weight="fill" /> Text Dalton
            </a>
          </div>
        </div>
        <div className="ghn-panel overflow-hidden p-3 sm:p-5">
          <RadarMap />
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-white/10 bg-[#080a07]">
        <div className="ghn-hazard opacity-80" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <img src={`${A}/logo.png`} alt="GHN Repair LLC" className="w-[170px]" />
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/55">
              Mobile ag and diesel repair out of {BUSINESS.town}. Dalton Richards, owner.
            </p>
          </div>
          <div>
            <p className="ghn-mono text-[12px] tracking-[0.18em] text-[var(--ghn-acid)]">REACH DALTON</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/80">
              <li><a href={BUSINESS.phoneHref} className="hover:text-white">Call {BUSINESS.phoneDisplay}</a></li>
              <li><a href={BUSINESS.smsHref} className="hover:text-white">Text {BUSINESS.phoneDisplay}</a></li>
              <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-white">{BUSINESS.email}</a></li>
              <li><a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white">Facebook</a></li>
            </ul>
          </div>
          <div>
            <p className="ghn-mono text-[12px] tracking-[0.18em] text-[var(--ghn-acid)]">ON THIS SITE</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/80">
              <li><a href="#request" className="hover:text-white">Request service</a></li>
              <li><a href="#inspections" className="hover:text-white">Inspections</a></li>
              <li><a href="#field-log" className="hover:text-white">Field log</a></li>
              <li><a href={`${A}/scorecard`} className="hover:text-white">How this site stacks up</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-[12px] text-white/40 sm:px-6 md:flex-row md:items-center md:justify-between">
            <p>© 2026 GHN Repair LLC. Independent repair shop, not affiliated with or endorsed by Deere &amp; Company. Model names describe the equipment we work on.</p>
            <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 hover:text-white/70">
              <BluejayLogo size={16} /> Built by BlueJays
            </a>
          </div>
        </div>
      </footer>

      {/* ── Mobile action bar ── */}
      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 gap-2 border-t border-white/10 bg-[#0b0d0a]/95 p-2.5 backdrop-blur lg:hidden">
        <a href={BUSINESS.phoneHref} className="flex min-h-[52px] flex-col items-center justify-center rounded-xl bg-white/[0.06] text-[13px] font-bold text-white">
          <Phone size={20} weight="fill" /> Call
        </a>
        <a href={BUSINESS.smsHref} className="flex min-h-[52px] flex-col items-center justify-center rounded-xl bg-white/[0.06] text-[13px] font-bold text-white">
          <ChatText size={20} weight="fill" /> Text
        </a>
        <a href="#request" className="flex min-h-[52px] flex-col items-center justify-center rounded-xl bg-[var(--ghn-acid)] text-[13px] font-bold text-[#0b0d0a]">
          <ClipboardText size={20} weight="fill" /> Request
        </a>
      </div>
    </main>
  );
}
