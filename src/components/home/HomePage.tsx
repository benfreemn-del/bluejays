import Image from "next/image";
import ValueCalculator from "./ValueCalculator";
import Link from "next/link";
import { BluejayLogoCircle } from "@/components/BluejayLogo";
import { TESTIMONIALS } from "@/app/audit/testimonials-data";
import { clientSiteFor } from "@/lib/client-site-urls";
import { BUNDLE, REP, REP_EMAIL, REVIEW_HREF, SERVICES, smsHref, telHref } from "./offer";

/* Homepage, repositioned 2026-12-06: licensing + logo + website for local
   small businesses. Redesigned 2026-12-10 around David, the sales
   partner who hands this URL out: David is the person you call. The designer stays
   behind the curtain and Ben is not named anywhere on this page (Ben 2026-12-10).
   Websites lead (Ben 2026-12-10: digital presence is the #1 thing).
   Server-rendered, no client JS. Styles scoped under .bj-home (see home.css). */

// Seven examples, ordered by cover image (most visually pleasing first), per
// Ben 2026-12-11 email. Mountain View + Hector removed the same day (too many on mobile).
const WORK = [
  { slug: "rain-shadow-pest", img: "rain-shadow", name: "Rain Shadow Pest Control", what: "Website + pest library + quote form", href: "https://rainshadowpest.com" },
  { slug: "meyer-electric", img: "meyer-electric", name: "Meyer Electric", what: "Website + Tesla Powerwall pages" },
  { slug: "elite-hardscapes-and-landscapes", img: "elite", name: "Elite Hardscapes", what: "Website + own domain + Google setup", href: "https://www.elitehardscapesnw.com" },
  { slug: "olympic-inspections", img: "olympic", name: "Olympic Inspections", what: "New name, logo, website + booking" },
  { slug: "family-care-cleaning", img: "family-care", name: "Family Care Cleaning", what: "Website + quote form" },
  { slug: "thrive-church-sequim", img: "thrive", name: "Thrive Church", what: "Website + connect card + prayer forms" },
  { slug: "zenith-sports", img: "tekky", name: "Tekky", what: "Website + online store for the TEKKY ball" },
];

const LOGOS = [
  { img: "bluejay", name: "BlueJay" },
  { img: "jet-plumbing", name: "Jet Plumbing & Heating" },
  { img: "hector", name: "Hector Landscaping" },
  { img: "pest-police", name: "Pest Police" },
  { img: "olympic-inspections", name: "Olympic Inspections" },
  { img: "peninsula-paving", name: "Peninsula Paving" },
  { img: "lineplay", name: "LinePlay Football" },
  { img: "mt-view", name: "Mountain View Landscaping" },
  { img: "family-care", name: "Family Care Cleaning" },
  { img: "lcac", name: "Lewis County Autism Coalition" },
  { img: "kr-ranches", name: "KR Ranches" },
  { img: "furline", name: "Furline" },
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
  { q: "Who actually does the work?", a: "We are a two man team. David is the person you talk to, start to finish, and he works with our designer on every license, logo and site. No account managers, no call centers, no handoffs." },
  { q: "Do you only work in one state?", a: "No. Websites, logos and business licensing, anywhere in the USA. We work by text, phone and email." },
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
  // Ben 2026-12-11: four written quotes, no video. The site is David's, so the
  // owner's first name in two quotes is shown as [BlueJays], in brackets, the
  // way an editor marks a substitution. The words are otherwise the client's.
  const quotes = TESTIMONIALS.slice(0, 4).map((t) => ({
    ...t,
    quote: t.quote.replace(/^Hi, this is Luke with Pine & Particle\. /, "").replace(/\bBen with BlueJays\b/, "BlueJays").replace(/\bBen\b/g, "[BlueJays]").replace(/\bhim\b/g, "them").replace(/\bHe did\b/, "They did").replace(/\bhe made\b/, "they made").replace(/\s+—\s+/g, ", "),
  }));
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
            <a href="#work">Examples</a>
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
              <p className="bj-kicker">{REP.fullName} · BlueJays</p>
              <h1 className="bj-display">
                Does your business stand out online?
                <em>We make sure it does.</em>
              </h1>
              <p className="bj-lede">
                A website that gets you found and called, the logo that goes on it, and your business license
                filed. One person to talk to, fair prices, and you see the finished site before you pay.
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
              <ul className="bj-proof" aria-label="Why people trust BlueJays">
                <li><strong>10+</strong> live client sites</li>
                <li><strong>Any state</strong>, start to finish</li>
                <li><strong>Two man team</strong>, no handoffs</li>
              </ul>
            </div>

            <figure className="bj-hero-photo">
              <Image src="/home/dave.webp" alt={`${REP.fullName} with his wife`} width={1200} height={1500} sizes="(max-width: 900px) 92vw, 40vw" priority />
              <figcaption>
                <strong>{REP.fullName}</strong>
                <span>Your BlueJays contact</span>
              </figcaption>
            </figure>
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
        <section id="services" className="bj-section bj-jay bj-jay-r">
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

            <p className="bj-price-fine">
              Prices are before sales tax. If sales tax applies where you are, {REP.name} tells you the total up front, so there are no surprises.
            </p>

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
        <section id="work" className="bj-section bj-section-tint bj-jay bj-jay-l">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">Examples</p>
              <h2 className="bj-h2">Sites we have built. Click any of them, they are live.</h2>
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
                      <p>{w.what}</p>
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
        <section className="bj-section bj-section-tint bj-jay bj-jay-r bj-jay-low">
          <div className="bj-wrap">
            <div className="bj-head">
              <p className="bj-kicker">In their words</p>
              <h2 className="bj-h2">Small businesses, real results.</h2>
            </div>
            <div className="bj-quotes">
              {quotes.map((t) => (
                <figure key={t.name} className="bj-quote">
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

        {/* ── Value: real stats + calculator (2026-12-11) ── */}
        <section id="value" className="bj-value">
          <div className="bj-wrap bj-value-grid">
            <div>
              <p className="bj-kicker bj-kicker-light">Do the math</p>
              <h2 className="bj-h2 bj-h2-light">What is one new customer worth to you?</h2>
              <p className="bj-value-lede">
                People look you up before they call you. If they cannot find you, or what they find looks old,
                they call the next name. A site that gets found and gets the phone to ring is not a cost, it is
                the cheapest employee you will ever have.
              </p>
              <ul className="bj-stats" aria-label="How customers find businesses">
                <li><strong>84%</strong><span>of US consumers searched online for a local business in the last three months</span></li>
                <li><strong>6 in 10</strong><span>Google searches happen on a phone</span></li>
                <li><strong>76%</strong><span>of people who search for something nearby on their phone visit a business within a day</span></li>
                <li><strong>70%</strong><span>of mobile searchers have called a business straight from the search results</span></li>
              </ul>
              <p className="bj-stats-src">
                Sources: BrightLocal Consumer Search Behavior survey 2026 · Semrush and StatCounter 2025 · Google and Ipsos mobile search research.
              </p>
            </div>
            <ValueCalculator />
          </div>
        </section>

        {/* ── About ── */}
        <section id="about" className="bj-section bj-jay bj-jay-l bj-jay-low">
          <div className="bj-wrap bj-about">
            <div>
              <p className="bj-kicker">Who you are working with</p>
              <h2 className="bj-h2">Hi, I&apos;m {REP.name}.</h2>
              <div className="bj-about-copy">
                <p>I live with my wife and our little one. I spend my week around working people, and I keep meeting great small business owners with no website, an old logo, or paperwork they have been meaning to file for two years.</p>
                <p>That is what BlueJays fixes. You talk to me. I come look at what you have, tell you what you need and what you can skip, and give you a price on the spot. No account managers, no runaround.</p>
                <p>We are a two man team. I will work with our designer to bring your vision to life while prioritizing what gets you business. You never have to chase anyone. You talk to me.</p>
              </div>
              <a href={text} className="bj-btn">Text {REP.name} <Arrow /></a>
            </div>
            <aside className="bj-contact-card" aria-label="How to reach David">
              <p className="bj-contact-k">Reach {REP.name}</p>
              <dl>
                {REP.phone && (
                  <div><dt>Text or call</dt><dd><a href={telHref(REP.phone)}>{REP.phone}</a></dd></div>
                )}
                <div><dt>Email</dt><dd><a href={`mailto:${REP_EMAIL}`}>{REP_EMAIL}</a></dd></div>
                <div><dt>What to send</dt><dd>Your business name and what you do. A photo of your truck, shop or old card helps.</dd></div>
                <div><dt>Where</dt><dd>Any state. We work by text, phone and email.</dd></div>
              </dl>
            </aside>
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
        <section className="bj-final bj-jay bj-jay-r">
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
