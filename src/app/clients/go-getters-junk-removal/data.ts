/**
 * Go Getter's Junk Removal: every fact on the preview site lives here.
 *
 * Sources (pulled 2026-12-11):
 *   - Business card (photos Ben emailed): name, phone, email, the 9
 *     services, the clownfish mark, blue + orange + cream colors.
 *   - Google Business Profile: 5.0 stars, 69 reviews (ALL 69 read
 *     2026-12-11, every one 5 stars), open 8 AM to 7 PM every day, the
 *     job photos in /photos. Speed, price and service details on the
 *     page all come from what those reviewers wrote.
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
  { key: "yard", title: "Yard Debris", line: "Brush, fallen trees after a windstorm, clay and dirt, old railroad ties." },
  { key: "construction", title: "Construction Debris", line: "Remodel leftovers, old awnings, half-finished jobs someone else left behind." },
  { key: "hoarder", title: "Hoarder Cleanouts", line: "Patient, judgment-free and discreet. One room or the whole house." },
  { key: "estate", title: "Estate Cleanouts", line: "Handled with care, even when the family lives out of town." },
  { key: "garage", title: "Garage Cleanouts", line: "Get your parking spot back before the snow does." },
  { key: "commercial", title: "Commercial Cleanouts", line: "Rentals, listings and turnovers for landlords, realtors and property managers." },
  { key: "auto", title: "Auto Removal & Hauling", line: "Junk cars and project cars, across town or across the state." },
  { key: "appliance", title: "Appliance Removal", line: "Fridges, washers, dryers, freezers, A/C units, grills." },
  { key: "scrap", title: "Scrap Metal", line: "Old metal, frames, tanks, bikes and more." },
] as const;

export const REVIEWS = [
  { name: "Tj T.", when: "7 months ago", text: "I had called and checked around for prices and was honestly shocked at how expensive all of the competitors were. These guys called me back within five minutes on a Saturday and they were there in less than 30 minutes." },
  { name: "Terri N.", when: "4 weeks ago", text: "They were quick and efficient on getting things cleaned out of my mom's house after she passed away. Truly appreciate all their work and they even took apart a shed for us that needed to be torn down." },
  { name: "Andrew S.", when: "6 months ago", text: "Fantastic service, from the fast respond time & scheduling to the quick & swift job getting done. Most affordable junk removal service I've seen so far here in Missoula area." },
  { name: "Kiersten W.", when: "3 months ago", text: "Go getters did an incredible job of cleaning out two houses in hopes of getting them on the market. They even sent me videos showing the completed work since I couldn't be there to see it myself." },
  { name: "Matthew H.", when: "5 months ago", text: "Able to show up same date. Rate was fair. They moved an old couch out of our basement and were super careful about not dinging the walls or woodwork on the stairs." },
  { name: "Steve O.", when: "4 weeks ago", text: "We called to have clay removed from our yard and that same day they were out and it was a Sunday. Got it all removed. Very friendly and very professional." },
  { name: "JThompson", when: "4 months ago", text: "They did a late evening, last minute estimate and removal for me, taking cubic yards of junk in 25 minutes. They were the only junk removal in the city even open at the time." },
  { name: "Maiya B.", when: "7 months ago", text: "I called and sent pictures of the BBQ and A/C I needed hauled off. They were here in 15 minutes. Awesome young couple. Very professional." },
  { name: "Mat S.", when: "5 months ago", text: "They cleaned out my yard where I had a tree fall from a windstorm and took out some railroad ties from an old retaining wall. They checked with me multiple times to ensure my satisfaction was met." },
  { name: "M Bremmer", when: "7 months ago", text: "Fast and efficient! I contacted three different junk removal companies in Missoula, these guys scheduled quickly and priced the best." },
  { name: "Renea F.", when: "4 months ago", text: "This family owned company is the best. These people work hard and are go getters. I called and they were here in less than 20 minutes." },
  { name: "John M.", when: "6 months ago", text: "Clearing out our late mother's home, and because we live out of town we had limited time. Called on a Saturday morning and had a truck, trailer and crew on site later that day." },
  { name: "Debbie D.", when: "2 months ago", text: "Reliable company & great customer service! Took my car from Lolo Hot Springs & brought it to Great Falls." },
  { name: "Tod T.", when: "6 months ago", text: "Removing a bunch of stuff left over from the previous owners. It was not an altogether easy job. They even cleaned up a few messes in the driveway that we didn't ask them to." },
] as const;

/** Real arrival and response times, each from a named Google review. */
export const SPEED = [
  { big: "15 min", small: "from the call to the driveway", who: "Maiya B." },
  { big: "5 min", small: "to call back, on a Saturday", who: "Tj T." },
  { big: "Sunday", small: "same-day clay removal", who: "Steve O." },
  { big: "Late evening", small: "the only crew in town still open", who: "JThompson" },
] as const;

/** Customers who shopped around, in their words. */
export const PRICE_QUOTES = [
  { text: "Most affordable junk removal service I've seen so far here in Missoula area.", who: "Andrew S." },
  { text: "I contacted three different junk removal companies in Missoula, these guys scheduled quickly and priced the best.", who: "M Bremmer" },
  { text: "I had called and checked around for prices and was honestly shocked at how expensive all of the competitors were.", who: "Tj T." },
] as const;

/** Towns on Go Getter's own Facebook page (Lolo Hot Springs and Great Falls
 *  trips are from reviews, so they're mentioned in copy, not listed). */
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
