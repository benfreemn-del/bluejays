/** Shared facts for the Legacy Homes & ADUs draft. */

export const BASE = "/clients/legacy-homes-adus";

export const BUSINESS = { name: "Legacy Homes & ADUs", owner: "Jack Helmkamp" };

/** Stock photos, tagged "Sample photo" on the page until Jack sends his own. */
export const PHOTOS = {
  hands: "https://images.unsplash.com/photo-1755168648692-ef8937b7e63e",
  cottage: "https://images.unsplash.com/photo-1449844908441-8829872d2607",
} as const;

export const img = (src: string, w: number) => `${src}?auto=format&fit=crop&w=${w}&q=72`;

/**
 * Sizes match Kitsap County's permit-ready plan list. Fees are the county's
 * own approximations, read 2026-12-16 at kitsap.gov/dcd/Pages/adu.aspx.
 * Footprints (w x d, feet) are ours, for the drawings only.
 */
export type SizeKey = "480" | "600" | "800";
export const SIZES: Record<SizeKey, { sqft: number; w: number; d: number; county: string; fee: string; fit: string; detail: string }> = {
  "480": { sqft: 480, w: 24, d: 20, county: "Lille", fee: "$4,667", fit: "One person, or a couple who travel light", detail: "Small enough to leave you a real yard. A full kitchen, a full bath and a front door of its own." },
  "600": { sqft: 600, w: 30, d: 20, county: "Sidney", fee: "$5,120", fit: "Mom and Dad, or a long-term renter", detail: "A bedroom with a door that shuts, room for a table that seats four, and space to get around with a walker." },
  "800": { sqft: 800, w: 32, d: 25, county: "Sinclair", fee: "$5,847", fit: "A grown kid with a kid of their own", detail: "Two bedrooms and a proper living room. It lives like a small house, because it is one." },
};
export const SIZE_KEYS: SizeKey[] = ["480", "600", "800"];

export const COUNTY_URL = "https://www.kitsap.gov/dcd/Pages/adu.aspx";
