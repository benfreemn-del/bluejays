import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./lh.css";

/**
 * /clients/legacy-homes-adus: Legacy Homes & ADUs (Jack Helmkamp).
 *
 * PRIVATE DRAFT built 2026-12-16 for Jack to look at. Keep it noindex and
 * out of the sitemap, and keep the form unwired, until Ben says it can
 * launch. No phone number, no registration number, no claims about past
 * jobs: Jack hasn't supplied those yet. Photos are stock and labelled.
 */

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font-lh" });

const TITLE = "Legacy Homes & ADUs | Draft website";
const DESCRIPTION = "A private draft of the new Legacy Homes & ADUs website.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://bluejayportfolio.com/clients/legacy-homes-adus" },
  robots: { index: false, follow: false, nocache: true },
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/clients/legacy-homes-adus/og-image.jpg", width: 1200, height: 630, alt: "Drawing of a small backyard home among fir trees" }],
  },
};

export const viewport: Viewport = { themeColor: "#14211d" };

export default function LegacyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`lh-root ${archivo.variable}`}>
      <style dangerouslySetInnerHTML={{ __html: "html{background:#14211d;scroll-behavior:smooth;scrollbar-color:#f6c51b #14211d}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}" }} />
      {children}
    </div>
  );
}
