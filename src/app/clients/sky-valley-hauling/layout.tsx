import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, National_Park } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import BackToTopButton from "@/components/BackToTopButton";
import { ASSET, BUSINESS, SITE_URL } from "./data";
import "./sv.css";

/**
 * /clients/sky-valley-hauling: Sky Valley Hauling & Transport, Monroe WA.
 *
 * FREE PREVIEW built 2026-12-26 from the owner's Facebook page. Navy +
 * gold + river teal come from their logo and cover image.
 *
 * National Park (the trail-sign typeface) = headlines, Hanken Grotesk =
 * body. Preview rules: noindex until they sign, and the quote form posts
 * to BlueJays, not the client (see the route in api/clients).
 */

const displayFont = National_Park({ subsets: ["latin"], weight: "variable", display: "swap", variable: "--font-sv-display" });
const bodyFont = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-sv-body" });

const TITLE = "Sky Valley Hauling & Transport | Junk Removal in Monroe, WA";
const DESCRIPTION = `Local, family-owned junk removal and hauling in Monroe, WA. Upfront pricing and a broom-swept guarantee. Text a few photos and your city to ${BUSINESS.phoneDisplay} for a quote.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  // Sales preview: out of search until they sign and it moves to their domain.
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: `${ASSET}/icon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${ASSET}/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: `${ASSET}/icon-192.png`,
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: BUSINESS.fullName,
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${ASSET}/og-image.jpg`, width: 1200, height: 630, alt: "Sky Valley's white pickup and loaded dump trailer below the Cascades at sunrise" }],
  },
};

export const viewport: Viewport = { themeColor: "#0d2240" };

export default function SkyValleyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`sv-root ${displayFont.variable} ${bodyFont.variable}`}>
      <style dangerouslySetInnerHTML={{ __html: `html { scroll-behavior: smooth; scrollbar-color: #e8a91f #0d2240; } @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }` }} />
      <ClientTrackingScripts slug="sky-valley-hauling" />
      {children}
      <div className="hidden md:block">
        <BackToTopButton bg="#e8a91f" fg="#0d2240" />
      </div>
    </div>
  );
}
