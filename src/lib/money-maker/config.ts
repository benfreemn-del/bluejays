/**
 * Money maker: who we look for, where, and when to call them.
 *
 * The edge here is being the LOCAL guy. Every lead is a neighbor on the
 * Olympic Peninsula / Kitsap / Hood Canal, called live by Ben, with one
 * specific thing he noticed about their business and something free he
 * will do for them whether or not they buy.
 */

export type Town = { name: string; county: string; homeBonus: number };

/** Ben lives in Quilcene. Closer towns get a small priority bump because
 *  "I'm 20 minutes up the road" is the strongest opener we have. */
export const TOWNS: Town[] = [
  { name: "Quilcene", county: "Jefferson", homeBonus: 15 },
  { name: "Brinnon", county: "Jefferson", homeBonus: 12 },
  { name: "Port Townsend", county: "Jefferson", homeBonus: 12 },
  { name: "Port Hadlock", county: "Jefferson", homeBonus: 12 },
  { name: "Chimacum", county: "Jefferson", homeBonus: 12 },
  { name: "Port Ludlow", county: "Jefferson", homeBonus: 12 },
  { name: "Sequim", county: "Clallam", homeBonus: 10 },
  { name: "Port Angeles", county: "Clallam", homeBonus: 8 },
  { name: "Carlsborg", county: "Clallam", homeBonus: 8 },
  { name: "Poulsbo", county: "Kitsap", homeBonus: 6 },
  { name: "Kingston", county: "Kitsap", homeBonus: 6 },
  { name: "Silverdale", county: "Kitsap", homeBonus: 5 },
  { name: "Bremerton", county: "Kitsap", homeBonus: 4 },
  { name: "Port Orchard", county: "Kitsap", homeBonus: 4 },
  { name: "Hoodsport", county: "Mason", homeBonus: 6 },
  { name: "Belfair", county: "Mason", homeBonus: 5 },
  { name: "Shelton", county: "Mason", homeBonus: 4 },
  { name: "Forks", county: "Clallam", homeBonus: 3 },
];

export type Trade = {
  key: string;
  /** Google Places text query, "<query> in <town>, WA" */
  query: string;
  label: string;
  /** Best time to reach the owner live, in Ben's words. */
  window: string;
};

const TRADE_HOURS = "7 to 8 AM or 4 to 5 PM (before and after job sites)";
const SHOP_HOURS = "10 to 11:30 AM, after opening rush";
const FOOD_HOURS = "2 to 4 PM, between lunch and dinner";
const OFFICE_HOURS = "9 to 11 AM, Tue to Thu";

export const TRADES: Trade[] = [
  { key: "electrician", query: "electrician", label: "electrician", window: TRADE_HOURS },
  { key: "plumber", query: "plumber", label: "plumber", window: TRADE_HOURS },
  { key: "hvac", query: "heating and air conditioning contractor", label: "HVAC company", window: TRADE_HOURS },
  { key: "roofing", query: "roofing contractor", label: "roofer", window: TRADE_HOURS },
  { key: "general-contractor", query: "general contractor", label: "contractor", window: TRADE_HOURS },
  { key: "excavation", query: "excavation contractor", label: "excavation company", window: TRADE_HOURS },
  { key: "landscaping", query: "landscaping", label: "landscaper", window: TRADE_HOURS },
  { key: "tree-service", query: "tree service", label: "tree service", window: TRADE_HOURS },
  { key: "septic", query: "septic service", label: "septic company", window: TRADE_HOURS },
  { key: "well-drilling", query: "well drilling", label: "well driller", window: TRADE_HOURS },
  { key: "painting", query: "painter", label: "painter", window: TRADE_HOURS },
  { key: "fencing", query: "fence contractor", label: "fence company", window: TRADE_HOURS },
  { key: "handyman", query: "handyman", label: "handyman", window: TRADE_HOURS },
  { key: "cleaning", query: "house cleaning service", label: "cleaning service", window: OFFICE_HOURS },
  { key: "pressure-washing", query: "pressure washing", label: "pressure washing company", window: TRADE_HOURS },
  { key: "auto-repair", query: "auto repair shop", label: "auto shop", window: SHOP_HOURS },
  { key: "small-engine", query: "small engine repair", label: "small engine shop", window: SHOP_HOURS },
  { key: "towing", query: "towing service", label: "towing company", window: SHOP_HOURS },
  { key: "salon", query: "hair salon", label: "salon", window: "Tue to Thu, 10 to 11 AM" },
  { key: "barber", query: "barber shop", label: "barber shop", window: "Tue to Thu, 10 to 11 AM" },
  { key: "massage", query: "massage therapist", label: "massage practice", window: OFFICE_HOURS },
  { key: "fitness", query: "gym", label: "gym", window: "1 to 3 PM, the dead hours" },
  { key: "pet-services", query: "dog grooming", label: "groomer", window: SHOP_HOURS },
  { key: "veterinary", query: "veterinarian", label: "vet clinic", window: "1 to 2 PM" },
  { key: "cafe", query: "coffee shop", label: "coffee shop", window: FOOD_HOURS },
  { key: "restaurant", query: "restaurant", label: "restaurant", window: FOOD_HOURS },
  { key: "bakery", query: "bakery", label: "bakery", window: FOOD_HOURS },
  { key: "farm", query: "farm stand", label: "farm", window: SHOP_HOURS },
  { key: "retail", query: "gift shop", label: "shop", window: SHOP_HOURS },
  { key: "bookkeeping", query: "bookkeeping service", label: "bookkeeper", window: OFFICE_HOURS },
  { key: "photography", query: "photographer", label: "photographer", window: OFFICE_HOURS },
  { key: "storage", query: "self storage", label: "storage facility", window: SHOP_HOURS },
  { key: "lodging", query: "bed and breakfast", label: "B&B", window: "11 AM to 1 PM, after checkout" },
];

/** Real BlueJays clients Ben can name as local proof. Only ones already
 *  shown publicly on bluejayportfolio.com. */
export const PROOF_CLIENTS = [
  { name: "Meyer Electric", town: "Sequim", county: "Clallam", trades: ["electrician", "hvac", "general-contractor"] },
  { name: "Elite Hardscapes", town: "Port Angeles", county: "Clallam", trades: ["landscaping", "excavation", "fencing", "tree-service"] },
  { name: "Thrive Church", town: "Sequim", county: "Clallam", trades: [] as string[] },
  { name: "Olympic Inspections", town: "the Peninsula", county: "Statewide", trades: ["septic", "well-drilling", "general-contractor", "roofing"] },
];

export function localProofFor(tradeKey: string, county: string): string {
  const sameTrade = PROOF_CLIENTS.find((c) => c.trades.includes(tradeKey));
  if (sameTrade) return `${sameTrade.name} in ${sameTrade.town}`;
  const sameCounty = PROOF_CLIENTS.find((c) => c.county === county);
  if (sameCounty) return `${sameCounty.name} in ${sameCounty.town}`;
  return "Meyer Electric in Sequim and Elite Hardscapes in Port Angeles";
}

/** Daily volume knobs. Ben wants 30 to 40 live dials a day. */
export const DAILY = {
  /** New leads to add per run (cron runs a few times each morning). */
  newLeadsPerRun: 10,
  /** Max Google searches per run (each ~ $0.03 + details per result). */
  searchesPerRun: 4,
  /** Audits per run, each ~30 to 60 s and ~$0.03. */
  auditsPerRun: 6,
  /** Copy (hook + scripts) per run, ~$0.01 each. */
  copyPerRun: 25,
  /** Size of the call sheet. */
  callSheetSize: 40,
  /** Stop calling after this many no-answers. */
  maxAttempts: 4,
};

export const BEN = {
  name: "Ben Freeman",
  town: "Quilcene",
  phone: process.env.BEN_PHONE || "",
  site: "bluejayportfolio.com",
  email: "ben@bluejayportfolio.com",
  /** CAN-SPAM postal address (USPS PO Box), Ben 2026-12-06. */
  mailingAddress: "PO Box 373, Quilcene, WA 98376",
};
