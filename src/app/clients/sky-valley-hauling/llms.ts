import { BUSINESS, FAQ, SERVICE_GROUPS, SITE_URL, TOWNS } from "./data";

/** llms.txt + llms-full.txt bodies, built from data.ts so they can't drift. */

const services = SERVICE_GROUPS.map((g) => `### ${g.title}\n\n${g.services.map((s) => `- **${s.title}**: ${s.line}`).join("\n")}`).join("\n\n");

export const LLMS = `# ${BUSINESS.fullName}: Junk Removal & Hauling · ${BUSINESS.city}

> Local, family-owned junk removal and hauling based in Monroe, Washington. Upfront pricing, a broom-swept guarantee and careful property protection. Text a few photos and your city for a quote.

## Services

${services}

## Pricing

Quoted per job, usually right from the customer's photos. The website has a calculator with sample ranges only. Those are not Sky Valley's confirmed prices.

## How it works

1. Text a few photos and your city to ${BUSINESS.phoneDisplay}.
2. Get a quote, usually right from the photos.
3. Sky Valley does the loading, hauling and disposal.
4. The spot is swept clean before they leave.

## Service area

Based in Monroe, WA, serving Monroe and surrounding communities along Highway 2: ${TOWNS.join(", ")}.

## Contact

- **Call or text:** ${BUSINESS.phoneDisplay}
- **Website:** ${SITE_URL}
- **Send photos online:** ${SITE_URL}#quote

Built by [BlueJays](https://bluejayportfolio.com)
`;

export const LLMS_FULL = LLMS.replace("\nBuilt by", `\n## Common questions\n\n${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}\n\nBuilt by`);

export const markdown = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" } });
