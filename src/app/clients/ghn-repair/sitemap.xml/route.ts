/**
 * GHN Repair sitemap, served at https://ghnrepair.com/sitemap.xml. Lists only
 * Dalton's page on his own domain (the canonical in layout.tsx). Single-page
 * site; in-page anchors are not separate URLs to Google.
 */

export const dynamic = "force-static";
export const revalidate = 3600;

const HOST = "https://ghnrepair.com";
const IMG = `${HOST}/clients/ghn-repair`;

export function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${HOST}/</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.00</priority>
    <image:image><image:loc>${IMG}/photos/field-combines.jpg</image:loc></image:image>
    <image:image><image:loc>${IMG}/photos/shop-8530.jpg</image:loc></image:image>
    <image:image><image:loc>${IMG}/photos/sprayer-cab.jpg</image:loc></image:image>
    <image:image><image:loc>${IMG}/photos/engine-bay.jpg</image:loc></image:image>
  </url>
</urlset>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}
