import type { Metadata } from "next";
import Scorecard, { type Criterion, type Row } from "../../_shared/scorecard";

export const metadata: Metadata = {
  title: { absolute: "Website Scorecard: Hood Canal Restaurants | Honey Bee Pizzeria" },
  description: "How Honey Bee's new website compares to every restaurant site near Hoodsport, scored on the 12 things that turn a search into a pizza order.",
  robots: { index: false, follow: false },
};

/**
 * Research 2026-12-12: each restaurant site near Hoodsport was opened and its
 * HTML scored 0 / 1 / 2 on the same 12 points. County Line Fire (Shelton)
 * left out: its site sits behind a bot check we did not get past.
 */
const CRITERIA: Criterion[] = [
  { key: "a", short: "Tap to call", full: "A tappable number near the top", half: "Number is there but not tappable or buried", why: "A lot of orders start as a call from someone already in the car on 101. One tap has to connect them." },
  { key: "b", short: "Menu as text", full: "The full menu as real text", half: "A PDF, a photo of the menu, or only part of it", why: "A PDF or a photo of a menu is tiny on a phone and invisible to Google. Text reads anywhere and shows up when people search for a dish." },
  { key: "c", short: "Prices shown", full: "Every item priced", half: "Some prices, or prices marked out of date", why: "Families on a road trip decide before they stop. Prices answer \"can we feed everyone here?\" on the spot." },
  { key: "d", short: "Hours shown", full: "Every day's hours, easy to find", half: "Partial, vague or hard to find", why: "You're closed Monday and Tuesday. A traveler who can't see that drives out for nothing and leaves a bad review." },
  { key: "e", short: "Address + directions", full: "Address and a one-tap directions link or map", half: "Address only, or a map with no directions", why: "Plenty of your customers are passing through. One tap to directions puts them in your parking lot." },
  { key: "f", short: "Way to order", full: "Clear \"call to order\" or online ordering, plus pre-orders", half: "A phone number with no ordering path", why: "Telling people exactly how to order (and letting them reserve Sunday rolls) turns a visitor into a sale before they arrive." },
  { key: "g", short: "Real food photos", full: "Plenty of real photos of the food and place", half: "One or two, or stock", why: "People eat with their eyes first. Real photos of the Pickled! sell it better than any description." },
  { key: "h", short: "Reviews shown", full: "Rating and real review quotes", half: "A rating or a claim with nothing to read", why: "4.8 stars from 170 Google reviews is your best salesman. Most of your neighbors don't show theirs at all." },
  { key: "i", short: "Signature + story", full: "What you're known for and who runs it", half: "A bit of one or the other", why: "\"Best pickle pizza you will ever eat\" is a reason to pull over. A local owner people can name is a reason to come back." },
  { key: "j", short: "Social links", full: "Links to the pages you post on", half: "Links that go nowhere, or hard to find", why: "Specials and Sunday Bunday updates live on social. The website should send people there to follow along." },
  { key: "k", short: "Modern design", full: "Current, clean and built for phones", half: "Dated or generic builder template", why: "Travelers on 101 look you up on a phone. A site built for that thumb wins the stop." },
  { key: "l", short: "The basics", full: "Secure link, page title, description and restaurant markup", half: "Some of those missing or empty", why: "Google reads these to show your hours, menu and rating right in the results. Your current site has the markup, but it's empty." },
];

const ROWS: Row[] = [
  { name: "Honey Bee (new site)", kind: "Pizzeria · Hoodsport", scores: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], ours: true, note: "Full text menu, one-tap call and directions, Sunday pre-orders, 4.8-star reviews, real photos, restaurant markup filled in." },
  { name: "Hama Hama Oyster Saloon", kind: "Farm oyster bar · Lilliwaup", scores: [1, 1, 2, 2, 2, 2, 2, 0, 2, 2, 2, 2], note: "The strongest site nearby. Menu is a PDF, and no reviews on the page." },
  { name: "Hood Canalé", kind: "Pizza + wine bar · Union", scores: [0, 1, 2, 2, 1, 1, 1, 0, 2, 2, 1, 2], note: "Menu is two images. Says \"order your to go pizza\" with no link, and the phone isn't tappable." },
  { name: "Hoodsport Coffee Co.", kind: "Cafe · Hoodsport", scores: [1, 1, 0, 1, 1, 2, 1, 2, 1, 2, 1, 2], note: "Menu page describes the food but lists no items or prices." },
  { name: "The Tides on 101", kind: "Family restaurant · Hoodsport", scores: [2, 1, 1, 2, 1, 1, 1, 0, 2, 1, 1, 2], note: "Menu is photos, and the page says prices are not up to date." },
  { name: "Union Square Deli", kind: "Deli + pizza · Union", scores: [2, 2, 2, 1, 1, 1, 1, 0, 1, 2, 1, 1], note: "Good text menu. Stock photos, and the page title just says \"Home Page\"." },
  { name: "Honey Bee (today)", kind: "honeybee.pizza", scores: [0, 2, 2, 0, 2, 1, 1, 0, 1, 0, 1, 1], today: true, note: "Menu and prices are there. No hours, no tappable phone, no reviews, no social links, one photo." },
  { name: "Hook & Fork", kind: "Seasonal food stand · Union", scores: [0, 0, 0, 2, 2, 0, 1, 0, 1, 1, 1, 2], note: "Hours and map, but no menu at all." },
];

export default function HoneybeeScorecard() {
  return (
    <Scorecard
      theme={{ dark: "#1f3a2c", accent: "#f2b632", soft: "#fde9b8", display: "var(--font-hb-display), Georgia, serif" }}
      backHref="/clients/honeybee-pizzeria"
      planHref="/clients/honeybee-pizzeria/plan"
      kicker="Hood Canal restaurants · Website scorecard"
      title="The best pizza on the canal deserves the best site on it."
      intro="We opened every restaurant website near Hoodsport and scored it on the 12 things that turn a search into an order. Not just looks: can someone on 101 see the menu, the price, the hours and call you, in under a minute on their phone?"
      criteria={CRITERIA}
      rows={ROWS}
      whyHeading="Why every point means more orders"
      ctaLabel="See the new site"
      howScored="In December 2026 we opened every restaurant website we could find within about 30 minutes of Hoodsport (from Google and the Explore Hood Canal listings) and scored each one 0, 1 or 2 on the same 12 points, from the page itself. Design was judged from what each page contains, so competitors cap at 1 there unless the site is clearly excellent (Hama Hama earned a 2). Left out: County Line Fire in Shelton, whose site blocked our check."
    />
  );
}
