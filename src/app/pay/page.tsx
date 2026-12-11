import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import "@/components/home/home.css";
import { BluejayLogoCircle } from "@/components/BluejayLogo";
import { PAY_LINKS } from "@/lib/pay-links";
import { REP, smsHref, telHref } from "@/components/home/offer";

/* /pay (2026-12-10): the page David sends a client to when the work is
   approved. One Stripe Payment Link per thing we sell, same prices as the
   homepage. Server-rendered, styled by home.css under .bj-home. */

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  title: "Pay BlueJays",
  description: "Pay for your BlueJays website, logo, business licensing or care plan. Secure checkout by Stripe.",
  robots: { index: false, follow: false },
};

export default function PayPage() {
  return (
    <div className={display.variable}>
      <div className="bj-home">
        <header className="bj-nav">
          <div className="bj-wrap bj-nav-inner">
            <Link href="/" className="bj-brand" aria-label="BlueJays home">
              <BluejayLogoCircle size={34} />
              <span>BlueJays</span>
            </Link>
            {REP.phone && <a href={smsHref(REP.phone)} className="bj-btn bj-btn-sm">Text {REP.name}</a>}
          </div>
        </header>

        <main>
          <section className="bj-section bj-pay">
            <div className="bj-wrap bj-pay-wrap">
              <div className="bj-head">
                <p className="bj-kicker">Pay BlueJays</p>
                <h1 className="bj-h2">Same prices as the homepage. Pay when you have seen the work.</h1>
                <p className="bj-sub">
                  Pick what {REP.name} set up with you. Checkout is handled by Stripe and takes a card, Apple Pay or Google Pay.
                  Your receipt comes from BlueJay Business Solutions LLC.
                </p>
              </div>

              <ul className="bj-pay-list">
                {PAY_LINKS.map((p) => (
                  <li key={p.key} className="bj-pay-row">
                    <div className="bj-pay-text">
                      <h2>{p.name}</h2>
                      <p><strong>{p.price}</strong> {p.note}</p>
                    </div>
                    <a href={p.url} className="bj-btn" rel="noopener">Pay {p.price.replace("/month", " a month")}</a>
                  </li>
                ))}
              </ul>

              <p className="bj-pay-fine">
                Prices are before sales tax. If sales tax applies where you are, {REP.name} tells you the total before you pay.
                Not sure which one? Text {REP.name} first
                {REP.phone ? <>: <a href={telHref(REP.phone)}>{REP.phone}</a></> : null}. Nothing is charged until you check out.
              </p>
            </div>
          </section>
        </main>

        <footer className="bj-foot">
          <div className="bj-wrap bj-foot-inner">
            <Link href="/" className="bj-brand">
              <BluejayLogoCircle size={28} />
              <span>BlueJays</span>
            </Link>
            <p>Websites, logos and business licensing. Talk to {REP.name}. Any state.</p>
            <small>© {new Date().getFullYear()} BlueJay Business Solutions LLC</small>
          </div>
        </footer>
      </div>
    </div>
  );
}
