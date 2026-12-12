/* eslint-disable @next/next/no-img-element -- static client photos, sized by hand */
import {
  ArrowRight,
  Barn,
  Bathtub,
  Buildings,
  Camera,
  Car,
  ChatCircleText,
  Clock,
  FacebookLogo,
  GoogleLogo,
  Hammer,
  HandHeart,
  House,
  Leaf,
  MapPin,
  Phone,
  Recycle,
  Star,
  Truck,
  Warehouse,
  Wrench,
} from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import SiteNav from "./site-nav";
import PriceCalculator from "./price-calculator";
import JobForm from "./job-form";
import BeforeAfter from "./before-after";
import { BubbleRule, Bubbles, Seaweed, Swimmers, Wave } from "./ocean";
import { AREA, ASSET, BUSINESS, PHOTO, PRICE_QUOTES, REVIEWS, SERVICES, SPEED } from "./data";

const SERVICE_ICONS = {
  yard: Leaf,
  construction: Hammer,
  hoarder: HandHeart,
  estate: House,
  garage: Warehouse,
  commercial: Buildings,
  auto: Car,
  appliance: Bathtub,
  scrap: Wrench,
} as const;

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: BUSINESS.fullName,
  description: "Family-owned junk removal and cleanouts in Missoula, Montana.",
  telephone: "+1-406-381-0017",
  email: BUSINESS.email,
  image: `https://bluejayportfolio.com${ASSET}/clownfish.png`,
  address: { "@type": "PostalAddress", addressLocality: "Missoula", addressRegion: "MT", postalCode: "59808", addressCountry: "US" },
  areaServed: AREA.map((t) => ({ "@type": "City", name: `${t}, MT` })),
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "19:00",
    },
  ],
  sameAs: [BUSINESS.facebookUrl],
};

export default function GoGettersPage() {
  return (
    <main id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <SiteNav />

      {/* ═══════════ HERO: the deep end ═══════════ */}
      <section className="gg-ocean relative overflow-hidden pt-24 pb-28 sm:pt-32 sm:pb-40">
        <div className="gg-rays" aria-hidden="true" />
        <Bubbles count={22} seed={3} />
        <Swimmers
          fish={[
            { top: "18%", width: 70, duration: 26, delay: -6, opacity: 0.55 },
            { top: "62%", width: 46, duration: 34, delay: -20, opacity: 0.4 },
          ]}
        />
        <Seaweed side="left" />
        <Seaweed side="right" color="#155c8a" height={150} />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <a
              href={BUSINESS.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[15px] font-semibold text-white ring-1 ring-white/20 backdrop-blur transition hover:bg-white/15"
            >
              <span className="flex text-[#ffc542]" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} size={16} weight="fill" />
                ))}
              </span>
              5.0 from {BUSINESS.reviewCount} Google reviews
            </a>

            <h1 className="gg-display mt-6 text-[54px] font-extrabold leading-[0.88] sm:text-[84px] lg:text-[100px]">
              Got junk?
              <span className="block text-[#ffb08c]">We&rsquo;ve got you.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[19px] leading-relaxed text-white/90 sm:text-[22px]">
              A young Missoula couple with a big trailer and no quit. We do all the lifting and loading,
              haul it off and leave it clean, often the same day you call. Customers who shopped around say
              we priced the best. No fishy pricing, ever.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#price"
                className="gg-display inline-flex whitespace-nowrap items-center justify-center gap-2 rounded-full bg-[#f05a28] px-8 py-4 text-[20px] font-bold tracking-wide text-white shadow-[0_18px_40px_-14px_rgba(240,90,40,0.95)] transition hover:bg-[#ff6b37]"
              >
                Get a price in 30 seconds <ArrowRight size={20} weight="bold" />
              </a>
              <a
                href={BUSINESS.phoneHref}
                className="gg-display inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white/10 px-8 py-4 text-[25px] font-bold tracking-wide text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20"
              >
                <Phone size={24} weight="fill" /> {BUSINESS.phoneDisplay}
              </a>
            </div>
            <p className="mt-4 flex items-center gap-2 text-[16px] text-white/75">
              <Clock size={16} weight="bold" /> {BUSINESS.hours}
            </p>
          </div>

          {/* Porthole with the real crew */}
          <div className="relative mx-auto w-full max-w-[340px] sm:max-w-[440px]">
            <div className="gg-porthole">
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <span
                  key={deg}
                  className="gg-bolt"
                  aria-hidden="true"
                  style={{
                    left: `calc(50% + ${Math.cos((deg * Math.PI) / 180) * 47}% - 6px)`,
                    top: `calc(50% + ${Math.sin((deg * Math.PI) / 180) * 47}% - 6px)`,
                  }}
                />
              ))}
              <div className="gg-porthole-glass">
                <img
                  src={PHOTO("truck-bed-loaded", true)}
                  srcSet={`${PHOTO("truck-bed-loaded", true)} 800w, ${PHOTO("truck-bed-loaded")} 1600w`}
                  sizes="(min-width: 640px) 440px, 340px"
                  alt="Go Getter's trailer loaded with furniture and chairs, the Missoula mountains behind"
                  className="h-full w-full object-cover object-[40%_55%]"
                  fetchPriority="high"
                />
              </div>
            </div>
            <div className="absolute -bottom-4 -left-3 rotate-[-6deg] rounded-2xl bg-[#f7f1e3] px-4 py-3 text-[#0a1f44] shadow-xl sm:-left-8">
              <p className="gg-marker text-[20px] leading-none">A real Missoula haul.</p>
              <p className="mt-1 text-[12px] font-semibold text-[#0a1f44]/60">No stock photos in these waters.</p>
            </div>
          </div>
        </div>
        <Wave to="#0a1f44" />
      </section>

      {/* ═══════════ PROOF STRIP ═══════════ */}
      <section className="bg-[#0a1f44] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-5 py-9 sm:px-8 md:grid-cols-4">
          {[
            { big: "69/69", small: "five-star Google reviews" },
            { big: "15 min", small: "fastest arrival in a review" },
            { big: "7", small: "days a week, 8 to 7" },
            { big: "#1", small: "on price, say customers who called around" },
          ].map((s) => (
            <div key={s.small} className="text-center">
              <p className="gg-display text-[48px] font-extrabold leading-none text-[#ffb08c] sm:text-[56px]">{s.big}</p>
              <p className="mt-1 text-[13px] font-semibold uppercase tracking-[0.14em] text-white/65">{s.small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════ PRICE CALCULATOR: the shallows ═══════════ */}
      <section id="price" className="gg-shallow scroll-mt-16 py-20 sm:py-28">
        <div className="gg-caustics" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal mx-auto max-w-2xl text-center">
            <p className="gg-marker text-[22px] text-[#f05a28]">Fishing for a price?</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[64px]">
              Reel in a ballpark. No bait and switch.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#0a1f44]/70">
              Junk removal is priced by how much room it takes in the trailer. Tap how full, add anything
              awkward, and watch the tank fill. Want it locked in? Send photos and we&rsquo;ll confirm.
            </p>
          </div>
          <div className="gg-reveal mt-12">
            <PriceCalculator />
          </div>
        </div>
      </section>

      {/* ═══════════ SERVICES ═══════════ */}
      <section id="services" className="gg-sand relative scroll-mt-16 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal max-w-2xl">
            <p className="gg-marker text-[22px] text-[#1e6fd9]">What we haul</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[64px]">
              Pretty much anything that won&rsquo;t swim away.
            </h2>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => {
              const Icon = SERVICE_ICONS[s.key];
              return (
                <div
                  key={s.key}
                  className="gg-reveal group relative flex items-start gap-4 overflow-hidden rounded-3xl bg-white p-5 shadow-[0_20px_50px_-35px_rgba(6,39,90,0.6)] ring-1 ring-[#0a1f44]/5 transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(6,39,90,0.6)] sm:block sm:p-6"
                  style={{ transitionDelay: `${(i % 3) * 70}ms` }}
                >
                  <span className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#eaf3fe] transition group-hover:scale-125" aria-hidden="true" />
                  <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1e6fd9] text-white">
                    <Icon size={26} weight="fill" />
                  </span>
                  <span className="relative block min-w-0">
                  <h3 className="gg-display relative text-[24px] sm:mt-4 sm:text-[26px] font-bold leading-none text-[#0a1f44]">{s.title}</h3>
                  <p className="relative mt-1.5 text-[15px] leading-relaxed text-[#0a1f44]/65 sm:mt-2">{s.line}</p>
                  </span>
                </div>
              );
            })}
          </div>
          <div className="gg-reveal mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold text-[#0a1f44]/70">
            <span className="inline-flex items-center gap-2"><Truck size={20} weight="fill" className="text-[#f05a28]" /> We do all the lifting and loading</span>
            <span className="inline-flex items-center gap-2"><Recycle size={20} weight="fill" className="text-[#f05a28]" /> Usable stuff donated when we can</span>
            <span className="inline-flex items-center gap-2"><Barn size={20} weight="fill" className="text-[#f05a28]" /> Sheds torn down too</span>
          </div>
        </div>
      </section>

      {/* ═══════════ FAST + FAIR: straight from the reviews ═══════════ */}
      <section className="gg-shallow relative overflow-hidden py-20 sm:py-28">
        <div className="gg-caustics" aria-hidden="true" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal max-w-2xl">
            <p className="gg-marker text-[22px] text-[#f05a28]">Checked around? So did they.</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[64px]">
              Faster than a fish. Fairer than the rest.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#0a1f44]/70">
              Not our claims. These come straight out of our Google reviews.
            </p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="gg-reveal grid grid-cols-2 gap-3">
              {SPEED.map((s) => (
                <div key={s.big} className="flex flex-col rounded-3xl bg-[#0a1f44] p-5 text-white sm:p-6">
                  <p className="gg-display text-[38px] font-extrabold leading-none text-[#ffb08c] sm:text-[48px]">{s.big}</p>
                  <p className="mt-2 text-[14px] leading-snug text-white/85 sm:text-[15px]">{s.small}</p>
                  <p className="mt-auto pt-3 text-[12px] font-semibold text-white/45">{s.who} · Google</p>
                </div>
              ))}
            </div>
            <div className="gg-reveal space-y-3">
              {PRICE_QUOTES.map((q) => (
                <figure key={q.who} className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_-40px_rgba(6,39,90,0.6)] ring-1 ring-[#0a1f44]/5">
                  <div className="flex text-[#ffb300]" aria-label="5 stars">
                    {[0, 1, 2, 3, 4].map((k) => (
                      <Star key={k} size={15} weight="fill" />
                    ))}
                  </div>
                  <blockquote className="mt-2 text-[17px] font-semibold leading-snug text-[#0a1f44]">&ldquo;{q.text}&rdquo;</blockquote>
                  <figcaption className="mt-2 text-[13px] font-semibold text-[#0a1f44]/50">{q.who} · Google review</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS: dive ═══════════ */}
      <section className="gg-ocean relative overflow-hidden py-20 sm:py-28">
        <div className="gg-rays" aria-hidden="true" />
        <Bubbles count={14} seed={7} />
        <Wave to="#efe5cf" flip />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal max-w-2xl">
            <p className="gg-marker text-[22px] text-[#ffb08c]">Easy as a swim downstream</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] sm:text-[64px]">
              Four steps. Zero lifting on your end.
            </h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-4">
            {[
              { n: "01", t: "Send a photo", d: "Text it or use the form. Two minutes, tops." },
              { n: "02", t: "Get your price", d: "Up front, before a single thing moves." },
              { n: "03", t: "We haul it", d: "Lifting, loading and sweeping up, all on us." },
              { n: "04", t: "Breathe again", d: "Can't be there? We'll send you a video of the finished job." },
            ].map((s, i) => (
              <li
                key={s.n}
                className="gg-reveal rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/15 backdrop-blur-sm"
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <span className="gg-display text-[52px] font-extrabold leading-none text-[#ffb08c]/90">{s.n}</span>
                <h3 className="gg-display mt-3 text-[26px] font-bold leading-none">{s.t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/75">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══════════ REAL JOBS ═══════════ */}
      <section className="gg-sand relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="gg-marker text-[22px] text-[#1e6fd9]">Today&rsquo;s catch</p>
              <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[64px]">
                Real jobs. Real crew. Real Missoula.
              </h2>
            </div>
            <a href={BUSINESS.facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[15px] font-bold text-[#1e6fd9] hover:underline">
              <FacebookLogo size={20} weight="fill" /> More on our Facebook
            </a>
          </div>
          <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="gg-reveal">
              <BeforeAfter />
              <p className="gg-marker mt-4 text-center text-[19px] text-[#0a1f44]/80">Drag it. Same shed, before and after.</p>
            </div>
            <div className="gg-reveal space-y-5">
              <div className="rounded-3xl bg-white p-6 shadow-[0_20px_50px_-40px_rgba(6,39,90,0.6)] ring-1 ring-[#0a1f44]/5">
                <p className="gg-display text-[30px] font-extrabold leading-none text-[#0a1f44]">Swept clean, not just emptied.</p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#0a1f44]/70">
                  Exercise bike, dresser, siding, the pile nobody wanted to touch. Loaded, hauled and gone, and the yard
                  left clear behind it.
                </p>
              </div>
              <blockquote className="rounded-3xl bg-[#0a1f44] p-6 text-white">
                <p className="text-[15px] leading-relaxed text-white/85">&ldquo;{REVIEWS[1].text}&rdquo;</p>
                <footer className="mt-3 text-[13px] font-semibold text-[#ffb08c]">{REVIEWS[1].name} · Google review</footer>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ REVIEWS ═══════════ */}
      <section id="reviews" className="relative scroll-mt-16 overflow-hidden bg-[#0a1f44] py-20 text-white sm:py-28">
        <Bubbles count={10} seed={11} />
        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
          <div className="gg-reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="gg-marker text-[22px] text-[#ffb08c]">No fishy business</p>
              <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] sm:text-[64px]">
                {BUSINESS.reviewCount} reviews. Every one of them five stars.
              </h2>
            </div>
            <a
              href={BUSINESS.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white px-5 py-3 text-[15px] font-bold text-[#0a1f44] transition hover:bg-[#ffe7dc]"
            >
              <GoogleLogo size={20} weight="bold" /> Read them on Google
            </a>
          </div>
        </div>
        <div className="relative z-10 mt-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">
          <div className="gg-marquee px-5">
            {[...REVIEWS, ...REVIEWS].map((r, i) => (
              <figure
                key={i}
                aria-hidden={i >= REVIEWS.length ? true : undefined}
                className="w-[300px] shrink-0 rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/12 sm:w-[380px]"
              >
                <div className="flex text-[#ffc542]" aria-label="5 stars">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <Star key={k} size={16} weight="fill" />
                  ))}
                </div>
                <blockquote className="mt-3 text-[15px] leading-relaxed text-white/85">&ldquo;{r.text}&rdquo;</blockquote>
                <figcaption className="mt-4 text-[13px] font-semibold text-white/55">
                  {r.name} · Google · {r.when}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ JOB FORM: send the photos ═══════════ */}
      <section id="job" className="gg-shallow relative scroll-mt-16 py-20 sm:py-28">
        <div className="gg-caustics" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="gg-reveal">
            <p className="gg-marker text-[22px] text-[#f05a28]">Drop us a line</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[60px]">
              Tell us about the job. Snap a few photos.
            </h2>
            <p className="mt-4 text-[17px] leading-relaxed text-[#0a1f44]/70">
              Photos straight from your phone get you the most accurate price, without anybody needing
              to come out first. We&rsquo;ll get back to you fast, usually the same day.
            </p>
            <BubbleRule className="my-8 justify-start" />
            <div className="space-y-3">
              <a href={BUSINESS.smsHref} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#0a1f44]/5 transition hover:ring-[#1e6fd9]/40">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#1e6fd9] text-white"><ChatCircleText size={24} weight="fill" /></span>
                <span>
                  <span className="block text-[15px] font-bold text-[#0a1f44]">Rather text? Send photos to</span>
                  <span className="gg-display block text-[24px] font-bold leading-none text-[#1e6fd9]">{BUSINESS.phoneDisplay}</span>
                </span>
              </a>
              <a href={BUSINESS.phoneHref} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[#0a1f44]/5 transition hover:ring-[#1e6fd9]/40">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f05a28] text-white"><Phone size={24} weight="fill" /></span>
                <span>
                  <span className="block text-[15px] font-bold text-[#0a1f44]">Or just call, 8 AM to 7 PM daily</span>
                  <span className="gg-display block text-[24px] font-bold leading-none text-[#f05a28]">{BUSINESS.phoneDisplay}</span>
                </span>
              </a>
              <p className="flex items-center gap-2 pt-1 text-[14px] text-[#0a1f44]/60">
                <Camera size={18} weight="bold" /> Up to 6 photos. They shrink on your phone first, so it&rsquo;s quick even on one bar.
              </p>
            </div>
          </div>
          <div className="gg-reveal">
            <JobForm />
          </div>
        </div>
      </section>

      {/* ═══════════ SERVICE AREA + FAQ ═══════════ */}
      <section id="area" className="gg-sand scroll-mt-16 py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
          <div className="gg-reveal">
            <p className="gg-marker text-[22px] text-[#1e6fd9]">Our waters</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[60px]">
              Missoula and the towns around it.
            </h2>
            <ul className="mt-8 flex flex-wrap gap-2.5">
              {AREA.map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-[15px] font-semibold text-[#0a1f44] shadow-sm ring-1 ring-[#0a1f44]/8">
                  <MapPin size={16} weight="fill" className="text-[#f05a28]" /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[15px] text-[#0a1f44]/65">Somewhere else in western Montana? Ask. If we can get the trailer there, we&rsquo;ll talk.</p>
            <div className="mt-8 overflow-hidden rounded-3xl ring-1 ring-[#0a1f44]/10">
              <iframe
                title="Go Getter's service area around Missoula, Montana"
                src="https://www.google.com/maps?q=Missoula,+MT&z=8&output=embed"
                className="h-[280px] w-full border-0 sm:h-[320px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <div className="gg-reveal">
            <p className="gg-marker text-[22px] text-[#1e6fd9]">Questions that come up</p>
            <h2 className="gg-display mt-2 text-[44px] font-extrabold leading-[0.92] text-[#0a1f44] sm:text-[60px]">
              Clear as tide pool water.
            </h2>
            <div className="mt-8 space-y-3">
              {[
                { q: "How much does it cost?", a: "It depends on how much room your stuff takes in the trailer. The calculator above gives you a ballpark in seconds, and photos let us confirm the real number before any work starts. No surprise fees when we show up." },
                { q: "How fast can you come?", a: "Usually the same day. Customers have had us in their driveway 15 minutes after calling, on a Sunday, and late in the evening when nobody else in town was open. Call or text and we'll give you the soonest slot." },
                { q: "Do I have to carry anything out?", a: "Nope. We do all the lifting and loading from wherever it's sitting: the garage, the basement, the back of the yard. Then we sweep up." },
                { q: "Do you tear down sheds or haul cars?", a: "Yes and yes. We've taken apart sheds, pulled a junk car off a busy road in under an hour, and hauled cars as far as Lolo Hot Springs to Great Falls. Tell us about it in the form or send a photo." },
                { q: "I can't be there. Can you still do it?", a: "Yes. Plenty of our jobs are for families clearing out a parent's house from out of town, and landlords or realtors getting a place ready. Send photos, we confirm the price, and we'll send you a video of the finished job." },
                { q: "What happens to my stuff?", a: "Anything still usable, we try to donate. What we can recycle gets recycled. The rest is disposed of properly. Tell us if there's something you want to go somewhere specific." },
                { q: "Anything you can't take?", a: "Paint, chemicals and other hazardous materials have special rules. Text us a photo and we'll tell you straight." },
              ].map((f) => (
                <details key={f.q} className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#0a1f44]/6 open:ring-[#1e6fd9]/30">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold text-[#0a1f44] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#eaf3fe] text-[20px] leading-none text-[#1e6fd9] transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#0a1f44]/70">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ FINAL CTA: the deep end again ═══════════ */}
      <section className="gg-ocean relative overflow-hidden py-24 text-center sm:py-32">
        <div className="gg-rays" aria-hidden="true" />
        <Bubbles count={20} seed={17} />
        <Swimmers fish={[{ top: "8%", width: 80, duration: 22, delay: -4, opacity: 0.5 }]} />
        <Wave to="#efe5cf" flip />
        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-8">
          <img src={`${ASSET}/clownfish-360.webp`} alt="" className="mx-auto w-28 sm:w-36" />
          <h2 className="gg-display mt-6 text-[54px] font-extrabold leading-[0.9] sm:text-[88px]">
            Water you waiting for?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[18px] leading-relaxed text-white/80">
            That pile isn&rsquo;t going to swim off on its own. One call, text or photo and it&rsquo;s handled.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={BUSINESS.phoneHref} className="gg-display inline-flex items-center justify-center gap-2 rounded-full bg-[#f05a28] px-8 py-4 text-[21px] font-bold tracking-wide text-white shadow-[0_18px_40px_-14px_rgba(240,90,40,0.95)] transition hover:bg-[#ff6b37]">
              <Phone size={22} weight="fill" /> Call {BUSINESS.phoneDisplay}
            </a>
            <a href={BUSINESS.smsHref} className="gg-display inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-8 py-4 text-[21px] font-bold tracking-wide text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20">
              <ChatCircleText size={22} weight="fill" /> Text a photo
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════ FOOTER: the sea floor ═══════════ */}
      <footer className="bg-[#041a3d] text-white/75">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img src={`${ASSET}/clownfish-360.webp`} alt="" className="h-10 w-auto" />
              <p className="gg-display text-[24px] font-extrabold leading-none text-white">
                Go Getter&rsquo;s <span className="block text-[13px] tracking-[0.28em] text-[#ffb08c]">Junk Removal</span>
              </p>
            </div>
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed">Family-owned junk removal and cleanouts. Proudly Missoula, Montana.</p>
          </div>
          <div className="space-y-2 text-[15px]">
            <p className="gg-display text-[15px] font-bold tracking-[0.2em] text-white">Reach us</p>
            <a className="block hover:text-white" href={BUSINESS.phoneHref}>{BUSINESS.phoneDisplay}</a>
            <a className="block hover:text-white" href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
            <p>{BUSINESS.hours}</p>
            <p>{BUSINESS.city}</p>
          </div>
          <div className="space-y-2 text-[15px]">
            <p className="gg-display text-[15px] font-bold tracking-[0.2em] text-white">Follow along</p>
            <a className="inline-flex items-center gap-2 hover:text-white" href={BUSINESS.facebookUrl} target="_blank" rel="noopener noreferrer">
              <FacebookLogo size={20} weight="fill" /> Facebook
            </a>
            <br />
            <a className="inline-flex items-center gap-2 hover:text-white" href={BUSINESS.googleUrl} target="_blank" rel="noopener noreferrer">
              <GoogleLogo size={20} weight="bold" /> Google reviews
            </a>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-[13px] text-white/50 sm:flex-row sm:px-8">
            <p>© {new Date().getFullYear()} Go Getters Junk Removal LLC</p>
            {/* Sales preview only: drop this link the day the site launches. */}
            <a href="/clients/go-getters-junk-removal/scorecard" className="hover:text-white">How this site stacks up in Missoula</a>
            <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 hover:text-white">
              <BluejayLogo size={18} /> Built by BlueJays, get your free site audit
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
