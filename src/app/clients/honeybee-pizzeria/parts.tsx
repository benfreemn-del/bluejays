import Link from "next/link";
import { BUSINESS } from "./data";

const BASE = "/clients/honeybee-pizzeria";

/** Hex-cell bee mark, drawn by hand so it stays crisp at any size. */
export function BeeMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 2 43 13v22L24 46 5 35V13z" fill="#f2b632" />
      <path d="M24 2 43 13v22L24 46 5 35V13z" fill="none" stroke="#1f3a2c" strokeWidth="2.5" />
      <ellipse cx="17.5" cy="19" rx="6" ry="4.2" fill="#fffaf0" stroke="#1f3a2c" strokeWidth="1.8" transform="rotate(-24 17.5 19)" />
      <ellipse cx="30.5" cy="19" rx="6" ry="4.2" fill="#fffaf0" stroke="#1f3a2c" strokeWidth="1.8" transform="rotate(24 30.5 19)" />
      <ellipse cx="24" cy="29" rx="7.5" ry="9" fill="#f2b632" stroke="#1f3a2c" strokeWidth="2" />
      <path d="M17.2 26h13.6M16.8 30.5h14.4M18.4 35h11.2" stroke="#1f3a2c" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** Faint honeycomb texture used behind sections. */
export function Comb({ className = "" }: { className?: string }) {
  return (
    <svg className={`hb-comb ${className}`} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id="hb-comb" width="56" height="97" patternUnits="userSpaceOnUse" patternTransform="scale(.8)">
          <path d="M28 0 56 16v32L28 64 0 48V16zM28 64v33M0 48 0 97M56 48v49" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hb-comb)" />
    </svg>
  );
}

export function Header({ onMenuPage = false }: { onMenuPage?: boolean }) {
  return (
    <header className="hb-header">
      <div className="hb-wrap hb-header-row">
        <Link href={BASE} className="hb-logo" aria-label="Honey Bee Pizzeria home">
          <BeeMark size={38} />
          <span>
            <strong>Honey Bee</strong>
            <em>Pizzeria &amp; Grinders</em>
          </span>
        </Link>
        <nav className="hb-nav" aria-label="Main">
          <Link href={`${BASE}/menu`} aria-current={onMenuPage ? "page" : undefined}>Menu</Link>
          <Link href={`${BASE}#sunday`}>Sunday Bunday</Link>
          <Link href={`${BASE}#visit`}>Hours &amp; directions</Link>
        </nav>
        <a href={BUSINESS.tel} className="hb-btn hb-btn-sm">Call to order</a>
      </div>
    </header>
  );
}

export function MobileBar() {
  return (
    <div className="hb-mobile-bar" aria-label="Quick actions">
      <a href={BUSINESS.tel} className="hb-btn">Call to order</a>
      <Link href={`${BASE}/menu`} className="hb-btn hb-btn-ghost">Menu</Link>
      <a href={BUSINESS.mapsHref} className="hb-btn hb-btn-ghost" target="_blank" rel="noopener noreferrer">Directions</a>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="hb-footer">
      <div className="hb-wrap hb-footer-grid">
        <div>
          <div className="hb-logo hb-logo-light">
            <BeeMark size={34} />
            <span>
              <strong>Honey Bee</strong>
              <em>Pizzeria &amp; Grinders</em>
            </span>
          </div>
          <p className="hb-footer-tag">{BUSINESS.tagline}</p>
        </div>
        <div>
          <p className="hb-footer-k">Visit</p>
          <p>{BUSINESS.street}<br />{BUSINESS.city}, {BUSINESS.region} {BUSINESS.zip}</p>
        </div>
        <div>
          <p className="hb-footer-k">Order</p>
          <p><a href={BUSINESS.tel}>{BUSINESS.phone}</a><br /><a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></p>
        </div>
      </div>
      <div className="hb-wrap hb-footer-small">
        <span>© {new Date().getFullYear()} {BUSINESS.name}</span>
        <a href="https://bluejayportfolio.com" target="_blank" rel="noopener">Website by BlueJays</a>
      </div>
    </footer>
  );
}
