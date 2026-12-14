import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lead Alerts by Text | BlueJays",
  description:
    "BlueJays clients can get a text when a customer sends a request through their website. Optional, free, and you can reply STOP any time.",
  alternates: { canonical: "https://bluejayportfolio.com/alerts" },
};

export default function AlertsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
