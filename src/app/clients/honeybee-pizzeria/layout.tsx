import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import { ASSET, BUSINESS, MENU, OPENING_HOURS } from "./data";
import "./hb.css";

/**
 * /clients/honeybee-pizzeria: Honey Bee Pizzeria & Grinders, Hoodsport WA.
 *
 * FREE PREVIEW built 2026-12-12 for Laura (owner, with Jim). She asked
 * Ben for a better website and menu link than her one-page Squarespace
 * (honeybee.pizza). Menu copied word for word from that site; hours from
 * their Google profile (matches MapQuest). Google: 4.8 stars, 170 reviews.
 * Photos: "pizza-and-grinders" is from their own site; the rest are from
 * their Google profile (Ben 2026-12-12: use the good review photos).
 * Swap in Laura's originals before launch.
 *
 * Preview rules: noindex until they sign; the Sunday pre-order form posts
 * to /api/clients/inquire, which routes to BlueJays while it's a preview.
 */

const display = Fraunces({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], display: "swap", variable: "--font-hb-display" });
const body = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-hb-body" });

const SITE_URL = "https://bluejayportfolio.com/clients/honeybee-pizzeria";
const TITLE = "Honey Bee Pizzeria & Grinders | Sourdough Pizza in Hoodsport, WA";
const DESCRIPTION =
  "12 inch sourdough pizza, grinders on house-smoked meats, and Sunday cinnamon rolls on Highway 101 in Hoodsport, on Hood Canal. Call to order (360) 932-2969.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: BUSINESS.name,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${ASSET}/og-image.jpg`, width: 1200, height: 630, alt: "The Pickled! sourdough pizza at Honey Bee, Hoodsport WA" }],
  },
};

export const viewport: Viewport = { themeColor: "#1f3a2c" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: BUSINESS.name,
  servesCuisine: ["Pizza", "Sandwiches"],
  telephone: "+1-360-932-2969",
  url: SITE_URL,
  menu: `${SITE_URL}/menu`,
  address: { "@type": "PostalAddress", streetAddress: BUSINESS.street, addressLocality: BUSINESS.city, addressRegion: BUSINESS.region, postalCode: BUSINESS.zip, addressCountry: "US" },
  openingHours: OPENING_HOURS,
  sameAs: [BUSINESS.facebook],
  hasMenu: {
    "@type": "Menu",
    hasMenuSection: MENU.map((s) => ({
      "@type": "MenuSection",
      name: s.title,
      hasMenuItem: s.items.map((i) => ({
        "@type": "MenuItem",
        name: i.name,
        ...(i.desc ? { description: i.desc } : {}),
        offers: { "@type": "Offer", price: i.price, priceCurrency: "USD" },
      })),
    })),
  },
};

export default function HoneybeeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hb-root ${display.variable} ${body.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ClientTrackingScripts slug="honeybee-pizzeria" />
      {children}
    </div>
  );
}
