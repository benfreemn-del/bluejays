/* ============================================================
   OIT: Add-On & Specialty Testing pages (2026-11-29).

   Luke's brief ("Website update", 2026-11-29): add radon, VOC/IAQ,
   MVOC (hidden mold), formaldehyde, allergen, dust/particulate ID,
   meth residue screening, and a Healthy Home Package. Rules:
     - Mold stays the flagship. These are secondary add-ons.
     - NO prices on any of these. Cards end "Request a quote."
     - Accredited lab, but never name the lab.
     - NO asbestos or lead (no WA certification yet).

   Builds 8 service pages + 1 "Indoor Air Quality Testing" hub,
   then updates sitemap.xml + llms.txt. index.html is edited by hand.

   Service area: Luke's brief names the Olympic Peninsula towns only
   (Sequim storefront; Port Angeles, Port Townsend, Forks, Hadlock,
   Chimacum, Quilcene in body + FAQs). The Toledo and Longview
   offices stay mold-only, same rule as the 2026-09-30 build, until
   Luke confirms the add-ons run out of those offices.

   Service card copy is Luke's, verbatim. Keep the rest lean: Luke
   rejected an "IAQ 101" explainer as AI slop (cfa19642).

   Run from repo root:
     node scripts/oit-addon-testing-pages.mjs

   REMEMBER: new slugs must ALSO be added to the rewrite alternation
   in next.config.ts (both host blocks) or they 404 on the domain.
   ============================================================ */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'public/sites/olympic-inspections';
const BASE = 'https://www.olympicinspect.com';
const HERO_IMG = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=900&q=80&auto=format&fit=crop';
const SEQUIM = { lat: 48.0794, lng: -123.1006 };
const TOWNS = 'Sequim, Port Angeles, Port Townsend, Forks, Port Hadlock, Chimacum, and Quilcene';
const HUB = 'indoor-air-quality-testing';

const quoteHref = (name) => `mailto:info@olympicinspect.com?subject=${encodeURIComponent(`Quote request: ${name}`)}`;

/* line icons (24x24, stroke) */
const ICON = {
  radon: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.4"/><path d="M4 20h16"/>',
  voc: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
  mvoc: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5l-4.9-4.9"/><path d="M8.5 11.5c1-.2 1.6-.9 1.8-1.9"/>',
  formaldehyde: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
  allergen: '<path d="M12 21c0-6 2.2-10 8-12-1 7-4 11-8 12z"/><path d="M12 21c0-5-2.2-8.2-7-9.2 1 5 3 8.2 7 9.2z"/>',
  dust: '<circle cx="6" cy="7" r="1.6"/><circle cx="13" cy="5" r="1.1"/><circle cx="18" cy="9" r="1.8"/><circle cx="9" cy="13" r="1.2"/><circle cx="15" cy="15" r="1.5"/><circle cx="6" cy="18" r="1.3"/><circle cx="19" cy="19" r="1"/>',
  meth: '<rect x="5.5" y="4" width="13" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 13.5l2 2 4-4.5"/>',
  package: '<path d="M3 7.5l9-4.5 9 4.5-9 4.5-9-4.5z"/><path d="M3 7.5v9l9 4.5 9-4.5v-9"/><path d="M12 12v9"/>',
};
const svg = (k, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- the 8 services. `copy` is Luke's card text, verbatim. ---------- */

export const SERVICES = [
  {
    key: 'radon', slug: 'radon-testing', name: 'Radon Testing', short: 'radon',
    title: 'Radon Testing Sequim &amp; Port Angeles, WA | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Radon Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'radon testing Sequim, radon test Port Angeles, Olympic Peninsula radon, real-estate radon test WA',
    desc: 'Radon testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Lab-grade monitor, accredited-lab results, real-estate-ready chain-of-custody. Request a quote.',
    copy: 'Radon is a naturally occurring, odorless gas that can collect indoors. The EPA recommends testing every home, and it&rsquo;s a routine request during real-estate transactions. We place a lab-grade monitor for 48&ndash;96 hours, then send it to an accredited lab for clear, plain-English results. For homes on a private well, we also offer radon-in-water testing. Real-estate-ready chain-of-custody.',
    when: [
      ['Buying or selling a home', 'A routine request during real-estate transactions, with chain-of-custody paperwork your agent can use.'],
      ['You have never tested', 'The EPA recommends testing every home. Radon has no smell and no color, so a test is the only way to know.'],
      ['You are on a private well', 'Radon can also come in through well water. We offer radon-in-water testing for well homes.'],
    ],
    extraFaq: ['How long does a radon test take?', 'We place a lab-grade monitor in the home for 48 to 96 hours, then pick it up and send it to an accredited lab. You get plain-English results.'],
    pairs: ['mvoc', 'voc', 'package'],
  },
  {
    key: 'voc', slug: 'voc-air-quality-testing', name: 'VOC &amp; Indoor Air Quality Testing', badge: 'VOC &amp; Air Quality', short: 'VOC and indoor air quality',
    title: 'VOC &amp; Indoor Air Quality Testing Sequim, WA | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">VOC &amp; Air Quality Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'VOC testing Sequim, indoor air quality testing Port Angeles, air quality test Olympic Peninsula WA',
    desc: 'VOC and indoor air quality testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Air sample, accredited-lab analysis, plain-English results. Request a quote.',
    copy: 'Volatile Organic Compounds (VOCs) are chemicals that off-gas from materials like paint, flooring, adhesives, cleaning products, and stored fuels &mdash; a common source of indoor-air complaints. We collect an air sample and an accredited lab identifies what&rsquo;s present, so you have facts rather than guesses. Plain-English results.',
    when: [
      ['A chemical or &ldquo;new&rdquo; smell', 'Fresh paint, new flooring, adhesives, or stored fuels in an attached garage or shop.'],
      ['Air complaints with no clear cause', 'Headaches or irritation indoors and nobody can say why.'],
      ['After a project', 'Check the air after painting, refinishing, or a remodel before you settle back in.'],
    ],
    extraFaq: ['What is the difference between VOC and MVOC testing?', 'VOC testing looks for chemicals that off-gas from materials like paint, flooring, adhesives, and fuels. MVOC testing looks for the gases mold gives off as it grows. If the smell is musty, start with MVOC. If it smells chemical, start with VOC. Not sure? Call and we will help you pick.'],
    pairs: ['mvoc', 'formaldehyde', 'package'],
  },
  {
    key: 'mvoc', slug: 'mvoc-hidden-mold-testing', name: 'MVOC (Hidden-Mold) Testing', badge: 'Hidden-Mold Testing', short: 'MVOC (hidden-mold)',
    title: 'Hidden Mold Testing (MVOC) Sequim, WA | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Hidden-Mold (MVOC) Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'hidden mold testing Sequim, MVOC test Olympic Peninsula, musty odor air test WA',
    desc: 'Hidden mold (MVOC) air testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Find a hidden mold source behind a musty smell. Request a quote.',
    copy: 'Microbial VOCs are the gases mold produces as it grows &mdash; often detectable before mold is visible, such as behind walls or beneath flooring. An MVOC air test helps determine whether a hidden mold source is contributing to a musty odor, and pairs naturally with our mold inspections. Accredited-lab analysis, plain-English results.',
    when: [
      ['A musty smell you cannot find', 'The smell is there but there is nothing to see.'],
      ['Suspected mold behind walls or floors', 'MVOCs can show up before mold is visible.'],
      ['Alongside a mold inspection', 'Pairs naturally with a <a href="/#services" style="color: var(--forest); font-weight: 600;">Complete Mold Inspection</a>.'],
    ],
    extraFaq: ['Can I add an MVOC test to a mold inspection?', 'Yes. MVOC testing pairs naturally with our mold inspections. The inspection finds moisture and visible problems; the MVOC air test helps show whether a hidden mold source is behind a musty odor.'],
    pairs: ['voc', 'allergen', 'package'],
  },
  {
    key: 'formaldehyde', slug: 'formaldehyde-testing', name: 'Formaldehyde Testing', short: 'formaldehyde',
    title: 'Formaldehyde Testing Sequim &amp; Port Angeles, WA | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Formaldehyde Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'formaldehyde testing Sequim, new home air quality WA, off-gassing test Port Angeles',
    desc: 'Formaldehyde and off-gassing testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. For new, remodeled, or newly furnished homes. Request a quote.',
    copy: 'Formaldehyde off-gasses from materials common in new and remodeled homes &mdash; cabinetry, laminate and LVP flooring, pressed-wood furniture, and some insulation. If your home is newly built, recently renovated, or newly furnished, a formaldehyde air test shows where levels stand. Accredited-lab analysis, plain-English results.',
    when: [
      ['Newly built home', 'New cabinetry, flooring, and insulation all off-gas.'],
      ['Recent remodel', 'Laminate or LVP flooring, new cabinets, or pressed-wood built-ins.'],
      ['New furniture', 'Pressed-wood furniture brought into a closed-up home.'],
    ],
    extraFaq: ['Is a formaldehyde test worth it in an older home?', 'It is most useful in homes that are newly built, recently renovated, or newly furnished, because that is when materials off-gas the most. If none of those apply, tell us what is going on and we will tell you honestly whether it makes sense.'],
    pairs: ['voc', 'mvoc', 'package'],
  },
  {
    key: 'allergen', slug: 'allergen-testing', name: 'Allergen Testing', short: 'allergen',
    title: 'Allergen Testing Sequim, WA &middot; Dust Mite &amp; Pet Dander | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Allergen Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'allergen testing Sequim, dust mite test WA, pet dander home test Olympic Peninsula',
    desc: 'Home allergen testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Dust mite, pet dander, cockroach &amp; rodent allergens from one dust sample. Request a quote.',
    copy: 'Dust-mite, pet dander, cockroach, and rodent allergens are common triggers for year-round congestion, sneezing, and asthma. From a single dust sample, an accredited lab measures the specific allergens present in the home &mdash; useful for allergy-sensitive households and for pre-purchase peace of mind.',
    when: [
      ['Year-round symptoms', 'Congestion, sneezing, or asthma that does not let up with the seasons.'],
      ['Allergy-sensitive households', 'Know which specific allergens are in the home.'],
      ['Before you buy', 'Pre-purchase peace of mind, especially if the previous owners had pets.'],
    ],
    extraFaq: ['What does the allergen test measure?', 'From a single dust sample, an accredited lab measures dust-mite, pet dander, cockroach, and rodent allergens present in the home.'],
    pairs: ['dust', 'mvoc', 'package'],
  },
  {
    key: 'dust', slug: 'dust-particulate-testing', name: 'Dust &amp; Particulate Identification', badge: 'Dust &amp; Particulate ID', short: 'dust and particulate',
    title: 'Dust &amp; Soot Testing Sequim, WA &middot; Particulate ID | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Dust &amp; Particulate Testing</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'dust testing Sequim, soot testing WA, particulate identification Port Angeles',
    desc: 'Dust, soot, and particulate identification in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Find out what is actually settling in your home. Request a quote.',
    copy: 'Not every irritant is mold. Fiberglass, soot and char, skin cells, pollen, and construction dust can all look alike. This test identifies what&rsquo;s actually settling in the home, so the right issue gets addressed. Accredited-lab analysis, plain-English results.',
    when: [
      ['Dark residue you cannot identify', 'Soot, char, or something that looks like mold but might not be.'],
      ['After a fire nearby or a wood stove problem', 'Find out if soot is what is settling on your surfaces.'],
      ['After construction work', 'Fiberglass and construction dust can linger long after the crew leaves.'],
    ],
    extraFaq: ['Is this a mold test?', 'No. Not every irritant is mold. This test identifies what is actually settling in the home, like fiberglass, soot, skin cells, pollen, or construction dust. If mold is the concern, start with a <a href="/#services">mold inspection</a> or an <a href="/mvoc-hidden-mold-testing">MVOC test</a>.'],
    pairs: ['allergen', 'mvoc', 'package'],
  },
  {
    key: 'meth', slug: 'meth-residue-testing', name: 'Meth &amp; Drug-Residue Screening', badge: 'Residue Screening', short: 'meth and drug-residue',
    title: 'Meth Residue Testing Sequim, WA &middot; Rental Screening | Olympic Inspections &amp; Testing',
    h1: '<span class="accent">Meth Residue Screening</span> in Sequim &amp; the Olympic Peninsula.',
    keywords: 'meth residue testing Sequim, drug residue screening WA, rental property testing Olympic Peninsula',
    desc: 'Meth and drug-residue screening in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula. Lab-analyzed surface wipes for buyers, landlords &amp; property managers. Request a quote.',
    copy: 'Surface methamphetamine residue isn&rsquo;t visible and can remain long after use. Our lab-analyzed surface wipe gives buyers, landlords, and property managers a clear result. Note: this is a screening test, not a state cleanup clearance.',
    when: [
      ['Buying a home', 'Residue is not visible, and it can remain long after use.'],
      ['Between tenants', 'A clear result for landlords and property managers at turnover.'],
      ['Suspected past use', 'Get a lab answer instead of guessing.'],
    ],
    extraFaq: ['Is this a state cleanup clearance?', 'No. This is a screening test, not a state cleanup clearance. It gives buyers, landlords, and property managers a clear lab result on whether surface residue is present.'],
    pairs: ['dust', 'allergen', 'package'],
  },
  {
    key: 'package', slug: 'healthy-home-package', name: 'Healthy Home Package', short: 'Healthy Home Package',
    title: 'Healthy Home Air Quality Testing Sequim, WA | Olympic Inspections &amp; Testing',
    h1: 'The <span class="accent">Healthy Home Package</span> &middot; Sequim &amp; the Olympic Peninsula.',
    keywords: 'home air quality testing Sequim, healthy home testing Olympic Peninsula WA',
    desc: 'Healthy Home Package in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula: radon, VOC/MVOC air quality, and an allergen panel in a single visit. Request a quote.',
    copy: 'A single-visit bundle of our most-requested tests &mdash; radon, VOC/MVOC air quality, and an allergen panel &mdash; for an overall picture of your home&rsquo;s air.',
    when: [
      ['<a href="/radon-testing" style="color: inherit;">Radon</a>', 'A lab-grade monitor placed for 48 to 96 hours.'],
      ['<a href="/voc-air-quality-testing" style="color: inherit;">VOC</a> / <a href="/mvoc-hidden-mold-testing" style="color: inherit;">MVOC</a> air quality', 'Chemical off-gassing and the gases mold gives off as it grows.'],
      ['<a href="/allergen-testing" style="color: inherit;">Allergen panel</a>', 'Dust-mite, pet dander, cockroach, and rodent allergens from one dust sample.'],
    ],
    whenTitle: 'What&rsquo;s in the Package',
    extraFaq: ['What is included in the Healthy Home Package?', 'Radon, VOC/MVOC air quality, and an allergen panel, all in a single visit, for an overall picture of your home&rsquo;s air. Every test is analyzed by an accredited lab.'],
    pairs: ['radon', 'voc', 'allergen'],
  },
];
const BY_KEY = Object.fromEntries(SERVICES.map((s) => [s.key, s]));

/* ---------- shared pieces ---------- */

const plain = (s) => s
  .replace(/&amp;/g, '&').replace(/&rsquo;/g, '’').replace(/&middot;/g, '·')
  .replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&ldquo;|&rdquo;/g, '"')
  .replace(/<[^>]+>/g, '');
const ld = (o) => `    <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n    </script>`;

function head({ title, desc, keywords, slug, ldObjs }) {
  const url = `${BASE}/${slug}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${desc}">
    <meta name="keywords" content="${keywords}">

    <link rel="canonical" href="${url}">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    <meta name="geo.region" content="US-WA">
    <meta name="geo.placename" content="Sequim">
    <meta name="geo.position" content="${SEQUIM.lat};${SEQUIM.lng}">
    <meta name="ICBM" content="${SEQUIM.lat}, ${SEQUIM.lng}">

    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${desc}">
    <meta property="og:image" content="${BASE}/sites/olympic-inspections/logo.png">
    <meta property="og:site_name" content="Olympic Inspections &amp; Testing">
    <meta property="og:locale" content="en_US">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${desc}">
    <meta name="twitter:image" content="${BASE}/sites/olympic-inspections/logo.png">

    <meta name="theme-color" content="#1f4d2c">

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700;900&family=Inter:wght@400;500;600;700&family=Bebas+Neue&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/sites/olympic-inspections/css/styles.css">
    <link rel="icon" type="image/png" href="/sites/olympic-inspections/logo.png?v=2">
    <link rel="apple-touch-icon" href="/sites/olympic-inspections/logo.png?v=2">
${ldObjs.map(ld).join('\n')}
</head>
<body>
`;
}

const NAV = `
    <nav id="navbar">
        <div class="container nav-inner">
            <a href="/" class="nav-logo" aria-label="Olympic Inspections & Testing home">
                <img src="/sites/olympic-inspections/logo.png" alt="Olympic Inspections &amp; Testing" class="nav-brand-img" width="240" height="240" />
            </a>
            <div class="nav-links">
                <a href="/#services">Services</a>
                <a href="/${HUB}">Air Quality</a>
                <a href="/#locations">Locations</a>
                <a href="/#about">About</a>
                <a href="/#faq">FAQ</a>
                <a href="/#book" class="nav-cta">Book Inspection</a>
            </div>
            <button class="hamburger" aria-label="Open menu" id="hamburgerBtn"><span></span><span></span><span></span></button>
        </div>
    </nav>

    <div class="mobile-drawer" id="mobileDrawer">
        <button class="mobile-close" id="mobileClose" aria-label="Close menu">&times;</button>
        <a href="/#services">Mold Services</a>
        <a href="/${HUB}">Air Quality Testing</a>
        <a href="/#locations">Locations</a>
        <a href="/#about">About</a>
        <a href="/#faq">FAQ</a>
        <a href="/#book">Book Inspection</a>
    </div>
`;

const TRUST_BAR = `
    <section class="trust-bar" aria-label="Why customers trust us">
        <div class="container">
            <div class="trust-bar-inner">
                <div class="trust-bar-item"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/><polyline points="9 12 11 14 15 10"/></svg><span>Family-owned</span></div>
                <div class="trust-bar-item"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4"/><path d="M21 12c0 5-4 9-9 9s-9-4-9-9 4-9 9-9c2 0 4 .5 6 2"/></svg><span>Accredited lab</span></div>
                <div class="trust-bar-item"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span>Plain-English results</span></div>
                <div class="trust-bar-item"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-9 4 18 3-9h4"/></svg><span>No remediation upsell</span></div>
            </div>
        </div>
    </section>
`;

function hero({ eyebrow, h1, lead, quoteName, badgeIcon }) {
  return `
    <section id="home" class="hero">
        <div class="container">
            <div class="hero-grid">
                <div class="hero-content reveal">
                    <span class="hero-eyebrow hero-eyebrow--glow">${eyebrow}</span>
                    <h1>${h1}</h1>
                    <p class="lead">${lead}</p>
                    <div class="hero-ctas">
                        <a href="${quoteHref(plain(quoteName))}" class="btn-primary">Request a Quote</a>
                        <a href="tel:3606703367" class="btn-outline">Call (360) 670-3367</a>
                    </div>
                    <div class="hero-trust">
                        <span class="hero-trust-item check"><span class="hero-trust-emoji" aria-hidden="true">✅</span>Accredited lab</span>
                        <span class="hero-trust-item check"><span class="hero-trust-emoji" aria-hidden="true">✅</span>Plain-English results</span>
                        <span class="hero-trust-item insured"><span class="hero-trust-shield" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/></svg></span>No remediation upsell</span>
                    </div>
                </div>
                <div class="hero-card reveal">
                    <div class="hero-image">
                        <img src="${HERO_IMG}" alt="Pacific Northwest home on the Olympic Peninsula" loading="eager" />
                        <div class="hero-image-overlay"></div>
                        <div class="hero-image-badge"><span class="num">${badgeIcon}</span><span class="label">Add-on or stand-alone</span></div>
                    </div>
                    <div class="hero-card-stats">
                        <div class="hero-card-stat"><span class="num">Lab</span><span class="label">Accredited analysis</span></div>
                        <div class="hero-card-stat"><span class="num">Sequim</span><span class="label">Peninsula HQ</span></div>
                        <div class="hero-card-stat"><span class="num">Family</span><span class="label">Owned &amp; operated</span></div>
                    </div>
                </div>
            </div>
        </div>
    </section>
`;
}

function quoteCta(name, where = 'Sequim &amp; the Olympic Peninsula') {
  return `
    <section id="cta" class="pricing-pitch">
        <div class="container">
            <div class="pricing-pitch-card reveal">
                <h2>Request a ${name} quote in ${where}.</h2>
                <p>Contact us for pricing. Same-day reply, and the quote is in writing before we book.</p>
                <div class="pricing-pitch-ctas">
                    <a href="${quoteHref(plain(name))}" class="btn-primary">Request a Quote &rarr;</a>
                    <a href="tel:3606703367" class="btn-outline">Or call (360) 670-3367</a>
                </div>
            </div>
        </div>
    </section>
`;
}

const FOOTER = `
    <footer class="footer">
        <div class="container">
            <div class="footer-grid">
                <div>
                    <div class="footer-mark">
                        <div class="footer-brand-coin"><img src="/sites/olympic-inspections/logo.png" alt="Olympic Inspections &amp; Testing" class="footer-brand-img" width="240" height="240" /></div>
                        <div><strong>Olympic Inspections &amp; Testing</strong><small>Mold &middot; Air &middot; Water</small></div>
                    </div>
                    <p style="font-size: 0.9rem; color: rgba(250,246,238,0.65); line-height: 1.6; max-width: 320px;">Independent mold inspection and indoor air quality testing on the Olympic Peninsula. Accredited-lab analysis, plain-English results.</p>
                </div>
                <div>
                    <h4>Get in touch</h4>
                    <ul>
                        <li><a href="tel:3606703367">(360) 670-3367</a></li>
                        <li><a href="mailto:info@olympicinspect.com">info@olympicinspect.com</a></li>
                        <li>336 Dungeness Meadows, Sequim, WA 98382</li>
                    </ul>
                </div>
                <div>
                    <h4>Air quality testing</h4>
                    <ul>
${SERVICES.map((s) => `                        <li><a href="/${s.slug}">${s.name}</a></li>`).join('\n')}
                    </ul>
                </div>
            </div>
            <p class="footer-coverage">Serving Sequim, Port Angeles, Port Townsend, and the Olympic Peninsula.</p>
            <div class="footer-bottom">
                <span>&copy; <span id="year">2026</span> Olympic Inspections &amp; Testing. All rights reserved.</span>
                <span class="footer-legal"><a href="/privacy">Privacy Policy</a> &middot; <a href="/terms">Terms of Service</a></span>
                <span class="footer-credit">
                    <a href="/clients/olympic-inspections/portal" class="oit-owner-key" aria-label="Owner sign-in" title="Owner sign-in"><svg width="14" height="14" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M26 6C22 4 17 5 14 8L8 14C6 16 6 19 8 21L10 23C8 25 6 27 4 28C7 28 10 27 12 25L14 27C16 29 19 29 21 27L27 21C30 18 31 13 29 9L26 6Z" fill="currentColor" opacity="0.85"/></svg></a>
                    Built by <a href="https://bluejayportfolio.com" target="_blank" rel="noopener">BlueJays</a> &mdash; get your free site audit
                </span>
            </div>
        </div>
    </footer>

    <button id="back-to-top" type="button" aria-label="Back to top" title="Back to top">
      <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>
    </button>

    <script src="/sites/olympic-inspections/js/main.js"></script>
</body>
</html>
`;

function faqSection(title, sub, faqs) {
  const items = faqs.map(([q, a]) => `                <div class="faq-item">
                    <button class="faq-question"><span>${q}</span><span class="faq-arrow">&#9660;</span></button>
                    <div class="faq-answer"><p>${a}</p></div>
                </div>`).join('\n');
  return `
    <section id="faq" class="faq-section">
        <div class="container">
            <div class="section-titlewrap"><h2 class="section-title reveal">${title}</h2></div>
            <p class="section-sub reveal">${sub}</p>
            <div class="faq-list reveal">
${items}
            </div>
        </div>
    </section>
`;
}

const faqLd = (faqs) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
});
const crumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', slug: '' }, ...items].map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${BASE}/${it.slug}` })),
});
const PROVIDER = { '@type': 'LocalBusiness', name: 'Olympic Inspections & Testing', '@id': `${BASE}/#business`, telephone: '+1-360-670-3367', url: `${BASE}/` };
const AREA = ['Sequim', 'Port Angeles', 'Port Townsend', 'Forks', 'Port Hadlock', 'Chimacum', 'Quilcene']
  .map((n) => ({ '@type': 'City', name: `${n}, WA` }))
  .concat([{ '@type': 'AdministrativeArea', name: 'Clallam County, WA' }, { '@type': 'AdministrativeArea', name: 'Jefferson County, WA' }]);

/* add-on card, used on the hub (and mirrored by hand in index.html) */
const addonCard = (s) => `                <a href="/${s.slug}" class="addon-card reveal">
                    <span class="addon-icon">${svg(s.key)}</span>
                    <h3>${s.name}</h3>
                    <p>${s.copy}</p>
                    <span class="addon-cta">Learn more &rarr;</span>
                </a>`;

/* ---------- service pages ---------- */

function buildService(s) {
  const faqs = [
    [`Do you offer ${s.short} testing in Port Angeles and Port Townsend?`, `Yes. We are based in Sequim and offer ${s.short} testing across the Olympic Peninsula, including Port Angeles, Port Townsend, Forks, Port Hadlock, Chimacum, and Quilcene. Very rural properties may include a small travel fee, always quoted in writing before booking.`],
    [`How much does ${s.short} testing cost?`, 'Contact us for pricing. Tell us about the property and what is going on, and we will send a written quote before we book. No surprise fees.'],
    s.extraFaq,
    ['Can I add this to a mold inspection?', 'Yes. Add it to your inspection or book it on its own. Adding it to a mold inspection means one visit instead of two.'],
    ['Who analyzes the samples?', 'An accredited laboratory. You get the results explained in plain English, not just a lab printout.'],
  ];
  if (s.key === 'package') faqs[0][0] = 'Do you offer the Healthy Home Package in Port Angeles and Port Townsend?';
  if (s.key === 'package') faqs[1][0] = 'How much does the Healthy Home Package cost?';
  if (s.key === 'package') faqs.splice(3, 1, ['Can I add it to a mold inspection?', 'Yes. Many households pair the Healthy Home Package with a mold inspection so everything happens in one visit.']);

  const service = {
    '@context': 'https://schema.org', '@type': 'Service', '@id': `${BASE}/${s.slug}#service`,
    serviceType: plain(s.name), name: `${plain(s.name)} — Sequim & the Olympic Peninsula, WA`,
    provider: PROVIDER, areaServed: AREA,
    description: plain(s.copy),
    category: 'Indoor Environmental Testing',
    offers: { '@type': 'Offer', availability: 'https://schema.org/InStock', url: `${BASE}/${s.slug}` },
  };

  const whenCards = s.when.map(([h, p]) => `                <div class="service-card reveal"><h3>${h}</h3><p>${p}</p></div>`).join('\n');
  const pairs = s.pairs.map((k) => addonCard(BY_KEY[k])).join('\n');

  const html = head({
    title: s.title, desc: s.desc, keywords: s.keywords, slug: s.slug,
    ldObjs: [service, crumbLd([{ name: 'Indoor Air Quality Testing', slug: HUB }, { name: plain(s.name), slug: s.slug }]), faqLd(faqs)],
  })
    + NAV
    + hero({
      eyebrow: `${s.name} &middot; Sequim, Port Angeles &amp; Port Townsend`,
      h1: s.h1, lead: s.copy, quoteName: s.name, badgeIcon: s.badge || s.name,
    })
    + TRUST_BAR
    + `
    <section id="when" class="services">
        <div class="container">
            <div class="section-titlewrap"><h2 class="section-title reveal">${s.whenTitle || `When to Book ${s.name}`}</h2></div>
            <p class="section-sub reveal">Serving ${TOWNS}. Add it to your inspection or book it on its own.</p>
            <div class="services-grid services-grid--center">
${whenCards}
            </div>
        </div>
    </section>
`
    + quoteCta(s.name)
    + faqSection(`${s.name} FAQ`, `Common questions from homeowners, buyers, and landlords in Sequim, Port Angeles, and Port Townsend.`, faqs)
    + `
    <section id="pairs" class="addons">
        <div class="container">
            <div class="section-titlewrap"><h2 class="section-title reveal">Pairs Well With</h2></div>
            <p class="section-sub reveal">Mold inspection is still our main service. <a href="/#services" style="color: var(--forest); font-weight: 600;">See mold inspections</a> or browse <a href="/${HUB}" style="color: var(--forest); font-weight: 600;">all air quality tests &rarr;</a></p>
            <div class="addons-grid">
${pairs}
            </div>
        </div>
    </section>
`
    + FOOTER;
  return [s.slug, html];
}

/* ---------- hub ---------- */

function buildHub() {
  const faqs = [
    ['What indoor air quality tests do you offer?', 'Radon, VOC and indoor air quality, MVOC (hidden mold), formaldehyde, allergen, dust and particulate identification, and meth and drug-residue screening, plus the Healthy Home Package that bundles radon, VOC/MVOC, and an allergen panel. All analyzed by an accredited lab.'],
    ['Do you test in Port Angeles? Port Townsend? Forks?', `Yes. We are based in Sequim and test across the Olympic Peninsula, including ${TOWNS}. Very rural properties may include a small travel fee, always quoted in writing before booking.`],
    ['How much does air quality testing cost?', 'Contact us for pricing. Tell us what is going on and we will send a written quote before we book.'],
    ['Do you do remediation?', 'No. We are independent and family-owned. We don&rsquo;t offer remediation, so our only job is to give you honest results.'],
  ];
  const title = 'Indoor Air Quality Testing Sequim &amp; Port Angeles, WA | Olympic Inspections &amp; Testing';
  const desc = 'Indoor air quality testing in Sequim, Port Angeles, Port Townsend &amp; the Olympic Peninsula: radon, VOC, hidden mold (MVOC), formaldehyde, allergens, dust &amp; meth residue. Request a quote.';
  const keywords = 'indoor air quality testing Sequim, air quality test Port Angeles, home air testing Olympic Peninsula WA, radon VOC allergen testing WA';
  const service = {
    '@context': 'https://schema.org', '@type': 'Service', '@id': `${BASE}/${HUB}#service`,
    serviceType: 'Indoor Air Quality Testing', name: 'Indoor Air Quality Testing — Sequim & the Olympic Peninsula, WA',
    provider: PROVIDER, areaServed: AREA,
    description: 'Radon, VOC, MVOC (hidden mold), formaldehyde, allergen, dust and particulate identification, and meth residue screening. All analyzed by an accredited lab, with plain-English results.',
    category: 'Indoor Environmental Testing',
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Add-On & Specialty Testing',
      itemListElement: SERVICES.map((s) => ({ '@type': 'Offer', url: `${BASE}/${s.slug}`, itemOffered: { '@type': 'Service', name: plain(s.name) } })),
    },
  };

  const html = head({ title, desc, keywords, slug: HUB, ldObjs: [service, crumbLd([{ name: 'Indoor Air Quality Testing', slug: HUB }]), faqLd(faqs)] })
    + NAV
    + hero({
      eyebrow: 'Indoor Air Quality &middot; Sequim, Port Angeles &amp; Port Townsend',
      h1: '<span class="accent">Indoor Air Quality Testing</span> on the Olympic Peninsula.',
      lead: 'Mold, radon, air quality, and water testing &mdash; a clear picture of what you&rsquo;re breathing, in plain English. Independent and family-owned. We don&rsquo;t offer remediation, so our only job is to give you honest results.',
      quoteName: 'Indoor Air Quality Testing', badgeIcon: 'Air Quality',
    })
    + TRUST_BAR
    + `
    <section id="tests" class="addons">
        <div class="container">
            <div class="section-titlewrap"><h2 class="section-title reveal">Add-On &amp; Specialty Testing</h2></div>
            <p class="section-sub reveal">Beyond mold: we now offer radon, VOC air-quality, hidden-mold (MVOC), formaldehyde, and allergen testing &mdash; all through an accredited lab.</p>
            <p class="addons-note reveal"><em>Add any of these to your inspection &mdash; or book them on their own. All analyzed by an accredited lab.</em></p>
            <div class="addons-grid">
${SERVICES.map(addonCard).join('\n')}
            </div>
            <p class="addons-note reveal">Looking for mold? Mold inspection is our main service. <a href="/#services" style="color: var(--forest); font-weight: 600;">See mold inspections &rarr;</a></p>
        </div>
    </section>

    <section id="area" class="markets">
        <div class="container">
            <div class="section-titlewrap"><h2 class="section-title reveal">Serving Sequim &amp; the Olympic Peninsula</h2></div>
            <p class="section-sub reveal">Based in Sequim, testing across ${TOWNS}. Very rural properties may include a small travel fee, always quoted in writing before we book.</p>
        </div>
    </section>
`
    + quoteCta('Air Quality Testing')
    + faqSection('Indoor Air Quality Testing FAQ', 'The questions we hear most from Peninsula homeowners, buyers, and landlords.', faqs)
    + FOOTER;
  return [HUB, html];
}

/* ---------- write + verify ---------- */

const pages = [...SERVICES.map(buildService), buildHub()];
for (const [slug, html] of pages) {
  writeFileSync(join(DIR, `${slug}.html`), html);
  let bad = 0;
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { bad++; }
  }
  const prices = (html.match(/\$\d/g) || []).length;
  const banned = (html.match(/asbestos testing|lead testing|EMSL|Pace Analytical|SGS|Eurofins/gi) || []).length;
  console.log(`${slug}.html`.padEnd(36) + `invalid-JSONLD:${bad} prices:${prices} banned:${banned}`);
}

/* ---- sitemap ---- */
let sm = readFileSync(join(DIR, 'sitemap.xml'), 'utf8');
if (!sm.includes(HUB)) {
  const urls = [HUB, ...SERVICES.map((s) => s.slug)]
    .map((slug) => `  <url><loc>${BASE}/${slug}</loc><changefreq>monthly</changefreq><priority>${slug === HUB ? '0.9' : '0.8'}</priority></url>`).join('\n');
  sm = sm.replace('</urlset>', `\n  <!-- Add-on & specialty testing, Olympic Peninsula (added 2026-11-29) -->\n${urls}\n\n</urlset>`);
  writeFileSync(join(DIR, 'sitemap.xml'), sm);
  console.log('sitemap: 9 URLs added, total ' + (sm.match(/<loc>/g) || []).length);
}

/* ---- llms.txt ---- */
let l = readFileSync(join(DIR, 'llms.txt'), 'utf8');
if (!l.includes(HUB)) {
  const swap = (from, to) => {
    if (!l.includes(from)) throw new Error(`llms.txt anchor missing: ${from.slice(0, 60)}`);
    l = l.replace(from, to);
  };
  swap('- **Written Lab Reports**',
    `- **Add-On & Specialty Testing** (Olympic Peninsula; secondary to mold; contact for pricing; accredited-lab analysis): Radon (incl. radon-in-water for wells), VOC & Indoor Air Quality, MVOC (Hidden-Mold), Formaldehyde, Allergen, Dust & Particulate Identification, Meth & Drug-Residue Screening (screening, not a state cleanup clearance), and the Healthy Home Package (radon + VOC/MVOC + allergen panel in one visit). Hub: ${BASE}/${HUB}
- **Written Lab Reports**`);
  swap('### By county',
    `### Indoor air quality testing (Olympic Peninsula)
- Hub: ${BASE}/${HUB}
${SERVICES.map((s) => `- ${plain(s.name)}: ${BASE}/${s.slug}`).join('\n')}

### By county`);
  writeFileSync(join(DIR, 'llms.txt'), l);
  console.log('llms.txt: add-on services + 9 pages listed');
}

console.log(`\nDONE. Register these slugs in next.config.ts (both host blocks):\n${[HUB, ...SERVICES.map((s) => s.slug)].join('|')}`);
