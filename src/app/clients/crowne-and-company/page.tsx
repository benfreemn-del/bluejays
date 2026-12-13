import { ArchArt, Crown, Daisy, Fern, Hanger, Scallop, Sprig, Teacup, Wildflower } from "./art";
import AskForm from "./ask-form";

/** Fill these in once Laura confirms them (see layout.tsx). Blank hides the link. */
const SHOP = {
  town: "Hoodsport, Washington",
  instagram: "",
  facebook: "",
};

const FINDS = [
  { t: "Vintage", d: "One-of-a-kind pieces chosen by hand, each with a story before it gets to you. When it's gone, it's gone.", Art: Hanger },
  { t: "Boho", d: "Flowing, easygoing clothing and accessories for women who like to wear something a little different.", Art: Wildflower },
  { t: "Nature", d: "Botanical, earthy and outdoorsy finds that bring the woods and the water home with you.", Art: Fern },
  { t: "Grandma's house", d: "The cozy, sentimental side of the shop. The kind of things that remind you of your grandmother's house.", Art: Teacup },
] as const;

const MARQUEE = ["Vintage", "Boho", "Botanical", "Grandma chic", "One of a kind", "Women's boutique", "Hood Canal"];

export default function CrowneHome() {
  const socials = [
    { label: "Instagram", href: SHOP.instagram },
    { label: "Facebook", href: SHOP.facebook },
  ].filter((s) => s.href);
  return (
    <>
      <header className="cc-header">
        <div className="cc-wrap cc-header-row">
          <a href="#top" className="cc-logo" aria-label="Crowne & Company home">
            <Crown size={30} />
            <span>Crowne <em>&amp; Co.</em></span>
          </a>
          <nav className="cc-nav" aria-label="Main">
            <a href="#finds">What you&rsquo;ll find</a>
            <a href="#ask">Ask about an item</a>
            <a href="#visit">Visit</a>
          </nav>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="cc-hero">
          <Fern className="cc-hero-fern" color="#7f8f6e" />
          <div className="cc-wrap cc-hero-grid">
            <div className="cc-hero-copy">
              <p className="cc-kicker">A women&rsquo;s boutique · {SHOP.town}</p>
              <h1 className="cc-display">
                Vintage finds, boho pieces <span className="cc-amp">&amp;</span> a little bit of <em>grandma&rsquo;s house.</em>
              </h1>
              <p className="cc-lede">
                Crowne &amp; Company is full of one-of-a-kind vintage, boho clothing and accessories, nature-inspired
                treasures and the cozy, handed-down pieces that feel like home.
              </p>
              <div className="cc-cta-row">
                <a href="#visit" className="cc-btn">Plan a visit</a>
                <a href="#ask" className="cc-btn cc-btn-ghost">Ask about an item</a>
              </div>
            </div>
            <ArchArt />
          </div>
        </section>

        {/* Marquee */}
        <div className="cc-marquee" aria-hidden="true">
          <div className="cc-marquee-track">
            {[...MARQUEE, ...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i}>{m} <Daisy className="cc-marquee-daisy" /></span>
            ))}
          </div>
        </div>

        {/* Finds */}
        <section id="finds" className="cc-section">
          <div className="cc-wrap">
            <div className="cc-section-head">
              <p className="cc-script cc-script-rose">what you&rsquo;ll find</p>
              <h2 className="cc-h2">Four corners of the shop</h2>
            </div>
            <div className="cc-finds">
              {FINDS.map(({ t, d, Art }) => (
                <article key={t} className="cc-find">
                  <div className="cc-find-art"><Art className="cc-find-svg" /></div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* One of a kind band */}
        <section className="cc-band">
          <Scallop fill="#4f5d45" />
          <div className="cc-band-inner">
            <Sprig className="cc-band-sprig" color="#e9dcc6" berry="#c99189" />
            <div className="cc-wrap cc-band-grid">
              <div>
                <p className="cc-script cc-script-light">the thing about vintage</p>
                <h2 className="cc-h2 cc-h2-light">There is only one of it. When it&rsquo;s gone, it&rsquo;s gone.</h2>
              </div>
              <div className="cc-band-copy">
                <p>New finds land on our Instagram and Facebook first. If something catches your eye, don&rsquo;t wait for the weekend: send us a note and we&rsquo;ll tell you if it&rsquo;s still here.</p>
                <a href="#ask" className="cc-btn cc-btn-light">Ask about an item</a>
              </div>
            </div>
          </div>
          <Scallop fill="#4f5d45" flip />
        </section>

        {/* Ask */}
        <section id="ask" className="cc-section cc-ask">
          <div className="cc-wrap cc-ask-grid">
            <div>
              <p className="cc-script cc-script-rose">saw something you love?</p>
              <h2 className="cc-h2">Ask about an item</h2>
              <p className="cc-body-lg">Tell us what caught your eye: a post, a photo, or just a description. We&rsquo;ll let you know if it&rsquo;s still available.</p>
              <div className="cc-ask-art" aria-hidden="true">
                <Daisy className="cc-ask-d1" />
                <Daisy className="cc-ask-d2" petal="#f6dcd3" />
                <Sprig className="cc-ask-sprig" />
              </div>
            </div>
            <div className="cc-card">
              <AskForm />
            </div>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="cc-section cc-visit">
          <div className="cc-wrap cc-visit-inner">
            <Crown size={56} />
            <p className="cc-script cc-script-rose">come say hello</p>
            <h2 className="cc-h2">Visit Crowne &amp; Company</h2>
            <p className="cc-body-lg">{SHOP.town}, on Hood Canal.</p>
            <p className="cc-visit-note">Shop hours and the exact address go here once confirmed. Follow along for open days and new arrivals.</p>
            {socials.length > 0 && (
              <div className="cc-cta-row cc-center">
                {socials.map((s) => (
                  <a key={s.label} href={s.href} className="cc-btn" target="_blank" rel="noopener noreferrer">{s.label}</a>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="cc-footer">
        <div className="cc-wrap cc-footer-row">
          <span className="cc-logo cc-logo-light">
            <Crown size={26} color="#e9dcc6" />
            <span>Crowne <em>&amp; Co.</em></span>
          </span>
          <span>© {new Date().getFullYear()} Crowne &amp; Company · {SHOP.town}</span>
          <a href="https://bluejayportfolio.com" target="_blank" rel="noopener">Website by BlueJays</a>
        </div>
      </footer>

      <div className="cc-mobile-bar">
        <a href="#ask" className="cc-btn">Ask about an item</a>
        <a href="#visit" className="cc-btn cc-btn-ghost">Visit</a>
      </div>
    </>
  );
}
