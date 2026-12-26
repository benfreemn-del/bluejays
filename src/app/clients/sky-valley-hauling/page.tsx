import { Broom, Camera, ChatCircleText, HandCoins, House, MapPin, Phone, ShieldCheck, Storefront, Truck } from "@phosphor-icons/react/dist/ssr";
import BluejayLogo from "@/components/BluejayLogo";
import SiteNav from "./site-nav";
import LoadTrailer from "./load-trailer";
import Sweep from "./sweep";
import QuoteForm from "./quote-form";
import { Mark, Treeline, Valley } from "./art";
import { ASSET, BUSINESS, FAQ, SERVICE_GROUPS, SITE_URL, TOWNS, smsWith } from "./data";

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: BUSINESS.fullName,
  description: "Family-owned junk removal and hauling in Monroe, Washington.",
  url: SITE_URL,
  telephone: "+1-425-350-7988",
  image: `https://bluejayportfolio.com${ASSET}/og-image.jpg`,
  address: { "@type": "PostalAddress", addressLocality: "Monroe", addressRegion: "WA", addressCountry: "US" },
  areaServed: TOWNS.map((t) => ({ "@type": "City", name: `${t}, WA` })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Hauling services",
    itemListElement: SERVICE_GROUPS.flatMap((g) => g.services).map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  },
};

const PHOTO_TEXT = smsWith("Hi Sky Valley! I'd like a quote. My city is: ");
const H2 = "sv-display text-[38px] font-extrabold leading-[1.02] sm:text-[54px]";
const PAD = "py-20 sm:py-24 lg:py-28";
const WRAP = "relative mx-auto max-w-7xl px-5 sm:px-8";

const PROMISES = [
  { Icon: HandCoins, t: "Upfront pricing", d: "You know the price before we start." },
  { Icon: Broom, t: "Broom-swept guarantee", d: "We sweep up before we leave." },
  { Icon: ShieldCheck, t: "Careful with your place", d: "Property protection on every carry." },
  { Icon: House, t: "Local and family-owned", d: "Based right here in Monroe." },
];

const STEPS = [
  { t: "Snap a few photos", d: "Get the whole pile in. Text them over with your city." },
  { t: "Get your quote", d: "Usually right from the photos, so there's no waiting on a visit." },
  { t: "We load and haul", d: "Lifting, loading, hauling and disposal. All of it, all us." },
  { t: "Swept and done", d: "We clean up the spot before the trailer pulls out." },
];

export default function SkyValleyPage() {
  let n = 0;
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <SiteNav />

      {/* ═══════════ HERO ═══════════ */}
      <section id="top" className="sv-hero pb-[300px] pt-28 sm:pb-[340px] lg:min-h-[max(860px,100svh)] lg:pb-72 lg:pt-32">
        <Valley />
        <div className={WRAP}>
          <h1 className="sv-display max-w-3xl text-[52px] font-extrabold leading-[0.96] sm:text-[80px] lg:text-[96px]">
            Take your <span className="text-[#ffd978]">space</span> back.
          </h1>
          <p className="mt-5 max-w-xl text-[19px] leading-relaxed text-white/95 sm:text-[21px]">
            Junk removal and hauling out of Monroe. Text us a few photos and your city, and we can usually quote it right from those.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a href={PHOTO_TEXT} className="sv-btn sv-btn-gold"><Camera size={23} weight="fill" /> Text photos for a quote</a>
            <a href={BUSINESS.phoneHref} className="sv-btn sv-btn-glass"><Phone size={22} weight="fill" /> {BUSINESS.phoneDisplay}</a>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[16px] font-semibold">
            <li className="flex items-center gap-2"><House size={19} weight="fill" className="text-[#ffd978]" /> Family-owned in Monroe</li>
            <li className="flex items-center gap-2"><HandCoins size={19} weight="fill" className="text-[#ffd978]" /> Upfront pricing</li>
            <li className="flex items-center gap-2"><Broom size={19} weight="fill" className="text-[#ffd978]" /> Broom-swept guarantee</li>
          </ul>
        </div>
      </section>

      {/* ═══════════ LOAD THE TRAILER ═══════════ */}
      <section id="load" className={`sv-topo scroll-mt-16 ${PAD}`}>
        <div className={WRAP}>
          <div className="sv-reveal max-w-3xl">
            <h2 className={H2}>What&rsquo;ll it <span className="sv-road">cost?</span></h2>
            <p className="mt-5 text-[18px] leading-relaxed text-[#0d2240]/80">
              Tap what you&rsquo;ve got and watch the trailer fill up. You get a ballpark, plus a text that&rsquo;s already written. Add photos and send.
            </p>
          </div>
          <div className="sv-reveal mt-10"><LoadTrailer /></div>
        </div>
      </section>

      {/* ═══════════ SERVICES ═══════════ */}
      <section id="services" className={`sv-paper scroll-mt-16 ${PAD}`}>
        <div className={WRAP}>
          <h2 className={`sv-reveal max-w-3xl ${H2}`}>If it fits on the trailer, we&rsquo;ll <span className="sv-road">haul it.</span></h2>
          <div className="mt-12 grid gap-x-12 gap-y-14 lg:grid-cols-3">
            {SERVICE_GROUPS.map((g) => (
              <div key={g.title} className="sv-reveal">
                <h3 className="sv-display text-[28px] font-extrabold leading-tight">{g.title}</h3>
                <p className="mt-1 text-[17px] text-[#0d2240]/75">{g.line}</p>
                <ul className="mt-5 border-t-4 border-[#e8a91f]">
                  {g.services.map((s) => (
                    <li key={s.title} className="flex gap-4 border-b border-[#0d2240]/15 py-4">
                      <span className="sv-display w-8 shrink-0 text-[20px] font-bold leading-[1.3] tabular-nums text-[#17707a]" aria-hidden="true">{String(++n).padStart(2, "0")}</span>
                      <span>
                        <span className="sv-display block text-[20px] font-bold leading-[1.3]">{s.title}</span>
                        <span className="block text-[16px] leading-relaxed text-[#0d2240]/75">{s.line}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ BROOM-SWEPT ═══════════ */}
      <section className={`sv-night relative overflow-hidden !pb-32 sm:!pb-40 ${PAD}`}>
        <Treeline fill="#eaf1f6" seed={2.7} />
        <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14`}>
          <div className="sv-reveal">
            <h2 className={H2}>We leave it <span className="sv-road">broom-swept.</span></h2>
            <p className="mt-5 text-[18px] leading-relaxed text-white/85">
              Hauling is half the job. When the last piece is loaded, we sweep the spot it was sitting on. That&rsquo;s the guarantee. Go ahead, grab the broom.
            </p>
            <ul className="mt-8 grid gap-5">
              {PROMISES.map(({ Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <Icon size={30} weight="fill" className="mt-0.5 shrink-0 text-[#e8a91f]" />
                  <span><span className="sv-display block text-[20px] font-bold leading-tight">{t}</span><span className="text-[16px] text-white/80">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="sv-reveal">
            <Sweep />
            <p className="mt-4 text-[15px] text-white/75">Illustration. Drag the broom across to clean the garage.</p>
          </div>
        </div>
      </section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <section id="how" className={`sv-topo scroll-mt-16 ${PAD}`}>
        <div className={WRAP}>
          <h2 className={`sv-reveal max-w-3xl ${H2}`}>A few photos in. A <span className="sv-road">clean spot</span> out.</h2>
          <ol className="relative ml-5 mt-12 grid gap-10 md:ml-0 border-l-[6px] border-dashed border-[#e8a91f] pl-9 md:grid-cols-4 md:gap-8 md:border-l-0 md:border-t-[6px] md:pl-0 md:pt-12">
            {STEPS.map((s, i) => (
              <li key={s.t} className="relative">
                <span className="sv-display absolute -left-[62px] top-0 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0d2240] text-[22px] font-extrabold text-white ring-[6px] ring-[#eaf1f6] md:-top-[75px] md:left-0" aria-hidden="true">{i + 1}</span>
                <h3 className="sv-display text-[25px] font-extrabold leading-tight">{s.t}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-[#0d2240]/80">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══════════ PICKUPS ═══════════ */}
      <section className="relative overflow-hidden bg-[#e8a91f] py-16 sm:py-20">
        <div className="absolute inset-0 opacity-25 [background:repeating-conic-gradient(from_0deg_at_85%_120%,#fff_0_4deg,transparent_4deg_10deg)]" aria-hidden="true" />
        <div className={`${WRAP} grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]`}>
          <div className="sv-reveal">
            <h2 className={H2}>Bought it? We&rsquo;ll go get it.</h2>
            <p className="mt-4 max-w-2xl text-[19px] leading-relaxed">
              Found the perfect couch on Marketplace, or a patio set that won&rsquo;t fit in the car? Send the listing and both addresses. We&rsquo;ll pick it up and bring it to you.
            </p>
          </div>
          <div className="sv-reveal flex flex-col gap-3 lg:items-end">
            <a href={smsWith("Hi Sky Valley! I need something picked up and delivered. Here's the listing: ")} className="sv-btn sv-btn-navy"><Storefront size={22} weight="fill" /> Text us the listing</a>
          </div>
        </div>
      </section>

      {/* ═══════════ QUOTE FORM ═══════════ */}
      <section id="quote" className={`sv-paper scroll-mt-16 ${PAD}`}>
        <div className={`${WRAP} grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-14`}>
          <div className="sv-reveal">
            <h2 className={H2}>Show us the <span className="sv-road">pile.</span></h2>
            <p className="mt-5 text-[18px] leading-relaxed text-[#0d2240]/80">
              Photos and your city are what we need most. Send them here, or straight from your phone if that&rsquo;s easier.
            </p>
            <div className="mt-8 grid gap-3">
              <a href={PHOTO_TEXT} className="flex items-center gap-4 rounded-2xl bg-[#0d2240] p-4 text-white transition hover:bg-[#1b3b66]">
                <ChatCircleText size={34} weight="fill" className="shrink-0 text-[#e8a91f]" />
                <span><span className="block text-[16px]">Text your photos to</span><span className="sv-display block text-[26px] font-extrabold leading-tight">{BUSINESS.phoneDisplay}</span></span>
              </a>
              <a href={BUSINESS.phoneHref} className="flex items-center gap-4 rounded-2xl bg-[#eaf1f6] p-4 transition hover:bg-[#dbe7ef]">
                <Phone size={34} weight="fill" className="shrink-0 text-[#17707a]" />
                <span><span className="block text-[16px]">Or call. No answer? Leave a message.</span><span className="sv-display block text-[26px] font-extrabold leading-tight">{BUSINESS.phoneDisplay}</span></span>
              </a>
            </div>
          </div>
          <div className="sv-reveal"><QuoteForm /></div>
        </div>
      </section>

      {/* ═══════════ AREA + FAQ ═══════════ */}
      <section id="area" className={`sv-topo scroll-mt-16 ${PAD}`}>
        <div className={WRAP}>
          <div className="sv-reveal max-w-3xl">
            <h2 className={H2}>Monroe, and up the <span className="sv-road">valley.</span></h2>
            <p className="mt-5 text-[18px] leading-relaxed text-[#0d2240]/80">
              We&rsquo;re based in Monroe and haul for the communities around it. Don&rsquo;t see your town? Text us your city and we&rsquo;ll tell you.
            </p>
          </div>
          <div className="sv-reveal mt-12 overflow-hidden rounded-3xl bg-[#0d2240] text-white">
            <ol className="grid gap-0 px-6 py-8 md:grid-cols-5 md:px-10 md:pb-0 md:pt-12">
              {TOWNS.map((t, i) => (
                <li key={t} className="flex items-center gap-4 py-2.5 md:flex-col md:items-start md:gap-3 md:py-0">
                  <MapPin size={i === 0 ? 40 : 30} weight="fill" className={`shrink-0 md:h-10 ${i === 0 ? "text-[#e8a91f]" : "text-[#5cc0c6]"}`} />
                  <span>
                    <a href={`https://maps.google.com/?q=${encodeURIComponent(`${t}, WA`)}`} target="_blank" rel="noopener noreferrer" className="sv-display text-[24px] font-extrabold leading-tight hover:text-[#ffd978]">{t}</a>
                    {i === 0 && <span className="block text-[15px] text-white/80">Home base</span>}
                  </span>
                </li>
              ))}
            </ol>
            <svg viewBox="0 0 1200 150" preserveAspectRatio="none" className="block h-[90px] w-full md:h-[150px]" aria-hidden="true">
              <path d="M0 128 230 118 420 98l120 8 150-40 90 20 110-52 80 26 100-60 80 34 50-20v138H0z" fill="#1d3a5d" />
              <path d="M0 134c200-10 420-4 620-18s360-34 580-46v80H0z" fill="#1f8a92" />
              <path d="M0 146c220-12 430-6 640-20s340-32 560-44v68H0z" fill="#081629" />
              <path d="M0 149c220-12 430-6 640-20s340-32 560-44" stroke="#e8a91f" strokeWidth="4" strokeDasharray="26 18" fill="none" transform="translate(0 7)" />
            </svg>
          </div>

          <div className="mt-20 grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
            <h2 className={`sv-reveal ${H2}`}>Good questions.</h2>
            <div className="sv-reveal border-t-2 border-[#0d2240]">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-[#0d2240]/25">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[19px] font-bold [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="sv-display text-[30px] leading-none text-[#17707a] transition group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="max-w-2xl pb-6 text-[17px] leading-relaxed text-[#0d2240]/80">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ CLOSER + FOOTER ═══════════ */}
      <section className="sv-night relative overflow-hidden pb-36 pt-24 text-center sm:pb-44 sm:pt-32">
        <Treeline fill="#060f1d" seed={4.2} />
        <div className="relative mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="sv-display text-[46px] font-extrabold leading-[0.98] sm:text-[76px]">One text and it&rsquo;s <span className="text-[#ffd978]">handled.</span></h2>
          <p className="mx-auto mt-5 max-w-xl text-[19px] leading-relaxed text-white/85">Take the photos while you&rsquo;re standing in front of it. We&rsquo;ll take it from there.</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={PHOTO_TEXT} className="sv-btn sv-btn-gold"><Camera size={23} weight="fill" /> Text photos</a>
            <a href={BUSINESS.phoneHref} className="sv-btn sv-btn-glass"><Phone size={22} weight="fill" /> Call {BUSINESS.phoneDisplay}</a>
          </div>
        </div>
      </section>

      <footer className="bg-[#060f1d] text-white/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Mark size={60} />
            <div>
              <p className="sv-display text-[22px] font-extrabold leading-tight text-white">{BUSINESS.fullName}</p>
              <p className="mt-1 text-[16px]">Family-owned junk removal and hauling</p>
            </div>
          </div>
          <div className="grid gap-2 text-[17px]">
            <a className="flex items-center gap-2 font-semibold text-white hover:text-[#ffd978]" href={BUSINESS.phoneHref}><Truck size={20} weight="fill" /> {BUSINESS.phoneDisplay}</a>
            <a className="flex items-center gap-2 hover:text-white" href="https://maps.google.com/?q=Monroe%2C%20WA" target="_blank" rel="noopener noreferrer"><MapPin size={20} weight="fill" /> {BUSINESS.city}</a>
          </div>
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-[14px] text-white/70 sm:flex-row sm:px-8">
            <p>© {new Date().getFullYear()} {BUSINESS.fullName}</p>
            <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 hover:text-white"><BluejayLogo size={18} /> Built by BlueJays — get your free site audit</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
