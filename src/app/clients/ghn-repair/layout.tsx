import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Inter, JetBrains_Mono } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import "./ghn.css";
import ScrollProgress from "./scroll-progress";

/**
 * /clients/ghn-repair: GHN Repair LLC, mobile ag + diesel repair,
 * Sharon Springs, Kansas. Owner Dalton Richards (Ben's family).
 *
 * FREE PREVIEW built 2026-12-12. Dalton told Ben on Messenger he wants a
 * site "I can make people go and put in a service request"; Ben offered
 * to build it for family at setup cost. Every fact comes from his public
 * Facebook page (bio, contact, credentials, inspections flyer, job posts).
 * He has no website and no Google Business Profile today.
 *
 * Fonts: Big Shoulders (industrial display), Inter (body), JetBrains Mono
 * (the diagnostic-display feel). LIVE on ghnrepair.com 2026-12-13 (Dalton
 * approved): indexable, canonical = the apex domain so his domain ranks, not
 * ours. The service request posts to /api/clients/ghn-repair/request, which
 * emails Dalton at ghnrepair@gmail.com.
 */

const displayFont = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800", "900"], display: "swap", variable: "--font-ghn-display" });
const bodyFont = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-ghn-body" });
const monoFont = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], display: "swap", variable: "--font-ghn-mono" });

const SITE_URL = "https://ghnrepair.com";
const ASSET_BASE = "/clients/ghn-repair";
const ABS_ASSET = `${SITE_URL}${ASSET_BASE}`;
const TITLE = "Mobile Farm Equipment & Diesel Repair | GHN Repair | Sharon Springs, KS";
const DESCRIPTION =
  "Mobile ag and diesel repair from Sharon Springs, Kansas. 13 years as a John Deere technician and Master Tech. Combines, tractors, sprayers, drills and semis fixed where they sit. Request service online or call (620) 282-9726.";

// Service area exactly as Dalton lists it on his Facebook page (2026-12-13).
const AREA_COUNTIES: [string, string][] = [
  ["Wallace County", "Kansas"], ["Logan County", "Kansas"], ["Sherman County", "Kansas"], ["Barton County", "Kansas"],
  ["Kit Carson County", "Colorado"], ["Lincoln County", "Colorado"], ["Yuma County", "Colorado"],
  ["Kiowa County", "Colorado"], ["Prowers County", "Colorado"],
];

const SERVICES = [
  "Combine repair", "Tractor repair", "Sprayer repair", "Planter and drill repair", "Diesel engine repair",
  "Semi truck repair", "Fault code diagnostics", "DEF and emissions system repair", "Hydraulic repair",
  "Electrical and controller repair", "AC and heat repair", "Display, GPS and calibration",
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "AutoRepair"],
      "@id": `${SITE_URL}/#business`,
      name: "GHN Repair LLC",
      alternateName: "GHN Repair",
      description: DESCRIPTION,
      url: SITE_URL,
      telephone: "+1-620-282-9726",
      email: "ghnrepair@gmail.com",
      image: [`${ABS_ASSET}/og-image.jpg`, `${ABS_ASSET}/photos/field-combines.jpg`, `${ABS_ASSET}/photos/shop-8530.jpg`],
      logo: `${ABS_ASSET}/logo.png`,
      priceRange: "$$",
      // Service-area business: town only, no street address published.
      address: { "@type": "PostalAddress", addressLocality: "Sharon Springs", addressRegion: "KS", postalCode: "67758", addressCountry: "US" },
      geo: { "@type": "GeoCoordinates", latitude: 38.8978, longitude: -101.7518 },
      areaServed: AREA_COUNTIES.map(([name, state]) => ({
        "@type": "AdministrativeArea",
        name: `${name}, ${state}`,
        containedInPlace: { "@type": "State", name: state },
      })),
      // Regular hours (Ben 2026-12-14): weekdays 7-6 Mountain (Sharon
      // Springs is on Mountain time). Weekend/after-hours = emergencies only.
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "07:00",
        closes: "18:00",
      },
      founder: { "@id": `${SITE_URL}/#dalton` },
      sameAs: ["https://www.facebook.com/profile.php?id=61590245090402"],
      knowsAbout: ["John Deere combines", "John Deere tractors", "Self-propelled sprayers", "See & Spray", "Diesel engines", "DEF and emissions systems", "Agricultural equipment diagnostics"],
      potentialAction: { "@type": "ReserveAction", name: "Request service", target: `${SITE_URL}/#request` },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Mobile ag and diesel repair",
        itemListElement: [
          ...[["Combine inspection", 500], ["Sprayer inspection", 450], ["Row crop tractor inspection", 350]].map(([name, price]) => ({
            "@type": "Offer",
            price,
            priceCurrency: "USD",
            description: "Full inspection, diagnostics and a check for wear and failures. Mileage extra.",
            itemOffered: { "@type": "Service", name },
          })),
          ...SERVICES.map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
        ],
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#dalton`,
      name: "Dalton Richards",
      jobTitle: "Owner and mobile technician",
      worksFor: { "@id": `${SITE_URL}/#business` },
      hasCredential: [
        "John Deere Master Tech", "Emissions Certified", "Spray Application Certified",
        "See & Spray Certified", "Rotary Machine Certified", "Mac AC Certified",
      ].map((name) => ({ "@type": "EducationalOccupationalCredential", name })),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "GHN Repair",
      publisher: { "@id": `${SITE_URL}/#business` },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  authors: [{ name: "Dalton Richards" }],
  category: "Farm equipment repair",
  icons: {
    icon: [
      { url: `${ASSET_BASE}/icon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${ASSET_BASE}/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: `${ASSET_BASE}/icon-192.png`,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "GHN Repair LLC",
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_US",
    images: [{ url: `${ABS_ASSET}/og-image.jpg`, width: 1200, height: 630, alt: "GHN Repair service truck between two combines" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${ABS_ASSET}/og-image.jpg`],
  },
  other: { "geo.region": "US-KS", "geo.placename": "Sharon Springs", "geo.position": "38.8978;-101.7518", ICBM: "38.8978, -101.7518" },
};

export const viewport: Viewport = { themeColor: "#0b0d0a" };

export default function GhnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ghn-root ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ScrollProgress />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            html { background: #0b0d0a; scroll-behavior: smooth; }
            /* Green fading to white. Chrome ignores ::-webkit-scrollbar when
               scrollbar-color is set, so that is Firefox-only (solid green). */
            @supports not selector(::-webkit-scrollbar) {
              html { scrollbar-color: #8fe04e #0b0d0a; scrollbar-width: thin; }
            }
            ::-webkit-scrollbar { width: 12px; height: 12px; }
            ::-webkit-scrollbar-track { background: #0b0d0a; }
            ::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #8fe04e 0%, #c9f0a6 55%, #ffffff 100%); border-radius: 999px; border: 3px solid #0b0d0a; }
            ::-webkit-scrollbar-thumb:hover { background: linear-gradient(180deg, #a6f064 0%, #dcf7c4 55%, #ffffff 100%); }
          `,
        }}
      />
      <ClientTrackingScripts slug="ghn-repair" />
      {children}
    </div>
  );
}
