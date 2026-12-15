import type { Metadata } from "next";

// Dalton's private job board. Never indexed; gated by the board key.
export const metadata: Metadata = {
  title: "Job Board | GHN Repair",
  // The address carries the board key, so never pass it along to other sites.
  referrer: "no-referrer",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function JobsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
