/**
 * GHN Repair llms.txt, served at https://ghnrepair.com/llms.txt so AI
 * assistants (ChatGPT, Perplexity, Google AI) have a clean, factual summary
 * to cite. Every fact matches data.ts (sourced from Dalton's Facebook page).
 */

export const dynamic = "force-static";
export const revalidate = 3600;

const body = `# GHN Repair LLC: Mobile Farm Equipment & Diesel Repair · Sharon Springs, Kansas

> Mobile ag and diesel repair based in Sharon Springs, Wallace County, Kansas. Owner and technician Dalton Richards has 13 years as a John Deere technician and is a John Deere Master Tech. He brings a service truck and diagnostics laptop to the machine: combines, tractors, sprayers, planters and drills, loaders and diesel trucks, fixed where they sit.

## Services

- **Combine repair**: S-series and STS. Feeder houses, reversers, sheaves, chains, leaks, electrical and controller faults.
- **Tractor repair**: row crop and 4WD. IVT and transmission faults, DEF and emissions systems, controllers and calibrations.
- **Sprayer and precision ag**: booms, nozzle bodies, Boomtrac, See & Spray, displays, GPS and calibration.
- **Diesel engines and trucks**: diagnostics and repair on semis, service trucks and farm diesel.
- **Inspections** (pre-season or pre-purchase, mileage extra): combine $500, sprayer $450, row crop tractor $350. Includes a full inspection, diagnostics and a check for wear and failures.

## Credentials

John Deere Master Tech · Emissions Certified · Spray Application Certified · See & Spray Certified · Rotary Machine Certified · Mac AC Certified

## Service area

Mobile, based in Sharon Springs, KS. Kansas: Wallace, Logan, Sherman and Barton counties. Colorado: Kit Carson, Lincoln, Yuma, Kiowa and Prowers counties. Mileage figured from Sharon Springs. Farm calls welcome.

## Hours

Monday to Friday, 7 AM to 6 PM Mountain time. Weekends and after hours for emergencies only (for example, equipment needed the same day to feed cattle).

## Contact

- **Owner:** Dalton Richards
- **Phone / Text:** (620) 282-9726
- **Email:** ghnrepair@gmail.com
- **Request service online (photos, fault codes, GPS pin):** https://ghnrepair.com/#request
- **Facebook:** https://www.facebook.com/profile.php?id=61590245090402
`;

export function GET() {
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}
