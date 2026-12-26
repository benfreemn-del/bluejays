/**
 * Sky Valley Hauling & Transport: every fact on the preview site lives here.
 *
 * Source (2026-12-26): the owner's Facebook page and posts, relayed by Ben
 * from screenshots. Name, phone, Monroe WA, the About text (family-owned,
 * upfront pricing, broom-swept guarantee, careful property protection),
 * the service list, and "send a few photos and your city, usually get a
 * quote right from the photos".
 *
 * NOT known yet, so NOT on the site: reviews, prices, hours, owner name,
 * email, license, insurance. Don't add any of them without the owner.
 *
 * TO CONFIRM: TOWNS. Monroe is home base and they post in the Index
 * group; Sultan, Startup and Gold Bar are the Highway 2 towns in between.
 */

export const BUSINESS = {
  name: "Sky Valley",
  fullName: "Sky Valley Hauling & Transport",
  phoneDisplay: "425-350-7988",
  phoneHref: "tel:+14253507988",
  smsHref: "sms:+14253507988",
  city: "Monroe, WA",
} as const;

export const SLUG = "sky-valley-hauling";
export const ASSET = `/clients/${SLUG}`;
export const SITE_URL = `https://bluejayportfolio.com/clients/${SLUG}`;

/** Opens the phone's messages app with the text already written. */
export const smsWith = (body: string) => `${BUSINESS.smsHref}?&body=${encodeURIComponent(body)}`;

export const SERVICE_GROUPS: { title: string; line: string; services: { title: string; line: string }[] }[] = [
  {
    title: "Haul it off",
    line: "Point at it. We load it and it’s gone.",
    services: [
      { title: "Junk removal", line: "One piece or the whole pile." },
      { title: "Old furniture", line: "Couches, dressers, tables, recliners." },
      { title: "Mattresses", line: "Box springs and frames too." },
      { title: "Appliances", line: "Fridges, washers, dryers, stoves." },
      { title: "Yard debris", line: "Branches, brush and storm mess." },
      { title: "Remodel debris", line: "Construction leftovers and torn-out material." },
    ],
  },
  {
    title: "Clear it out",
    line: "Whole spaces, emptied and swept.",
    services: [
      { title: "Garage cleanouts", line: "Park in it again." },
      { title: "Property cleanouts", line: "Houses, rentals, sheds and yards." },
      { title: "Small cleanouts", line: "A closet, a corner, one bad room." },
    ],
  },
  {
    title: "Move it, drop it, wash it",
    line: "More than a junk crew.",
    services: [
      { title: "Pickup & delivery", line: "Big things, moved across the valley." },
      { title: "Store & Marketplace pickups", line: "You buy it, we bring it home." },
      { title: "Light demolition", line: "Small tear-outs, debris hauled after." },
      { title: "Pressure washing", line: "Finish the job with a clean slab." },
    ],
  },
];

/** Chips in the quote form. Shorter than the full list on purpose. */
export const JOB_TYPES = [
  "Furniture", "Mattresses", "Appliances", "Garage cleanout", "Property cleanout", "Yard debris",
  "Remodel debris", "Pickup & delivery", "Light demolition", "Pressure washing", "Something else",
] as const;

/** West to east along Highway 2. See TO CONFIRM above. */
export const TOWNS = ["Monroe", "Sultan", "Startup", "Gold Bar", "Index"] as const;

export const FAQ = [
  { q: "How do I get a price?", a: `Text a few photos and your city to ${BUSINESS.phoneDisplay}. Most of the time we can quote it right from the photos, so you know the price before we start.` },
  { q: "Do I have to carry anything out?", a: "No. We do the loading, the hauling, the disposal and the cleanup. Just show us what goes and what stays." },
  { q: "What does broom-swept mean?", a: "When the last piece is on the trailer, we sweep the spot where it sat. You get a clean space back, not an empty mess." },
  { q: "Will you scratch my floors or walls?", a: "We work carefully around your home. Tell us about tight stairs, new floors or low ceilings when you send photos and we’ll plan the carry around them." },
  { q: "Can you pick up something I bought?", a: "Yes. Marketplace finds, store pickups, a couch from across town. Send us the listing, where it is and where it’s going." },
  { q: "Do you come out to my town?", a: "We’re based in Monroe and work the surrounding communities. Text us your city and we’ll tell you straight." },
  { q: "Is there anything you can’t take?", a: "Paint, fuel, chemicals and other hazardous materials have their own disposal rules. Send a photo first and we’ll let you know." },
] as const;

/* ─────────────── LOAD THE TRAILER ─────────────── */

export const LOAD_ITEMS = [
  { key: "couch", label: "Furniture", one: "furniture piece", many: "furniture pieces", w: 118, h: 58 },
  { key: "mattress", label: "Mattress", one: "mattress", many: "mattresses", w: 112, h: 30 },
  { key: "fridge", label: "Appliance", one: "appliance", many: "appliances", w: 52, h: 84 },
  { key: "boxes", label: "Boxes", one: "stack of boxes", many: "stacks of boxes", w: 72, h: 66 },
  { key: "brush", label: "Yard debris", one: "pile of yard debris", many: "piles of yard debris", w: 104, h: 48 },
  { key: "lumber", label: "Remodel debris", one: "pile of remodel debris", many: "piles of remodel debris", w: 116, h: 36 },
] as const;

export type ItemKey = (typeof LOAD_ITEMS)[number]["key"];

/** "1 mattress, 2 appliances" in the order the items are listed. */
export function loadSummary(load: readonly ItemKey[]) {
  return LOAD_ITEMS.flatMap((it) => {
    const n = load.filter((k) => k === it.key).length;
    return n ? [`${n} ${n === 1 ? it.one : it.many}`] : [];
  }).join(", ");
}

/** The trailer fires this so the quote form can pick the list up. */
export const LOAD_EVENT = "sv:load";
export type LoadDetail = { summary: string; town: string };
