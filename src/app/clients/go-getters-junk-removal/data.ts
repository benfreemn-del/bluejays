/**
 * Go Getter's Junk Removal: every fact on the preview site lives here.
 *
 * Sources (pulled 2026-12-11):
 *   - Business card (photos Ben emailed): name, phone, email, the 9
 *     services, the clownfish mark, blue + orange + cream colors.
 *   - Google Business Profile: 5.0 stars, 69 reviews, open 8 AM to 7 PM
 *     every day, the review quotes below, the job photos in /photos.
 *   - Facebook page (profile.php?id=61575393721910): service towns,
 *     same phone + email. Owners' own Facebook post: "Me & Nemo now own
 *     a junk removal company here in Missoula" (Kathrine Berg + Nemo
 *     Bakerowski). Page post: crew handles "all the lifting, loading,
 *     and eco-friendly disposal".
 *   - Montana SOS: Go Getters Junk Removal LLC, filed Feb 9, 2026.
 *
 * PRICING is a PLACEHOLDER. Go Getter's has not published prices. The
 * ranges are typical Missoula-market junk removal numbers so the
 * calculator demos well; they get swapped for Kathrine and Nemo's real
 * numbers before launch.
 */

export const BUSINESS = {
  name: "Go Getter's",
  fullName: "Go Getter's Junk Removal",
  owners: "Kathrine & Nemo",
  phoneDisplay: "(406) 381-0017",
  phoneHref: "tel:+14063810017",
  smsHref: "sms:+14063810017",
  email: "gogettersmt@gmail.com",
  city: "Missoula, MT",
  hours: "Open 7 days, 8 AM to 7 PM",
  rating: 5.0,
  reviewCount: 69,
  googleUrl:
    "https://www.google.com/maps/place/Go+Getters+Junk+Removal/data=!4m2!3m1!1s0x823d43ea1fe8a2cd:0x1c9764bda0ff32ec",
  facebookUrl: "https://www.facebook.com/profile.php?id=61575393721910",
} as const;

export const ASSET = "/clients/go-getters-junk-removal";
export const PHOTO = (name: string, small = false) =>
  `${ASSET}/photos/${name}${small ? "-800" : ""}.webp`;

export const SERVICES = [
  { key: "yard", title: "Yard Debris", line: "Branches, brush, old fencing, the pile behind the shed." },
  { key: "construction", title: "Construction Debris", line: "Drywall, lumber, flooring, remodel leftovers." },
  { key: "hoarder", title: "Hoarder Cleanouts", line: "Patient, judgment-free and discreet. One room or the whole house." },
  { key: "estate", title: "Estate Cleanouts", line: "Handled with care when a family needs help." },
  { key: "garage", title: "Garage Cleanouts", line: "Get your parking spot back before the snow does." },
  { key: "commercial", title: "Commercial Cleanouts", line: "Offices, rentals, storefronts and turnovers." },
  { key: "auto", title: "Auto Removal", line: "The car that stopped running in a bad spot. Gone." },
  { key: "appliance", title: "Appliance Removal", line: "Fridges, washers, dryers, water heaters, freezers." },
  { key: "scrap", title: "Scrap Metal", line: "Old metal, frames, tanks, bikes and more." },
] as const;

export const REVIEWS = [
  {
    name: "Terri N.",
    when: "4 weeks ago",
    text: "They were quick and efficient on getting things cleaned out of my mom's house after she passed away. Truly appreciate all their work and they even took apart a shed for us that needed to be torn down.",
  },
  {
    name: "Renea F.",
    when: "4 months ago",
    text: "This family owned company is the best. These people work hard and are go getters. I called and they were here in less than 20 minutes. Very professional and kind.",
  },
  {
    name: "Quest C.",
    when: "2 months ago",
    text: "Needed a junk car out of a bad spot on a busy road and they came and had it done in less than an hour. Whatever it is, they will get it done for you!",
  },
  {
    name: "Justin N.",
    when: "4 weeks ago",
    text: "Awesome experience from start to finish! They made junk removal easy, showed up ready to work, and did a great job. Great communication, fair service, and no hassle.",
  },
  {
    name: "Sarah G.",
    when: "4 months ago",
    text: "Amazing and fast efficient service! They were able to fit me into their schedule and help me with my project on the same day that I called.",
  },
  {
    name: "Amanda A.",
    when: "a month ago",
    text: "They went above and beyond. They were mindful of my priorities and budget. Honestly they are really good people. Great service, great people!",
  },
  {
    name: "Ayla K.",
    when: "2 months ago",
    text: "They came the next day after getting me on the schedule, gave me a reasonable price and were fast and efficient like they say! 10/10",
  },
  {
    name: "Lothlorien S.",
    when: "a month ago",
    text: "They were quick to respond when I reached out and had the pickup done for me within a couple days. Made the whole project a ton easier.",
  },
] as const;

/** Towns listed on Go Getter's own Facebook page. */
export const AREA = [
  "Missoula",
  "Lolo",
  "Florence",
  "Hamilton",
  "Seeley Lake",
  "Arlee",
  "Ronan",
  "Polson",
] as const;

/* ─────────────── PRICE CALCULATOR (PLACEHOLDER NUMBERS) ─────────────── */

export const LOADS = [
  { key: "few", label: "A few items", sub: "1 to 3 pieces", fill: 0.08, low: 75, high: 125 },
  { key: "eighth", label: "Pickup bed", sub: "about 1/8 trailer", fill: 0.18, low: 125, high: 175 },
  { key: "quarter", label: "Quarter load", sub: "a small room", fill: 0.3, low: 200, high: 275 },
  { key: "half", label: "Half load", sub: "a one-car garage", fill: 0.52, low: 325, high: 425 },
  { key: "three", label: "Three-quarter", sub: "a basement or shop", fill: 0.76, low: 450, high: 550 },
  { key: "full", label: "Full trailer", sub: "a whole cleanout", fill: 1, low: 575, high: 700 },
] as const;

export type LoadKey = (typeof LOADS)[number]["key"];

export const EXTRAS = [
  { key: "appliance", label: "Appliances", one: "appliance", sub: "fridge, washer, freezer", per: true, low: 25, high: 50 },
  { key: "mattress", label: "Mattresses", one: "mattress", sub: "each mattress or box spring", per: true, low: 20, high: 40 },
  { key: "hottub", label: "Hot tub", sub: "cut up and hauled", per: false, low: 150, high: 300 },
  { key: "heavy", label: "Heavy stuff", sub: "concrete, dirt, roofing", per: false, low: 50, high: 150 },
  { key: "stairs", label: "Stairs or upstairs", sub: "we carry it down", per: false, low: 25, high: 50 },
] as const;

export type ExtraKey = (typeof EXTRAS)[number]["key"];

export type Estimate = {
  load: LoadKey;
  loadLabel: string;
  extras: Partial<Record<ExtraKey, number>>;
  low: number;
  high: number;
  summary: string;
};

export function priceEstimate(
  load: LoadKey,
  extras: Partial<Record<ExtraKey, number>>,
): Estimate {
  const l = LOADS.find((x) => x.key === load) ?? LOADS[0];
  let low: number = l.low;
  let high: number = l.high;
  const parts: string[] = [l.label];
  for (const e of EXTRAS) {
    const n = extras[e.key] ?? 0;
    if (!n) continue;
    low += e.low * n;
    high += e.high * n;
    parts.push(e.per ? `${n} ${n === 1 && "one" in e ? e.one : e.label.toLowerCase()}` : e.label.toLowerCase());
  }
  return {
    load: l.key,
    loadLabel: l.label,
    extras,
    low,
    high,
    summary: `${parts.join(" + ")}: about $${low} to $${high}`,
  };
}

/** Event the calculator fires so the job form can pick up the estimate. */
export const ESTIMATE_EVENT = "gg:estimate";
