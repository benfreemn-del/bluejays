/* eslint-disable @next/next/no-img-element -- static client photos, sized by hand */
import Link from "next/link";
import { ASSET, BUSINESS, FEATURED, GALLERY, HOURS, MENU, RATING, REVIEWS, findItem } from "./data";
import { BeeMark, Comb, Footer, Header, MobileBar } from "./parts";
import PreorderForm from "./preorder-form";
import RollsListForm from "./rolls-list-form";

const BASE = "/clients/honeybee-pizzeria";

export default function HoneybeeHome() {
  const pickled = findItem("Pickled!");
  const grinders = MENU.find((s) => s.id === "grinders")!;
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="hb-hero">
          <Comb className="hb-comb-hero" />
          <div className="hb-wrap hb-hero-grid">
            <div className="hb-hero-copy">
              <p className="hb-kicker">Hoodsport · On Hood Canal · Highway 101</p>
              <h1 className="hb-display">
                Sourdough pizza <em>&amp; grinders</em> worth pulling over for.
              </h1>
              <p className="hb-lede">
                12 inch sourdough pies, grinders stacked with meats we smoke ourselves, sauces made in house,
                and Sunday cinnamon rolls that sell out. Locally owned, right on the canal.
              </p>
              <div className="hb-cta-row">
                <a href={BUSINESS.tel} className="hb-btn hb-btn-lg">Call to order {BUSINESS.phone}</a>
                <Link href={`${BASE}/menu`} className="hb-btn hb-btn-lg hb-btn-ghost">See the full menu</Link>
              </div>
              <a href="#reviews" className="hb-rating">
                <span className="hb-stars" aria-hidden="true">★★★★★</span>
                <strong>{RATING.stars}</strong> from {RATING.count} Google reviews
              </a>
              <ul className="hb-hero-facts">
                <li><strong>Sourdough</strong> crust, every pie</li>
                <li><strong>San Marzano</strong> no-cook red sauce</li>
                <li><strong>Smoked</strong> in house</li>
              </ul>
            </div>
            <figure className="hb-hero-photo">
              <img src={`${ASSET}/pickled-1400.webp`} srcSet={`${ASSET}/pickled-700.webp 700w, ${ASSET}/pickled-1400.webp 1400w`} sizes="(max-width: 900px) 100vw, 52vw" alt="The Pickled! sourdough pizza: dill pickles, candied jalapeños and bacon on garlic cream sauce" width={1400} height={1155} fetchPriority="high" />
              <figcaption className="hb-badge">
                <BeeMark size={30} />
                <span>
                  <strong>Try the Pickled!</strong>
                  <em>Our most talked-about pie</em>
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Open today strip */}
        <section className="hb-strip" aria-label="Hours">
          <div className="hb-wrap hb-strip-row">
            {HOURS.filter((h) => h.time !== "Closed").map((h) => (
              <p key={h.day}><span>{h.day.slice(0, 3)}</span> {h.time}</p>
            ))}
            <p className="hb-strip-closed"><span>Mon · Tue</span> Closed</p>
          </div>
        </section>

        {/* Signature */}
        <section className="hb-section hb-signature">
          <div className="hb-wrap hb-sig-grid">
            <div className="hb-sig-card">
              <p className="hb-kicker">The one everybody talks about</p>
              <h2 className="hb-h2">Pickled!</h2>
              <p className="hb-sig-desc">{pickled.desc}</p>
              <p className="hb-price-big">${pickled.price}</p>
              <blockquote className="hb-quote">
                &ldquo;Best pickle pizza you will ever eat.&rdquo;
                <cite>A customer review</cite>
              </blockquote>
            </div>
            <div className="hb-sig-list">
              <p className="hb-kicker">Pies people come back for</p>
              <ul>
                {FEATURED.filter((n) => n !== "Pickled!").map((n) => {
                  const it = findItem(n);
                  return (
                    <li key={n}>
                      <div className="hb-dots">
                        <strong>{it.name}</strong>
                        <span aria-hidden="true" />
                        <b>${it.price}</b>
                      </div>
                      <p>{it.desc}</p>
                    </li>
                  );
                })}
              </ul>
              <Link href={`${BASE}/menu`} className="hb-link">All 13 pizzas, grinders and starters →</Link>
            </div>
          </div>
        </section>

        {/* Real photo band */}
        <section className="hb-photo-band">
          <img src={`${ASSET}/pizza-and-grinders.webp`} alt="A sourdough pizza and an Italian grinder on the table at Honey Bee" width={1200} height={513} loading="lazy" />
          <div className="hb-photo-band-copy">
            <p>Pizza, a grinder and a window seat.</p>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="hb-section hb-reviews">
          <div className="hb-wrap">
            <div className="hb-reviews-head">
              <div>
                <p className="hb-kicker">What people say</p>
                <h2 className="hb-h2">&ldquo;Do not drive by.&rdquo;</h2>
              </div>
              <div className="hb-score">
                <p className="hb-score-big">{RATING.stars}</p>
                <p><span className="hb-stars" aria-hidden="true">★★★★★</span><br />{RATING.count} Google reviews · {RATING.fiveStar} of them five stars</p>
              </div>
            </div>
            <div className="hb-review-grid">
              {REVIEWS.map((r) => (
                <figure key={r.name} className="hb-review">
                  <span className="hb-stars" aria-label="5 stars">★★★★★</span>
                  <blockquote>{r.text}</blockquote>
                  <figcaption><strong>{r.name}</strong> · {r.when}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="hb-gallery" aria-label="Photos from customers">
          {GALLERY.map((g) => (
            <img key={g.src} src={`${ASSET}/${g.src}-800.webp`} alt={g.alt} width={800} height={800} loading="lazy" />
          ))}
        </section>

        {/* Grinders */}
        <section className="hb-section hb-grinders">
          <Comb className="hb-comb-soft" />
          <div className="hb-wrap">
            <p className="hb-kicker">Grinders · chips included</p>
            <h2 className="hb-h2">Smoked here. Sliced thin. Stacked on sourdough.</h2>
            <p className="hb-section-lede">{grinders.note}</p>
            <div className="hb-grinder-grid">
              {grinders.items.map((g) => (
                <article key={g.name} className="hb-grinder">
                  <div className="hb-dots">
                    <strong>{g.name}</strong>
                    <span aria-hidden="true" />
                    <b>${g.price}</b>
                  </div>
                  {g.tag && <p className="hb-tag">{g.tag}</p>}
                  <p>{g.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Sunday Bunday */}
        <section id="sunday" className="hb-section hb-sunday">
          <div className="hb-wrap hb-sunday-grid">
            <div>
              <p className="hb-kicker hb-kicker-light">Sundays from 9 AM, until they&rsquo;re gone</p>
              <h2 className="hb-h2 hb-h2-light">Sunday Bunday</h2>
              <p className="hb-sunday-lede">
                Cinnamon rolls with cream cheese frosting, plus sweet and savory rolls, out of the oven Sunday morning.
                They sell out, so reserve yours by 6 PM Saturday.
              </p>
              <div className="hb-sunday-prices">
                <p><strong>$5</strong> Original cinnamon roll</p>
                <p><strong>$6</strong> Sweet &amp; savory rolls</p>
              </div>
              <RollsListForm />
            </div>
            <div className="hb-sunday-form">
              <p className="hb-form-title">Reserve Sunday rolls</p>
              <PreorderForm />
            </div>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="hb-section hb-visit">
          <div className="hb-wrap hb-visit-grid">
            <div>
              <p className="hb-kicker">Find us</p>
              <h2 className="hb-h2">On 101, right on Hood Canal.</h2>
              <p className="hb-section-lede">
                In Hoodsport, on the way to Lake Cushman and the Staircase side of Olympic National Park. Grab a pie for the
                campsite or sit down and stay a while. Locally owned by Laura and Jim.
              </p>
              <address className="hb-address">
                {BUSINESS.street}<br />{BUSINESS.city}, {BUSINESS.region} {BUSINESS.zip}
              </address>
              <div className="hb-cta-row">
                <a href={BUSINESS.mapsHref} className="hb-btn" target="_blank" rel="noopener noreferrer">Get directions</a>
                <a href={BUSINESS.tel} className="hb-btn hb-btn-ghost">{BUSINESS.phone}</a>
              </div>
            </div>
            <div className="hb-visit-side">
            <img className="hb-storefront" src={`${ASSET}/storefront-fall-700.webp`} srcSet={`${ASSET}/storefront-fall-700.webp 700w, ${ASSET}/storefront-fall-1400.webp 1400w`} sizes="(max-width: 900px) 100vw, 40vw" alt="The Honey Bee building on Highway 101 in the fall, Hood Canal behind it" width={700} height={875} loading="lazy" />
            <div className="hb-hours-card">
              <p className="hb-kicker">Hours</p>
              <dl>
                {HOURS.map((h) => (
                  <div key={h.day} className={h.time === "Closed" ? "is-closed" : ""}>
                    <dt>{h.day}</dt>
                    <dd>{h.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="hb-fine">There is always a rotating pizza special, something seasonal and unexpected. Ask when you call.</p>
            </div>
            </div>
          </div>
          <div className="hb-wrap">
            <iframe className="hb-map" title="Map to Honey Bee Pizzeria" src={BUSINESS.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </section>
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
