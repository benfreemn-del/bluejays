import type { Metadata } from "next";
import Scorecard, { type Criterion, type Row } from "../../_shared/scorecard";

export const metadata: Metadata = {
  title: { absolute: "Website Scorecard: Hood Canal Boutiques | Crone & Co." },
  description: "How Crone & Co.'s new website compares to every boutique and gift shop site on Hood Canal, scored on the 12 things that bring shoppers through the door.",
  robots: { index: false, follow: false },
};

/**
 * Research 2026-12-12: boutique and gift shop sites around Hoodsport and Union,
 * HTML scored 0 / 1 / 2. Crone & Co's new site is scored AS IT WILL LAUNCH
 * (Laura's photos, hours, phone and Instagram in place; the address is real
 * already); the note on its row says so. Reviews get a 1: one real Google
 * review so far (5.0, Aurore G.), shown on the site.
 */
const CRITERIA: Criterion[] = [
  { key: "a", short: "Easy to contact", full: "A tappable phone or email at the top", half: "Only a form, or contact info buried", why: "A shopper who sees something she loves wants to ask right now. One tap should reach you." },
  { key: "b", short: "Visit info", full: "Address and hours, easy to find", half: "One or the other", why: "Boutique hours vary. If a shopper can't see when you're open, she won't risk the drive." },
  { key: "c", short: "What you sell", full: "Clear categories of what's in the shop", half: "Vague, or only a slogan", why: "Vintage, boho, nature and grandma chic are four different shoppers. Each one should see herself in the first scroll." },
  { key: "d", short: "Real photos", full: "Real photos of the shop and the pieces", half: "A few, or stock", why: "Vintage sells on the look of the actual piece. Real photos are the whole pitch." },
  { key: "e", short: "Fresh arrivals", full: "Shows what's new, kept current", half: "Stale posts or an out-of-date feed", why: "\"When it's gone, it's gone\" only works if people can see what just came in. Fresh content brings them back." },
  { key: "f", short: "Social links", full: "Instagram and Facebook linked and working", half: "Links that go nowhere, or missing one", why: "Your Instagram is where the finds show up first. The site should hand people straight to it." },
  { key: "g", short: "Ask or shop online", full: "A way to ask about an item, hold it or buy it", half: "Only a general contact box", why: "A one-of-a-kind piece sells to whoever asks first. Let her ask from her couch at 9 PM." },
  { key: "h", short: "Reviews shown", full: "Rating and real review quotes", half: "A rating, a claim, or reviews still coming in", why: "Shoppers trust other shoppers. Real reviews turn a curious visitor into a weekend trip." },
  { key: "i", short: "Story + owner", full: "Who you are and why the shop exists", half: "Generic about page", why: "People shop small to buy from a person. Your story is the reason to choose you over a big store." },
  { key: "j", short: "Map + directions", full: "Map or one-tap directions", half: "Address only", why: "Plenty of shoppers are passing through on 101. One tap to directions brings them in." },
  { key: "k", short: "Modern design", full: "Current, beautiful and built for phones", half: "Dated or generic builder template", why: "A boutique sells taste. A beautiful site shows yours before she walks in." },
  { key: "l", short: "The basics", full: "Secure link, page title, description and store markup", half: "Some of those missing", why: "Google uses these to show your hours, location and rating in search and on Maps." },
];

const ROWS: Row[] = [
  { name: "Crone & Co (new site)", kind: "Gift + vintage shop · Hoodsport", scores: [2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2], ours: true, note: "Scored as it will launch, with your photos, hours, phone and Instagram in place (we just need them from you). Your 5-star Google review is already on it; more fill in as you collect them." },
  { name: "Canalside Gifts & Liquors", kind: "Gift shop · Hoodsport", scores: [2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 1, 2], note: "The best site nearby: online store, 52 reviews. Generic builder, and the about page names no one." },
  { name: "Cameo Boutique", kind: "Women's apparel + gifts · Union", scores: [1, 2, 2, 2, 0, 0, 0, 1, 2, 0, 1, 2], note: "Events page says \"stay tuned\", the blog link is broken, and no social links or map." },
  { name: "Union City Market", kind: "Art + gifts · Union", scores: [1, 2, 1, 2, 0, 1, 0, 0, 1, 2, 1, 2], note: "Instagram feed on the page looks years old. No way to ask about or buy an item." },
  { name: "The Weed Patch Store", kind: "Country gifts · Union", scores: [0, 2, 0, 1, 0, 0, 1, 0, 1, 2, 1, 1], note: "Home page reads \"We'll be back online soon\". Social links go nowhere." },
  { name: "Crone & Co (today)", kind: "No website yet", scores: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], today: true, note: "An unclaimed Google listing with one review and no phone, hours, website or photos. Anyone who searches finds the shops above instead." },
];

export default function CroneScorecard() {
  return (
    <Scorecard
      theme={{ dark: "#4f5d45", accent: "#e7c3b4", soft: "#efe3d1", display: "var(--font-cc-display), Georgia, serif" }}
      backHref="/clients/crone-and-co"
      planHref="/clients/honeybee-pizzeria/plan"
      kicker="Hood Canal boutiques · Website scorecard"
      title="The prettiest shop on the canal, and soon the prettiest site."
      intro="We opened every boutique and gift shop website on Hood Canal and scored it on the 12 things that bring a shopper through the door. Several shops nearby have no website at all: Pier 101, Kari's Collectibles and more. That is the opening."
      criteria={CRITERIA}
      rows={ROWS}
      whyHeading="Why every point means more shoppers"
      ctaLabel="See the new site"
      howScored="In December 2026 we opened every boutique, vintage and gift shop website we could find around Hoodsport, Union and Shelton (from Google and the Explore Hood Canal shopping list) and scored each one 0, 1 or 2 on the same 12 points, from the page itself. Design was judged from page content, so competitors cap at 1 there. Shops with no website at all (Pier 101 Gift Shop & Women's Boutique, Kari's Collectibles, Northwest Clothing Co., Creekside Antiques, Back Room Vintiques, The Huckleberry Hollow) are not ranked."
    />
  );
}
