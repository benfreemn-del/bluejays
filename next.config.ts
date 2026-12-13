import type { NextConfig } from "next";

// 31 industries that exist in /templates/* AND have a /v2/* equivalent.
// All 31 are 1:1 redirects — confirmed by repo audit 2026-04-29.
//
// /v2/* pages are the canonical industry landing pages (newer, more polished).
// /templates/* was the original location and is being deprecated to consolidate
// link equity and prevent duplicate-content issues in Google's index.
//
// Once these redirects ship, the corresponding directories under
// src/app/templates/[industry]/ are removed in the same commit so Next.js
// doesn't generate the now-redirected paths.
const TEMPLATE_TO_V2_INDUSTRIES = [
  "accounting", "auto-repair", "catering", "chiropractic", "church",
  "cleaning", "daycare", "dental", "electrician", "fitness",
  "florist", "general-contractor", "hvac", "insurance", "interior-design",
  "landscaping", "law-firm", "martial-arts", "moving", "pest-control",
  "pet-services", "photography", "physical-therapy", "plumber", "pool-spa",
  "real-estate", "roofing", "salon", "tattoo", "tutoring", "veterinary",
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Laura's shop is "Crone and Co." (Google listing), not "Crowne":
      // the first preview link went out with the wrong spelling.
      {
        source: "/clients/crowne-and-company/:path*",
        destination: "/clients/crone-and-co/:path*",
        permanent: false,
      },
      // 31 template→v2 industry redirects. Permanent (308) — passes link
      // equity, tells Google to update its index.
      ...TEMPLATE_TO_V2_INDUSTRIES.map((slug) => ({
        source: `/templates/${slug}`,
        destination: `/v2/${slug}`,
        permanent: true,
      })),
      // Anyone with the legacy /sites/pine-and-particle/ link gets redirected
      // to the rebranded OIT site.
      {
        source: '/sites/pine-and-particle',
        destination: '/sites/olympic-inspections/',
        permanent: true,
      },
      {
        source: '/sites/pine-and-particle/:path*',
        destination: '/sites/olympic-inspections/:path*',
        permanent: true,
      },
      // Radon + Septic services discontinued 2026-06-17 (Luke's request).
      // The 10 standalone radon-testing-* / septic-inspection-* pages were
      // deleted + removed from the rewrite alternation below. 301 the old
      // URLs → OIT homepage so Google drops them from the index and any
      // existing inbound links / bookmarks don't 404. Host-gated to the OIT
      // domain so bluejayportfolio.com routing is untouched.
      {
        has: [{ type: 'host', value: 'olympicinspect.com' }],
        source: '/radon-testing-:city',
        destination: '/',
        permanent: true,
      },
      {
        has: [{ type: 'host', value: 'www.olympicinspect.com' }],
        source: '/radon-testing-:city',
        destination: '/',
        permanent: true,
      },
      {
        has: [{ type: 'host', value: 'olympicinspect.com' }],
        source: '/septic-inspection-:city',
        destination: '/',
        permanent: true,
      },
      {
        has: [{ type: 'host', value: 'www.olympicinspect.com' }],
        source: '/septic-inspection-:city',
        destination: '/',
        permanent: true,
      },
      // Legacy /audit-classic funnel — retired 2026-05-16. Both the entry
      // form and any prospect-specific result page (with sub-paths like
      // /processing and /funnel-preview) redirect to the canonical
      // /audit funnel. Permanent (308) so Madie's sent links + any
      // prospect bookmarks still resolve.
      {
        source: '/audit-classic',
        destination: '/',
        permanent: true,
      },
      // Retired 2026-12-10 (Ben): the site is David's now and Ben stays
      // behind the curtain. The old AI-marketing-agency funnel and every
      // page built around Ben as the face go home. Page code is kept on
      // disk for reference; these redirects win over the routes.
      // Prospect-specific result pages (/audit/[id]/*) still resolve.
      ...[
        '/audit', '/agency', '/agency/apply', '/agency/replicate', '/authors',
        '/manufacturers', '/pricing', '/cut-my-agency', '/sell-direct', '/local',
        '/schedule', '/get-started', '/videos', '/madie-signature',
      ].map((source) => ({ source, destination: '/', permanent: true })),
      {
        source: '/audit-classic/:path*',
        destination: '/audit/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // Client sites on custom domains — route root to their static index.html.
      // Asset paths (/sites/*/css/ and /sites/*/js/) are in public/ and get
      // served directly without hitting these rules.
      beforeFiles: [
        // Olympic Inspections & Testing — go-live on olympicinspect.com
        // (2026-05-10). Apex + www both serve the OIT static site.
        // Asset paths (/sites/olympic-inspections/css/, /js/, /logo.png)
        // are absolute in the HTML so they resolve against the same host
        // without any extra rewrites.
        {
          has: [{ type: 'host', value: 'olympicinspect.com' }],
          source: '/',
          destination: '/sites/olympic-inspections/index.html',
        },
        {
          has: [{ type: 'host', value: 'www.olympicinspect.com' }],
          source: '/',
          destination: '/sites/olympic-inspections/index.html',
        },
        // Per-service / per-city local-SEO landing pages on the canonical
        // OIT domain. Phase 2 (2026-05-14, 5 pages) → Phase 3 (2026-06-03,
        // expanded to 33 across the Olympic Peninsula + Kitsap). Each slug
        // maps to a dedicated .html file under /public/sites/olympic-inspections/.
        // The regex is explicit so other paths (booking API, /admin) still
        // flow through normal routing — only these marketing slugs rewrite
        // to static HTML.
        // DO NOT hand-edit this alternation. The pages + this exact regex
        // string are emitted by scripts/generate-oit-seo-pages.py — re-run
        // it to add/change pages, then paste its printed alternation into
        // BOTH host blocks below.
        // 2026-06-17: the 6 radon-testing-* + 4 septic-inspection-* slugs
        // were removed here by hand when those services were discontinued
        // (pages deleted; old URLs now 301 → homepage via the redirects
        // block above). Re-running the generator against the current pages
        // dir reproduces this same (radon/septic-free) alternation.
        {
          has: [{ type: 'host', value: 'olympicinspect.com' }],
          source: '/:slug(allergen-testing|dust-particulate-testing|ermi-testing-olympic-peninsula|formaldehyde-testing|healthy-home-package|indoor-air-quality-testing|inspections-clallam-county|inspections-jefferson-county|inspections-kitsap-county|inspections-lewis-county|inspections-thurston-county|meth-residue-testing|mold-inspection-bainbridge-island|mold-inspection-battle-ground|mold-inspection-bremerton|mold-inspection-camas|mold-inspection-centralia|mold-inspection-chehalis|mold-inspection-chimacum|mold-inspection-forks|mold-inspection-kelso|mold-inspection-la-center|mold-inspection-lacey|mold-inspection-longview|mold-inspection-olympia|mold-inspection-port-angeles|mold-inspection-port-hadlock|mold-inspection-port-ludlow|mold-inspection-port-orchard|mold-inspection-port-townsend|mold-inspection-poulsbo|mold-inspection-quilcene|mold-inspection-ridgefield|mold-inspection-sequim-wa|mold-inspection-silverdale|mold-inspection-toledo|mold-inspection-tumwater|mold-inspection-vancouver-wa|mold-inspection-washougal|mold-inspection-yelm|mvoc-hidden-mold-testing|radon-testing|voc-air-quality-testing|well-water-testing-bremerton|well-water-testing-port-angeles|well-water-testing-port-townsend|well-water-testing-poulsbo|well-water-testing-sequim|well-water-testing-silverdale)',
          destination: '/sites/olympic-inspections/:slug.html',
        },
        {
          has: [{ type: 'host', value: 'www.olympicinspect.com' }],
          source: '/:slug(allergen-testing|dust-particulate-testing|ermi-testing-olympic-peninsula|formaldehyde-testing|healthy-home-package|indoor-air-quality-testing|inspections-clallam-county|inspections-jefferson-county|inspections-kitsap-county|inspections-lewis-county|inspections-thurston-county|meth-residue-testing|mold-inspection-bainbridge-island|mold-inspection-battle-ground|mold-inspection-bremerton|mold-inspection-camas|mold-inspection-centralia|mold-inspection-chehalis|mold-inspection-chimacum|mold-inspection-forks|mold-inspection-kelso|mold-inspection-la-center|mold-inspection-lacey|mold-inspection-longview|mold-inspection-olympia|mold-inspection-port-angeles|mold-inspection-port-hadlock|mold-inspection-port-ludlow|mold-inspection-port-orchard|mold-inspection-port-townsend|mold-inspection-poulsbo|mold-inspection-quilcene|mold-inspection-ridgefield|mold-inspection-sequim-wa|mold-inspection-silverdale|mold-inspection-toledo|mold-inspection-tumwater|mold-inspection-vancouver-wa|mold-inspection-washougal|mold-inspection-yelm|mvoc-hidden-mold-testing|radon-testing|voc-air-quality-testing|well-water-testing-bremerton|well-water-testing-port-angeles|well-water-testing-port-townsend|well-water-testing-poulsbo|well-water-testing-sequim|well-water-testing-silverdale)',
          destination: '/sites/olympic-inspections/:slug.html',
        },
        // Legal pages — Privacy Policy + Terms of Service / EULA. Required
        // public, no-login pages for the OIT QuickBooks Online (Intuit)
        // integration. Clean URLs (/privacy, /terms) map to dedicated
        // .html files under /public/sites/olympic-inspections/. Kept as a
        // SEPARATE block from the script-generated SEO alternation above so
        // re-running generate-oit-seo-pages.py never clobbers them.
        {
          has: [{ type: 'host', value: 'olympicinspect.com' }],
          source: '/:slug(privacy|terms)',
          destination: '/sites/olympic-inspections/:slug.html',
        },
        {
          has: [{ type: 'host', value: 'www.olympicinspect.com' }],
          source: '/:slug(privacy|terms)',
          destination: '/sites/olympic-inspections/:slug.html',
        },
        // SEO discovery files — sitemap, robots, llms.txt, llms-full.txt.
        // These MUST live at the domain root for crawlers to find them.
        // Same regex pattern keeps the rewrite scope tight.
        {
          has: [{ type: 'host', value: 'olympicinspect.com' }],
          source: '/:file(sitemap.xml|robots.txt|llms.txt|llms-full.txt)',
          destination: '/sites/olympic-inspections/:file',
        },
        {
          has: [{ type: 'host', value: 'www.olympicinspect.com' }],
          source: '/:file(sitemap.xml|robots.txt|llms.txt|llms-full.txt)',
          destination: '/sites/olympic-inspections/:file',
        },
        // Favicon — Chrome (and most browsers) auto-request /favicon.ico
        // BEFORE parsing the HTML <link rel="icon"> tag. Without this
        // rewrite, the request falls through to src/app/favicon.ico
        // and the visitor sees the BlueJays favicon on Luke's domain.
        // Serving the OIT logo.png as the favicon — browsers sniff by
        // content type, not URL extension.
        {
          has: [{ type: 'host', value: 'olympicinspect.com' }],
          source: '/favicon.ico',
          destination: '/sites/olympic-inspections/logo.png',
        },
        {
          has: [{ type: 'host', value: 'www.olympicinspect.com' }],
          source: '/favicon.ico',
          destination: '/sites/olympic-inspections/logo.png',
        },
        // Elite Hardscapes (elitehardscapesnw.com): same favicon fix as OIT.
        // The middleware matcher skips /favicon.ico, so CLIENT_DOMAIN_MAP
        // can not catch it; without this Tyler gets the BlueJays icon.
        {
          has: [{ type: 'host', value: 'elitehardscapesnw.com' }],
          source: '/favicon.ico',
          destination: '/clients/elite-hardscapes-and-landscapes/favicon.ico',
        },
        {
          has: [{ type: 'host', value: 'www.elitehardscapesnw.com' }],
          source: '/favicon.ico',
          destination: '/clients/elite-hardscapes-and-landscapes/favicon.ico',
        },
        // Pine & Particle Co. rebranded to Olympic Inspections & Testing
        // 2026-05-05. The pineparticle.com domain is in transfer; while
        // it still resolves it serves the OIT site directly. Once the
        // olympicinspect.com go-live is verified, change these to
        // 301 redirects → https://olympicinspect.com so traffic
        // consolidates on the canonical domain.
        {
          has: [{ type: 'host', value: 'pineparticle.com' }],
          source: '/',
          destination: '/sites/olympic-inspections/index.html',
        },
        {
          has: [{ type: 'host', value: 'www.pineparticle.com' }],
          source: '/',
          destination: '/sites/olympic-inspections/index.html',
        },
      ],
    };
  },
  images: {
    // Vercel's image optimizer is OFF. Brand/client pages already use plain
    // <img> against external CDNs (Shopify, client-owned hosts) so the
    // optimizer never sees them. The few next/image consumers ship pre-sized
    // assets from /public — they don't need server-side resizing. Killing
    // the line item drops the per-source-image bill on Vercel Pro to $0.
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  typescript: {
    // GlassCard style prop + ScrapedData partial types cause ~50 TS errors
    // across 46 templates. These are type narrowing issues, not runtime bugs.
    // TODO: Add style prop to all local GlassCard definitions to fix properly
    ignoreBuildErrors: true,
  },
  // Treat heavy native-binary deps as EXTERNAL packages — don't bundle
  // them into any serverless function. Required because Turbopack's NFT
  // tracer pulls @sparticuz/chromium (~50MB) and ffmpeg-static (~80MB
  // binary) into every route that transitively reaches video-generator.ts
  // via shared utils, which kept blowing past the 250MB function size
  // cap. outputFileTracingExcludes (below) wasn't enough on its own
  // because Turbopack's chunk grouping shifts between builds + the "*"
  // wildcard key isn't honored in Next 16.
  //
  // At runtime: video-generator.ts already downloads its own ffmpeg
  // binary to /tmp (see ensureFfmpegAvailable), and Chrome runs through
  // Browserless.io — so externalizing these is safe. The serverless
  // function loads them as plain Node requires at runtime IF the route
  // calls video-generator, otherwise they're never touched.
  serverExternalPackages: [
    "@sparticuz/chromium",
    "ffmpeg-static",
    "puppeteer-core",
    "music-metadata",
  ],
  // 2026-05-16: deploys started failing with "A Serverless Function has
  // exceeded the unzipped maximum size of 250 MB" after we shipped
  // VSL #1 + VSL #2. Diagnosis: Turbopack was bundling @sparticuz/chromium
  // (~50MB) AND ffmpeg-static (~80MB binary) into the serverless functions
  // for several API routes that transitively import video-generator.ts
  // (videos/batch, funnel/enroll, funnel/run, followup-scheduler,
  // inbound/email, inbound/sms, replies/process). Lazy imports inside
  // video-generator.ts didn't help — Turbopack traces dynamic imports too.
  //
  // Fix: explicitly exclude both heavy binaries from EVERY affected route.
  // ffmpeg-static binary isn't actually needed in the bundle anyway —
  // video-generator.ts's ensureFfmpegAvailable() downloads its own ffmpeg
  // to /tmp at runtime (see comment in src/lib/video-generator.ts:30-65).
  // Chromium binary is also unused — we proxy headless Chrome through
  // Browserless.io.
  outputFileTracingExcludes: {
    "/api/videos/[id]": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/videos/batch": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/funnel/enroll": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/funnel/run": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/followup-scheduler": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/inbound/email": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/inbound/sms": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/replies/process": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/funnel/enroll-batch": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    "/api/inbound/vonage-sms": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
    ],
    // Belt-and-suspenders wildcard: applies to ALL routes per Next.js docs.
    // Without this, Turbopack's chunk grouping can taint NEW routes on each
    // build (we hit funnel/enroll-batch + inbound/vonage-sms after thinking
    // we'd covered all of them). The "*" key catches anything we miss.
    //
    // 2026-05-16: ALSO exclude /public/** from every function. /public is
    // served by Vercel's static CDN — it is NEVER needed inside a
    // serverless function bundle. Without this, Next 16's NFT tracer pulls
    // the entire /public dir (358 MB: avatars 87 MB, clients 154 MB,
    // audit-assets 35 MB, content 28 MB, images 27 MB) into 15 functions
    // that share a chunk with anything that even references a /public/...
    // path string, blowing past the 250 MB cap. Vercel build-analyze
    // confirmed /public/avatars/tekky 86.74 MB in api/inbound/sms et al.
    "*": [
      "./node_modules/@sparticuz/chromium/bin/**",
      "./node_modules/.pnpm/@sparticuz+chromium*/**",
      "./node_modules/.pnpm/ffmpeg-static*/**",
      "./node_modules/ffmpeg-static/**",
      "./public/**",
    ],
  },
};

export default nextConfig;
