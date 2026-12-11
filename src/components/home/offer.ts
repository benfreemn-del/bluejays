// Single source of truth for the homepage offer (repositioned 2026-12-06:
// business licensing + logo + website for local small businesses, with trades accepted).
// Prices approved by Ben 2026-12-06 ($197 licensing, $297 logo, $1,297 bundle). Change them here only.
// CLAUDE.md rule: every price mention of the website must say it includes
// domain registration AND hosting setup.

export const CONTACT_EMAIL = "ben@bluejayportfolio.com";
export const REVIEW_HREF = "/#about"; // /audit retired 2026-12-10; fallback when no phone is set

export type Service = {
  id: string;
  name: string;
  kicker: string;
  price: string;
  priceNote: string;
  pitch: string;
  includes: string[];
};

export const SERVICES: Service[] = [
  {
    id: "website",
    name: "Custom website",
    kicker: "Stand out online",
    price: "$997",
    priceNote: "one-time, includes domain registration and hosting setup",
    pitch:
      "A fast, custom site built for your trade and your town. You see it finished before you pay a dime.",
    includes: [
      "Custom design for your industry (no templates)",
      "Domain registration and hosting setup included",
      "Built to rank on Google in your service area",
      "Quote and contact forms that text you leads",
      "$29/month after year one for hosting and updates",
    ],
  },
  {
    id: "logo",
    name: "Logo + brand kit",
    kicker: "Look the part",
    price: "$297",
    priceNote: "one-time, you own every file",
    pitch:
      "A mark that looks right on a truck door, a hat and a phone screen. Three directions, then we refine your favorite.",
    includes: [
      "3 original logo concepts, 2 rounds of edits",
      "Color palette + fonts that match",
      "Files for print, web, social and vinyl",
      "Business card and social profile versions",
      "Full ownership and source files",
    ],
  },
  {
    id: "licensing",
    name: "Business licensing",
    kicker: "Make it official",
    price: "$197",
    priceNote: "+ state filing fees, paid at cost",
    pitch:
      "The paperwork most people put off for a year. We file it, track it and hand you a folder with everything in it.",
    includes: [
      "LLC formation in your state (or sole prop setup)",
      "State business license and tax registration",
      "City and county endorsements you need",
      "Federal EIN for banking and taxes",
      "A one-page checklist of your renewal dates",
    ],
  },
];

export const BUNDLE = {
  name: "Open for Business",
  price: "$1,297",
  priceNote: "+ state filing fees",
  separately: "$1,491",
  line: "License, logo and website together. The whole starting line, done in about two weeks.",
};

// The person who answers the phone (added 2026-12-10, Ben: "I don't even use the
// website, let's be honest"). David is BlueJays' sales partner and the
// homepage is his to hand out: the business card URL is simply bluejayportfolio.com.
// David is the one you call; the build crew is never named on the page (Ben 2026-12-10).
export const REP = {
  name: "David",
  fullName: "David Overbaugh",
  phone: "(406) 203-6414", // blank hides the phone links
  email: "david@bluejayportfolio.com", // ImprovMX catch-all on the domain; blank falls back to CONTACT_EMAIL
  home: "", // Ben 12/10: David is not from the Peninsula; blank hides the place
};
export const REP_EMAIL = REP.email || CONTACT_EMAIL;
export const telHref = (p: string) => `tel:+1${p.replace(/\D/g, "")}`;
// Prefilled text to David. `?&body=` opens with the message on both iOS and Android.
export const TEXT_BODY = "Hi David, I'd like to talk about my business.";
export const smsHref = (p: string, body = TEXT_BODY) => `sms:+1${p.replace(/\D/g, "")}?&body=${encodeURIComponent(body)}`;
