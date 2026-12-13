"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Sends one page view per page to /api/clients/<slug>/track. Feeds the
 * quarterly site reports. Rendered by <ClientTrackingScripts />.
 */
export function ClientPageBeacon({ slug }: { slug: string }) {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const host = window.location.hostname;
      if (host === "localhost" || host === "127.0.0.1") return;
      const body = JSON.stringify({
        path: window.location.pathname,
        referrer: document.referrer || "",
      });
      const url = `/api/clients/${slug}/track`;
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }));
      } else {
        void fetch(url, { method: "POST", body, keepalive: true });
      }
    } catch {
      /* never break the page over analytics */
    }
  }, [slug, pathname]);
  return null;
}
