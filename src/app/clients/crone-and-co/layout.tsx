import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import "./cc.css";

/**
 * /clients/crone-and-co: Crone and Co., Laura's gift and vintage shop at
 * 24202 US-101, Hoodsport (Google: "Gift shop", 5.0 from 1 review, listing
 * UNCLAIMED with no phone, hours, website or photos as of 2026-12-12).
 * Laura's own words: vintage, "lady things", boho, nature, grandma.
 *
 * FREE PREVIEW built 2026-12-12 alongside Honey Bee Pizzeria. Still need
 * from Laura: hours, phone, Instagram/Facebook links, shop photos. No public
 * photos exist, so the look is hand-drawn botanical SVG until she sends some.
 * Old /clients/crone-and-co URLs redirect here (next.config.ts).
 */

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], display: "swap", variable: "--font-cc-display" });
const body = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-cc-body" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-cc-script" });

const TITLE = "Crone & Co. | Vintage, Gifts & Housewares in Hoodsport, WA";
const DESCRIPTION =
  "A little shop on Highway 101 in Hoodsport full of vintage finds, boho pieces, nature-inspired treasures, cute housewares and thoughtful gifts.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: "Crone & Co.", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#4f5d45" };

export default function CroneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`cc-root ${display.variable} ${body.variable} ${script.variable}`}>
      <ClientTrackingScripts slug="crone-and-co" />
      {children}
    </div>
  );
}
