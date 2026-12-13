import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import "./cc.css";

/**
 * /clients/crowne-and-company: Crowne & Company, Laura's women's boutique
 * (vintage, boho, nature, "grandma" style). No website today, only
 * Instagram and Facebook.
 *
 * FREE PREVIEW built 2026-12-12 alongside Honey Bee Pizzeria. Ben's note:
 * "Crowne & company in good sport boutique". We read "good sport" as
 * Hoodsport (where Honey Bee is): CONFIRM the town, address, hours and the
 * Instagram/Facebook links with Laura, then fill in data.ts. No public
 * photos found, so the look is hand-drawn botanical SVG until she sends
 * shop photos.
 */

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], display: "swap", variable: "--font-cc-display" });
const body = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-cc-body" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-cc-script" });

const TITLE = "Crowne & Company | Vintage & Boho Boutique";
const DESCRIPTION =
  "A women's boutique full of one-of-a-kind vintage, boho clothing and accessories, nature-inspired finds and cozy grandma-chic treasures.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: "Crowne & Company", title: TITLE, description: DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#4f5d45" };

export default function CrowneLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`cc-root ${display.variable} ${body.variable} ${script.variable}`}>
      <ClientTrackingScripts slug="crowne-and-company" />
      {children}
    </div>
  );
}
