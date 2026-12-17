import type { Metadata } from "next";
import Scorecard, { type Criterion, type Row } from "../../_shared/scorecard";

export const metadata: Metadata = {
  title: { absolute: "Website Scorecard: Kitsap ADU Builders | Legacy Homes & ADUs" },
  description: "How the draft Legacy Homes & ADUs website compares to four builders advertising ADUs in Kitsap County.",
  robots: { index: false, follow: false },
};

/**
 * Research 2026-12-16. Opened the home, ADU and contact pages of four
 * builders that advertise ADUs to Kitsap County. The draft is scored on what
 * is really on it today, so it loses points for photos, reviews and pricing.
 * Fairbank's contact form is embedded and could not be inspected, so photo
 * upload gets the benefit of the doubt (1).
 */
const CRITERIA: Criterion[] = [
  { key: "a", short: "Easy to reach", full: "A clear way to get in touch from every screen", half: "Contact details you have to hunt for", why: "People call the builder who makes it easy. The button should never be more than a thumb away." },
  { key: "b", short: "Project form", full: "Asks about the land and the project", half: "A general contact box", why: "Knowing the size and the property before you call back saves a trip to a job that was never going to work." },
  { key: "c", short: "Yard photos", full: "Customers can add photos to the request", half: "We couldn't tell", why: "Two photos of a back yard answer most of the first phone call." },
  { key: "d", short: "ADU page", full: "ADUs explained in their own section", half: "ADUs mentioned in a list", why: "Someone searching for a backyard home wants to see backyard homes, not kitchens." },
  { key: "e", short: "Sizes + plans", full: "Floor plans you can compare", half: "Plans mentioned, not shown", why: "Square feet mean nothing to most people until they see the rooms." },
  { key: "f", short: "Cost help", full: "Real starting prices", half: "Some costs shown", why: "Cost is the first question. Even a partial answer keeps people reading." },
  { key: "g", short: "Local permits", full: "Kitsap rules explained by location", half: "Says they help with permits", why: "City, urban county and rural land all work differently here. Explaining it earns trust." },
  { key: "h", short: "Will it fit?", full: "A tool to check your own yard", half: "A plan finder or quiz", why: "Once somebody has put a house in their own yard, they've started planning it." },
  { key: "i", short: "Real job photos", full: "Photos of their own work", half: "Sample photos for now", why: "Nothing sells a builder like a finished job. This is the first thing to add." },
  { key: "j", short: "Reviews", full: "Customer reviews on the site", half: "A claim with no reviews to read", why: "Word of mouth, written down. A few past customers would do it." },
  { key: "k", short: "Who you'll deal with", full: "The actual person, by name", half: "A team or office", why: "You're letting someone build in your back yard. People want to know who." },
  { key: "l", short: "Built for phones", full: "Clean and easy on any phone", half: "Works, but heavy or dated", why: "Most people will see this on a phone first, usually because someone texted them the link." },
];

const ROWS: Row[] = [
  { name: "Legacy Homes & ADUs (draft)", kind: "New homes + ADUs", scores: [2, 2, 2, 2, 2, 1, 2, 2, 1, 0, 2, 2], ours: true, note: "Scored on what's in the draft today. Jack's own photos, a few reviews and starting prices would take it to 24." },
  { name: "HiLine Homes", kind: "Regional chain · Poulsbo office", scores: [2, 2, 0, 2, 2, 2, 1, 0, 2, 2, 1, 1], note: "Strong floor plans and real starting prices. Covers state ADU law, but not Kitsap's own rules." },
  { name: "Adair Homes", kind: "Regional chain · Silverdale office", scores: [2, 2, 0, 2, 2, 1, 1, 1, 2, 2, 1, 1], note: "Detailed form and a plan quiz. Set up around its own plan catalog." },
  { name: "Evola Builds", kind: "Local · Indianola", scores: [2, 2, 0, 2, 0, 0, 1, 0, 2, 2, 2, 1], note: "Good local site with the owners front and center. Mostly remodeling, and no ADU plans or prices." },
  { name: "Fairbank Special Services", kind: "Local · Bainbridge Island", scores: [2, 2, 1, 2, 1, 0, 1, 0, 2, 2, 1, 1], note: "A turnkey ADU program using county-approved plans, described but not priced." },
  { name: "Legacy Homes & ADUs (today)", kind: "No website", scores: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], today: true, note: "Word of mouth only. Anyone searching online finds the builders above." },
];

export default function LegacyScorecard() {
  return (
    <Scorecard
      theme={{ dark: "#1f4438", accent: "#f6c51b", soft: "#d9e6df", display: "var(--font-lh), system-ui, sans-serif" }}
      backHref="/clients/legacy-homes-adus"
      kicker="Kitsap ADU builders"
      title="Word of mouth got you here. This gets you found."
      intro="We opened four builders' websites that advertise ADUs in Kitsap County and scored each one on 12 things a homeowner looks for. None of them lets you try a house in your own yard."
      criteria={CRITERIA}
      rows={ROWS}
      whyHeading="Why each point brings in work"
      ctaLabel="See the draft site"
      howScored="In December 2026 we searched for ADU builders in Kitsap County, opened the home, ADU and contact pages of four builders that came up, and scored each one 0, 1 or 2 on the same 12 points. It isn't every builder in the county. Design was judged from page content, so competitors cap at 1 there. We picked the 12 points ourselves."
    />
  );
}
