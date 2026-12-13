import type { Metadata } from "next";
import { BUSINESS, MENU } from "../data";
import { Footer, Header, MobileBar } from "../parts";

export const metadata: Metadata = {
  title: { absolute: "Menu | Honey Bee Pizzeria & Grinders, Hoodsport WA" },
  description:
    "Full menu with prices: 12 inch sourdough pizzas, grinders on house-smoked meats, starters, salads and Sunday cinnamon rolls. Call to order (360) 932-2969.",
  robots: { index: false, follow: false },
};

/**
 * The shareable menu link (Laura asked for a better one). Text, not a PDF,
 * so it reads on any phone and Google can index it once it goes live.
 * Section tabs are plain anchors: no client JS.
 */
export default function MenuPage() {
  return (
    <>
      <Header onMenuPage />
      <main className="hb-menu-page">
        <section className="hb-menu-hero">
          <div className="hb-wrap">
            <p className="hb-kicker">Honey Bee Pizzeria &amp; Grinders · Hoodsport</p>
            <h1 className="hb-display hb-menu-title">The Menu</h1>
            <p className="hb-lede">Call ahead and it&rsquo;s ready when you pull in: <a href={BUSINESS.tel}>{BUSINESS.phone}</a></p>
          </div>
        </section>

        <nav className="hb-menu-tabs" aria-label="Menu sections">
          <div className="hb-wrap">
            {MENU.map((s) => (
              <a key={s.id} href={`#${s.id}`}>{s.title}</a>
            ))}
          </div>
        </nav>

        <div className="hb-wrap hb-menu-body">
          {MENU.map((s) => (
            <section key={s.id} id={s.id} className="hb-menu-section">
              <h2 className="hb-h2">{s.title}</h2>
              {s.note && <p className="hb-menu-note">{s.note}</p>}
              <ul className="hb-menu-list">
                {s.items.map((i) => (
                  <li key={i.name}>
                    <div className="hb-dots">
                      <strong>{i.name}</strong>
                      <span aria-hidden="true" />
                      <b>${i.price}</b>
                    </div>
                    {i.tag && <p className="hb-tag">{i.tag}</p>}
                    {i.desc && <p className="hb-menu-desc">{i.desc}</p>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="hb-fine hb-menu-fine">Prices and specials can change. Call {BUSINESS.phone} with any questions about ingredients or allergies.</p>
        </div>
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
