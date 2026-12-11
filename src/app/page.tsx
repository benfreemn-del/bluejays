import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import HomePage from "@/components/home/HomePage";
import "@/components/home/home.css";
import { jsonLdString, organizationLd } from "@/lib/json-ld";

const BASE_URL = "https://bluejayportfolio.com";
const OG_IMAGE = `${BASE_URL}/og-image.png`;

// Homepage repositioned 2026-12-06 (Ben): business licensing + logo + website for
// local small businesses, Ben in Quilcene, trades welcome. Replaces the 2026-05-14
// "AI Marketing Systems for Product Makers + Indie Authors" homepage. The AI system
// offer still lives at /agency and is linked from the footer.
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap", axes: ["opsz"] });

const TITLE = "BlueJays | Websites, Logos + Business Licensing | Any State";
const DESCRIPTION =
  "Does your business stand out online? BlueJays builds your website, designs your logo and files your business license in any state. Talk to David. $997 websites include domain registration and hosting setup. Free review. Trades welcome.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: BASE_URL },
  openGraph: {
    type: "website",
    siteName: "BlueJays",
    title: "Licensed, branded and online. Without the runaround.",
    description: DESCRIPTION,
    url: BASE_URL,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "BlueJays: business licensing, logos and websites" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BlueJays | Business licensing, logos + websites",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

const servicesLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "BlueJays",
  url: BASE_URL,
  contactPoint: { "@type": "ContactPoint", contactType: "sales", name: "David Overbaugh", telephone: "+1-406-203-6414", email: "david@bluejayportfolio.com" },
  address: { "@type": "PostalAddress", addressRegion: "WA", addressCountry: "US" },
  areaServed: ["Washington", "United States"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Business setup services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Washington business licensing and LLC setup" }, price: "197", priceCurrency: "USD" },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Logo and brand kit" }, price: "297", priceCurrency: "USD" },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Custom website, includes domain registration and hosting setup" }, price: "997", priceCurrency: "USD" },
    ],
  },
};

export default function Home() {
  return (
    <div className={display.variable}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesLd) }} />
      <HomePage />
    </div>
  );
}
