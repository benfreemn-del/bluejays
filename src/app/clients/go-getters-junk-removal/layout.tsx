import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter, Permanent_Marker } from "next/font/google";
import { ClientTrackingScripts } from "@/components/client-tracking-scripts";
import BackToTopButton from "@/components/BackToTopButton";
import "./gg.css";

/**
 * /clients/go-getters-junk-removal — Go Getter's Junk Removal LLC,
 * Missoula, Montana.
 *
 * FREE PREVIEW built 2026-12-11 for David Overbaugh's first BlueJays
 * lead (he got their business card in Missoula; they have no website).
 * Everything on the page comes from the card (services, phone, email,
 * clownfish mark, blue + orange + cream palette) and their public Google
 * Business Profile (5.0 stars, 69 reviews, open 8 AM to 7 PM daily,
 * family-owned per reviewers). Montana SOS: LLC filed Feb 9, 2026,
 * Missoula 59808.
 *
 * Fonts via next/font/google (Next 16 strips raw fonts.googleapis
 * links). Barlow Condensed = headline, Inter = body, Permanent Marker =
 * the hand-lettered wordmark feel from the card.
 *
 * Preview rules: noindex until they sign; the job form posts photos +
 * details to /api/clients/go-getters-junk-removal/job, which routes to
 * BlueJays (not the client) while it is still a preview.
 */

const displayFont = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-gg-display",
});
const bodyFont = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-gg-body",
});
const markerFont = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-gg-marker",
});

const SITE_URL = "https://bluejayportfolio.com/clients/go-getters-junk-removal";
const ASSET_BASE = "/clients/go-getters-junk-removal";

const TITLE = "Go Getter's Junk Removal | Missoula, MT";
const DESCRIPTION =
  "Family-owned junk removal in Missoula, Montana. Garage, estate and hoarder cleanouts, yard and construction debris, appliances, scrap metal and junk cars. 5.0 stars on Google. Call or text (406) 381-0017.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: SITE_URL },
  // Sales preview: keep it out of search until Go Getter's signs and the
  // site moves to their own domain.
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
    siteName: "Go Getter's Junk Removal",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: `${ASSET_BASE}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Go Getter's Junk Removal, Missoula, Montana",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#1e6fd9",
};

export default function GoGettersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`gg-root ${displayFont.variable} ${bodyFont.variable} ${markerFont.variable}`}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            html { scrollbar-color: #1e6fd9 #f7f1e3; scrollbar-width: thin; scroll-behavior: smooth; }
            ::-webkit-scrollbar { width: 12px; height: 12px; }
            ::-webkit-scrollbar-track { background: #f7f1e3; }
            ::-webkit-scrollbar-thumb { background: #1e6fd9; border-radius: 6px; border: 2px solid #f7f1e3; }
            ::-webkit-scrollbar-thumb:hover { background: #f05a28; }
          `,
        }}
      />
      <ClientTrackingScripts slug="go-getters-junk-removal" />
      {children}
      <div className="hidden md:block">
        <BackToTopButton bg="#f05a28" fg="#ffffff" />
      </div>
    </div>
  );
}
