/**
 * GHN Repair robots.txt, served at https://ghnrepair.com/robots.txt via the
 * ghnrepair.com entry in CLIENT_DOMAIN_MAP (src/middleware.ts). The
 * /scorecard page is a BlueJays sales piece and stays out of the index.
 */

export const dynamic = "force-static";
export const revalidate = 86400;

const HOST = "https://ghnrepair.com";

const body = `User-agent: *
Allow: /
Allow: /llms.txt
Disallow: /clients/ghn-repair/scorecard
Disallow: /jobs
Disallow: /clients/ghn-repair/jobs

Sitemap: ${HOST}/sitemap.xml
`;

export function GET() {
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400, s-maxage=86400" },
  });
}
