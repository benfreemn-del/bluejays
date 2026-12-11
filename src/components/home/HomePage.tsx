import Image from "next/image";
import Link from "next/link";
import { BluejayLogoCircle } from "@/components/BluejayLogo";
import { TESTIMONIALS } from "@/app/audit/testimonials-data";
import { clientSiteFor } from "@/lib/client-site-urls";
import { BUNDLE, REP, REP_EMAIL, REVIEW_HREF, SERVICES, smsHref, telHref } from "./offer";

/* Homepage, repositioned 2026-12-06: licensing + logo + website for local
   small businesses, trades welcome. Redesigned 2026-12-10 around David, the sales
   partner who hands this URL out: David is the person you call. The build crew stays
   behind the curtain and Ben is not named anywhere on this page (Ben 2026-12-10).
   Websites lead (Ben 2026-12-10: digital presence is the #1 thing).
   Server-rendered, no client JS. Styles scoped under .bj-home (see home.css). */

const WORK = [
  { slug: "meyer-electric", img: "meyer-electric", name: "Meyer Electric", town: "Sequim", what: "Website + Tesla Powerwall pages" },
  { slug: "elite-hardscapes-and-landscapes", img: "elite", name: "Elite Hardscapes", town: "Port Angeles", what: "Website + own domain + Google setup", href: "https://www.elitehardscapesnw.com" },
  { slug: "thrive-church-sequim", img: "thrive", name: "Thrive Church", town: "Sequim", what: "Website + connect card + prayer forms" },
  { slug: "mt-view-landscaping", img: "mtview", name: "Mountain View Landscaping", town: "Auburn", what: "Website + owner portal" },
  { slug: "olympic-inspections", img: "olympic", name: "Olympic Inspections", town: "Statewide", what: "New name, logo, website + booking" },
  { slug: "hector-landscaping", img: "hector", name: "Hector Landscaping", town: "Renton", what: "Website that filled the schedule" },
];

const LOGOS = [
  { img: "pest-police", name: "Pest Police" },
  { img: "olympic-inspections", name: "Olympic Inspections" },
  { img: "peninsula-paving", name: "Peninsula Paving" },
];

const STEPS = [
  { n: "01", t: "Talk to David", d: "Tell David about your business (or your idea). We look at your website, your Google listing and your paperwork, and tell you plainly what is missing. No pitch deck." },
  { n: "02", t: "We build it", d: "Licensing filed, logo drafted, website built. You see the finished site before you pay for it. If it is not right, it is not done." },
  { n: "03", t: "You launch", d: "We go live together. You get every file, every login and a list of your renewal dates. David is a text away after that." },
];

const FAQS = [
  { q: "Are you a lawyer or an accountant?", a: "No. We handle the filing and paperwork for standard small-business setups in any state (LLC, state license, city endorsements, EIN). If your situation needs legal or tax advice, we will tell you and point you to someone who does that." },
  { q: "Do I own my website, domain and logo?", a: "Yes. The domain is registered in your name, the logo files are yours, and the site is built so it can move anywhere. No hostage situations." },
  { q: "What does it cost after launch?", a: "The website is $997 one-time, which includes domain registration and hosting setup, then $29 a month after year one for hosting and small updates. Licensing and logos are one-time. State fees are passed through at cost." },
  { q: "How fast is it?", a: "Most websites go live in 1 to 2 weeks. A full Open for Business setup takes about two weeks, depending on how fast the state processes your filing." },
  { q: "Do you really take trades?", a: "Yes. Vehicles, trailers, equipment, tools, even services. Part trade, part cash is common. Tell David what you have and you will get a straight answer." },
  { q: "Who actually does the work?", a: "David is the person you talk to, start to finish. Behind him is a small build crew that files the paperwork, draws the logos and builds every site. No account managers, no call centers, no handoffs." },
  { q: "I'm not in Washington. Can you still help?", a: "Yes. Websites, logos and business licensing, in any state." },
];

const workHref = (w: (typeof WORK)[number]) => {
  if (w.href) return w.href;
  const site = clientSiteFor(w.slug);
  return site.kind === "none" ? null : site.href;
};

function Arrow() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className="bj-arrow">
      <path d="M4 10h12m-5-5 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="bj-check">
      <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomePage() {
  // Only quotes that do not name the builder (the site is David's; Ben stays behind the curtain).
  const quotes = TESTIMONIALS.filter((t) => !/\bBen\b/.test(t.quote)).slice(0, 4);
  const text = REP.phone ? smsHref(REP.phone) : REVIEW_HREF;
  return (
    <div className="bj-home">
      {/* ── Nav ── */}
      <header className="bj-nav">
        <div className="bj-wrap bj-nav-inner">
          <Link href="/" className="bj-brand" aria-label="BlueJays home">
            <BluejayLogoCircle size={34} />
            <span>BlueJays</span>
          </Link>
          <nav className="bj-nav-links" aria-label="Main">
            <a href="#services">Services</a>
            <a href="#work">Work</a>
            <a href="#trade">Trades</a>
            <a href="#about">About</a>
          </nav>
          {REP.phone ? (
            <a href={smsHref(REP.phone)} className="bj-btn bj-btn-sm">Text {REP.name}</a>
          ) : (
            <a href={REVIEW_HREF} className="bj-btn bj-btn-sm">Free review</a>
          )}
        </div>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="bj-hero">
          <div className="bj-wrap bj-hero-grid">
            <div className="bj-hero-copy">
              <p className="bj-eyebrow">
                <span className="bj-dot" /> {REP.name} · BlueJays{REP.home ? ` · ${REP.home}` : ""}
              </p>
              <h1 className="bj-display">
                Does your business stand out online?
                <em> We make sure it does.</em>
              </h1>
              <p className="bj-lede">
                We build the website that gets you found and called, design the logo that goes on it,
                and file your business license so it is all official. Local people, fair prices, and you see
                your site finished before you pay.
              </p>
              <div className="bj-cta-row">
                <a href={text} className="bj-btn">
                  Text {REP.name} about your business <Arrow />
                </a>
                {REP.phone ? (
                  <a href={telHref(REP.phone)} className="bj-btn-ghost">Or call {REP.phone}</a>
                ) : (
                  <a href="#services" className="bj-btn-ghost">See prices</a>
                )}
              </div>
              <ul className="bj-proof-pills" aria-label="Why people trust BlueJays">
                <li><strong>10+</strong> live client sites</li>
                <li><strong>Any state</strong>, start to finish</li>
                <li><strong>Trades</strong> welcome</li>
              </ul>
            </div>

            <div className="bj-hero-art">
              <div className="bj-rep-card">
                <Image src="/home/dave.webp" alt={`${REP.name} with his wife`} width={900} height={1125} sizes="(max-width: 900px) 60vw, 30vw" priority />
                <div className="bj-rep-meta">
                  <strong>{REP.name}</strong>
                  <span>Upgrade your business today</span>
                </div>
              </div>
              <div className="bj-frame bj-frame-back" aria-hidden="true">
                <span className="bj-frame-bar"><i /><i /><i /></span>
                <Image src="/home/work/thrive.webp" alt="" width={1200} height={750} />
              </div>
              <div className="bj-frame bj-frame-front">
                <span className="bj-frame-bar"><i /><i /><i /></span>
                <Image src="/home/work/meyer-electric.webp" alt="" width={1200} height={750} />
              </div>
              <div className="bj-logo-chip" aria-hidden="true">
                <Image src="/home/logos/pest-police.webp" alt="" width={120} height={120} />
              </div>
              <div className="bj-license-chip" aria-hidden="true">
                <span className="bj-license-k">WA business license</span>
                <span className="bj-license-v">Filed <Check /></span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Client strip ── */}
        <section className="bj-strip" aria-label="Clients">
          <div className="bj-wrap bj-strip-inner">
            <span className="bj-strip-label">Built for</span>
            {["Meyer Electric", "Elite Hardscapes", "Thrive Church", "Mountain View Landscaping", "Olympic Inspections", "Lewis County Autism Coalition", "Tekky Soccer"].map((n) => (
              <span key={n} className="bj-strip-name">{n}</span>
            ))}
          </div>
        </section>

        {/* ── Services ── */}
        <section id="services" className="bj-section">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">Everything a small business needs to start</p>
              <h2 className="bj-h2">Three things. Done right. Priced like a neighbor.</h2>
              <p className="bj-sub">Take one, take all three. Every price is on this page.</p>
            </div>

            <div className="bj-cards">
              {SERVICES.map((s, i) => (
                <article key={s.id} className={`bj-card ${i === 2 ? "bj-card-feature" : ""}`}>
                  <p className="bj-card-kicker">{s.kicker}</p>
                  <h3 className="bj-card-title">{s.name}</h3>
                  <p className="bj-card-pitch">{s.pitch}</p>
                  <p className="bj-price">
                    {s.price}
                    <span>{s.priceNote}</span>
                  </p>
                  <ul className="bj-list">
                    {s.includes.map((x) => (
                      <li key={x}><Check />{x}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            <div className="bj-bundle">
              <div>
                <p className="bj-bundle-tag">Best value</p>
                <h3 className="bj-bundle-title">{BUNDLE.name}: {BUNDLE.price} <span>{BUNDLE.priceNote}</span></h3>
                <p className="bj-bundle-line">{BUNDLE.line} <s>{BUNDLE.separately} separately.</s></p>
              </div>
              <a href={text} className="bj-btn bj-btn-light">Text {REP.name} to start <Arrow /></a>
            </div>
          </div>
        </section>

        {/* ── Work ── */}
        <section id="work" className="bj-section bj-section-tint">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">Real businesses, live right now</p>
              <h2 className="bj-h2">Click any of these. They are real.</h2>
            </div>
            <div className="bj-work">
              {WORK.map((w) => {
                const href = workHref(w);
                const inner = (
                  <>
                    <div className="bj-work-shot">
                      <span className="bj-frame-bar"><i /><i /><i /></span>
                      <Image src={`/home/work/${w.img}.webp`} alt={`${w.name} website`} width={1200} height={750} sizes="(max-width: 760px) 100vw, 33vw" />
                    </div>
                    <div className="bj-work-meta">
                      <h3>{w.name}</h3>
                      <p>{w.town} · {w.what}</p>
                    </div>
                  </>
                );
                return href ? (
                  <a key={w.slug} href={href} target="_blank" rel="noopener" className="bj-work-card">{inner}</a>
                ) : (
                  <div key={w.slug} className="bj-work-card">{inner}</div>
                );
              })}
            </div>

            <div className="bj-logos">
              <p className="bj-kicker">Logos we have drawn</p>
              <div className="bj-logos-row">
                {LOGOS.map((l) => (
                  <figure key={l.img} className="bj-logo-tile">
                    <Image src={`/home/logos/${l.img}.webp`} alt={`${l.name} logo`} width={240} height={240} />
                    <figcaption>{l.name}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="bj-section">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">How it works</p>
              <h2 className="bj-h2">No contracts to decode. No surprise invoices.</h2>
            </div>
            <ol className="bj-steps">
              {STEPS.map((s) => (
                <li key={s.n} className="bj-step">
                  <span className="bj-step-n">{s.n}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section className="bj-section bj-section-tint">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">In their words</p>
              <h2 className="bj-h2">Small businesses, real results.</h2>
            </div>
            <div className="bj-quotes">
              {quotes.map((t) => (
                <figure key={t.name} className="bj-quote">
                  {t.videoUrl && t.posterUrl && t.videoUrl.endsWith(".mp4") && (
                    <video controls preload="none" playsInline poster={t.posterUrl} src={t.videoUrl} aria-label={`${t.name} on video`} />
                  )}
                  <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption>
                    <strong>{t.name}</strong>
                    <span>{t.title}, {t.business}</span>
                    {t.paybackPeriod && <em>Paid for itself in {t.paybackPeriod}</em>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ── Trades ── */}
        <section id="trade" className="bj-trade">
          <div className="bj-wrap bj-trade-grid">
            <div>
              <p className="bj-kicker bj-kicker-light">Yes, really</p>
              <h2 className="bj-h2 bj-h2-light">We take trades.</h2>
              <p className="bj-trade-lede">
                Got a dirt bike, a quad, a side by side, a trailer or some equipment you are not using?
                We will trade our work for it. Licensing, a logo, a website, or all three, for you, your spouse,
                your kid&apos;s side hustle or a friend who keeps saying they will make it official.
              </p>
              <p className="bj-trade-small">Part trade, part cash works too. Worst case you get a straight answer.</p>
              <a href={`mailto:${REP_EMAIL}?subject=Trade%20offer`} className="bj-btn bj-btn-light">
                Make us an offer <Arrow />
              </a>
            </div>
            <ul className="bj-trade-list" aria-label="Things we trade for">
              {["Dirt bikes", "ATVs + quads", "Side by sides", "Go-karts", "Utility trailers", "Tools + shop gear"].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── About ── */}
        <section id="about" className="bj-section">
          <div className="bj-wrap bj-about">
            <div className="bj-about-photo">
              <Image src="/home/dave.webp" alt={`${REP.name} with his wife`} width={900} height={1125} sizes="(max-width: 760px) 100vw, 40vw" />
            </div>
            <div>
              <p className="bj-kicker">Who you are working with</p>
              <h2 className="bj-h2">Hi, I&apos;m {REP.name}.</h2>
              <div className="bj-about-copy">
                <p>I live with my wife and our little girl. I spend my week around working people, and I keep meeting great local business owners with no website, an old logo, or paperwork they have been meaning to file for two years.</p>
                <p>That is what BlueJays fixes. You talk to me. I come look at what you have, tell you what you need and what you can skip, and give you a price on the spot. No account managers, no runaround.</p>
                <p>Behind me is a small build crew that files the paperwork, draws the logos and builds every site. They have formed and licensed businesses of their own, so we know exactly where the paperwork gets stuck. You never have to chase them. You talk to me.</p>
              </div>
              <div className="bj-cta-row">
                <a href={text} className="bj-btn">Text {REP.name} <Arrow /></a>
                {REP.phone && <a href={telHref(REP.phone)} className="bj-btn-ghost">Call {REP.phone}</a>}
                <a href={`mailto:${REP_EMAIL}`} className="bj-btn-ghost">{REP_EMAIL}</a>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="bj-section bj-section-tint">
          <div className="bj-wrap bj-faq-wrap">
            <div className="bj-head">
              <p className="bj-kicker">Straight answers</p>
              <h2 className="bj-h2">Questions people ask me.</h2>
            </div>
            <div className="bj-faq">
              {FAQS.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="bj-final">
          <div className="bj-wrap bj-final-inner">
            <h2 className="bj-display bj-display-sm">Let&apos;s get you open for business.</h2>
            <p className="bj-lede">Tell {REP.name} what you have. You will hear what you need, what it costs, and what you can skip.</p>
            <div className="bj-cta-row bj-center">
              <a href={text} className="bj-btn">Text {REP.name} <Arrow /></a>
              {REP.phone ? (
                <a href={telHref(REP.phone)} className="bj-btn-ghost">Or call {REP.phone}</a>
              ) : (
                <a href={`mailto:${REP_EMAIL}`} className="bj-btn-ghost">Email {REP.name}</a>
              )}
            </div>
          </div>
        </section>
      </main>

      {REP.phone && (
        <div className="bj-mobile-bar" aria-label="Contact David">
          <a href={smsHref(REP.phone)} className="bj-btn">Text {REP.name}</a>
          <a href={telHref(REP.phone)} className="bj-btn bj-btn-light">Call</a>
        </div>
      )}

      <footer className="bj-foot">
        <div className="bj-wrap bj-foot-inner">
          <Link href="/" className="bj-brand">
            <BluejayLogoCircle size={28} />
            <span>BlueJays</span>
          </Link>
          <p>Websites, logos and business licensing. Talk to {REP.name}. Any state.</p>
          <nav aria-label="Footer">
            <Link href="/agency">AI marketing systems</Link>
            <Link href="/partners/apply">Partners</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <a href={`mailto:${REP_EMAIL}`}>Contact</a>
          </nav>
          <small>© {new Date().getFullYear()} BlueJay Business Solutions LLC</small>
        </div>
      </footer>
    </div>
  );
}
