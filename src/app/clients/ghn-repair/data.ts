/**
 * GHN Repair LLC: every fact on the site lives here, and every one is from
 * Dalton's public Facebook page (profile.php?id=61590245090402) as of
 * 2026-12-12: bio, contact info, credentials, the inspections flyer, his
 * one recommendation, and his own job posts (the field log). Nothing is
 * invented. The emissions-delete posts are deliberately left off.
 */

export const BUSINESS = {
  name: "GHN Repair LLC",
  owner: "Dalton Richards",
  town: "Sharon Springs, Kansas",
  phoneDisplay: "(620) 282-9726",
  phoneHref: "tel:+16202829726",
  smsHref: "sms:+16202829726",
  email: "ghnrepair@gmail.com",
  facebook: "https://www.facebook.com/profile.php?id=61590245090402",
  years: 13,
};

export const CREDENTIALS = [
  "John Deere Master Tech",
  "Emissions Certified",
  "Spray Application Certified",
  "See & Spray Certified",
  "Rotary Machine Certified",
  "Mac AC Certified",
];

/** From his "Inspections" flyer. Farm calls welcome; mileage is extra. */
export const INSPECTIONS = [
  { key: "combine", machine: "Combine", price: 500 },
  { key: "sprayer", machine: "Sprayer", price: 450 },
  { key: "rowcrop", machine: "Row crop tractor", price: 350 },
] as const;

export const INSPECTION_INCLUDES = [
  "Full inspection",
  "Diagnostics",
  "Check for wear and failures",
  "Keep it running at its peak",
];

export const REVIEW = {
  name: "James Echols",
  quote: "Knowledgeable and fast. If you use his service, you won't be disappointed. Very reasonable rates as well.",
  source: "Facebook recommendation",
};

/** Real jobs, condensed from his own Facebook posts. */
export type LogEntry = {
  machine: string;
  kind: string;
  code: string;
  fix: string;
  photo?: string;
};

export const FIELD_LOG: LogEntry[] = [
  { machine: "8R 370", kind: "Tractor", code: "DEF HEADER COMMUNICATION MISSING", fix: "Put a new header in and got it going. A little cold, but kept everybody moving." },
  { machine: "8345R", kind: "Tractor", code: "IVT FAULTS · DROPPING TO NEUTRAL", fix: "Several codes and the tractor kept going to neutral. Wire work and a calibration fixed it." },
  { machine: "S670", kind: "Combine", code: "LOW VOLTAGE · ALL CONTROLLERS", fix: "Traced it to the wiring. I've fixed this exact problem plenty of times." },
  { machine: "9670 STS", kind: "Combine", code: "CHAIN JUMPED A HALF LINK", fix: "An 11/16 socket, a roll-over and a straightened chain. Back in the field." },
  { machine: "S770", kind: "Combine", code: "MAJOR LEAK", fix: "First time I'd seen a leak like it. Changed it all out and got it back in the field." },
  { machine: "S670", kind: "Combine", code: "REVERSER NUT KEEPS LOOSENING", fix: "Found stripped splines in the inner sheave, so the belt kept working loose." },
  { machine: "9770 STS", kind: "Combine", code: "BACK STRAP BROKEN", fix: "The adjustment bar broke and knocked the sheave out of adjustment. Fixed up and back going." },
  { machine: "H561", kind: "Hoe drill", code: "COMMUNICATION + POWER CODES", fix: "Tons of codes on a Sunday. Sorted out and seeding again." },
  { machine: "624K", kind: "Loader", code: "PRE-PURCHASE INSPECTION", fix: "Inspected it before my customer bought it at auction for a great price. Found the AC and heater issue first." },
  { machine: "S680", kind: "Combine", code: "HVAC RUNAROUND", fix: "Only info codes on the CAN, every controller talking. Chased it down anyway." },
];

export const MACHINES = [
  "S670", "S680", "S770", "9670 STS", "9770 STS", "8R 370", "8345R", "8530", "4555",
  "Sprayers", "Boomtrac", "Exact Apply", "H561 hoe drill", "624K loader", "Semis",
];

export const MACHINE_TYPES = [
  { key: "Combine", hint: "S-series, STS, headers" },
  { key: "Tractor", hint: "Row crop, 4WD, utility" },
  { key: "Sprayer", hint: "Self-propelled, booms" },
  { key: "Planter / drill", hint: "Air seeders, hoe drills" },
  { key: "Semi / truck", hint: "Diesel trucks" },
  { key: "Loader / construction", hint: "Loaders, skid steers" },
  { key: "Something else", hint: "Tell us below" },
] as const;

export const MAKES = ["John Deere", "Case IH", "New Holland", "AGCO / Massey", "Versatile", "Kenworth / Peterbilt", "Other"];

export const SYMPTOMS = [
  "Won't start",
  "Fault codes on the display",
  "Derate / low power",
  "DEF / emissions",
  "Hydraulic or leak",
  "Electrical / controllers",
  "AC or heat",
  "Display, GPS or calibration",
  "Transmission / drive",
  "Inspection",
  "Something else",
];

export const URGENCY = [
  { key: "down", label: "Down in the field", sub: "Stopped, and you need it running today (like feeding cattle)." },
  { key: "limping", label: "Running, but not right", sub: "Codes, derate, leaking." },
  { key: "schedule", label: "Schedule it", sub: "Repair when it works for you." },
  { key: "inspect", label: "Inspection", sub: "Pre-season or pre-purchase." },
] as const;

/** "When works for you?" choices (skipped for down-in-the-field). They feed
 *  the job board so Dalton can schedule around the customer. */
export const WHEN_OPTIONS = ["As soon as you can", "This week", "Next week", "Mornings", "Afternoons"] as const;

/** Regular hours (Ben, 2026-12-14): weekdays 7 AM to 6 PM Mountain. Weekends
 *  and after hours are for emergencies only (e.g. same-day for cattle feed). */
export const HOURS_NOTE = "My regular hours are Monday to Friday, 7 AM to 6 PM Mountain time. Weekends and after hours are for emergencies only, like a machine you need running today to feed cattle.";

/** Event the inspection cards fire to pre-fill the request form. */
export const PRESET_EVENT = "ghn:preset";
export type Preset = { machine?: string; urgency?: string; symptom?: string; note?: string };
