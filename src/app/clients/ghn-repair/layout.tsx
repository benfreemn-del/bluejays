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
 * (the diagnostic-display feel). Preview rules: noindex until he says go;
 * the service request posts to /api/clients/ghn-repair/request, which
 * routes to BlueJays (not Dalton) while it is still a preview.
 */

const displayFont = Big_Shoulders({ subsets: ["latin"], weight: ["700", "800", "900"], display: "swap", variable: "--font-ghn-display" });
const bodyFont = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-ghn-body" });
const monoFont = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500", "700"], display: "swap", variable: "--font-ghn-mono" });

const SITE_URL = "https://bluejayportfolio.com/clients/ghn-repair";
const ASSET_BASE = "/clients/ghn-repair";
const TITLE = "GHN Repair LLC | Mobile Ag & Diesel Repair | Sharon Springs, KS";
const DESCRIPTION =
  "Mobile farm equipment and diesel repair from Sharon Springs, Kansas. 13 years as a John Deere technician. Combines, tractors, sprayers, drills and trucks, fixed where they sit. Request service online or call (620) 282-9726.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  robots: { index: false, follow: false },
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
    images: [{ url: `${ASSET_BASE}/og-image.jpg`, width: 1200, height: 630, alt: "GHN Repair service truck between two combines" }],
  },
};

export const viewport: Viewport = { themeColor: "#0b0d0a" };

export default function GhnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`ghn-root ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}>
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
