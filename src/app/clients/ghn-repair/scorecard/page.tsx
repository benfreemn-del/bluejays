import type { Metadata } from "next";
import Scorecard, { type Criterion, type Row } from "../../_shared/scorecard";

export const metadata: Metadata = {
  title: { absolute: "Website Scorecard: Northwest Kansas Equipment Repair | GHN Repair" },
  description: "How GHN Repair's new website compares to every equipment service website around Sharon Springs, scored on the 12 things a farmer needs when a machine goes down.",
  robots: { index: false, follow: false },
};

/**
 * Research 2026-12-12. Google Maps "farm equipment repair" around Sharon
 * Springs, KS, then each site with a website opened and scored 0 / 1 / 2:
 *  - Plains Ag (Central Plains Equipment, Sharon Springs + Goodland;
 *    Case IH / New Holland): 17 tap-to-call links, a service request form
 *    (make, model, serial, but no photos, no codes, no urgency, plus an
 *    image puzzle), dealer locations, no prices, no reviews. The home
 *    page's browser title reads "Privacy Policy".
 *  - Yost Farm Supply (Goodland, St. Francis, Imperial NE; New Holland):
 *    phone numbers shown but none tappable, hours listed, "Service" in the
 *    menu, since 1964, no reviews or prices.
 *  - Colby Ag Center (Colby; Case IH + Kubota): phone not tappable, no
 *    service link in the menu at all, only a contact form, inventory-led.
 * GHN's new site is scored as it will launch; reviews get a 1 (one real
 * Facebook recommendation so far).
 */
const CRITERIA: Criterion[] = [
  { key: "a", short: "One-tap call", full: "Tap to call or text, right at the top", half: "A number you have to copy or dial by hand", why: "When a combine quits mid-harvest, nobody wants to hunt for a number. One tap should ring the guy who can fix it." },
  { key: "b", short: "Online request", full: "A real service request built for machines", half: "Only a general contact form, or a service page with no form", why: "Breakdowns happen at 9 PM too. A request form takes the job even when the phone can't be answered." },
  { key: "c", short: "Photos + codes", full: "Send photos and fault codes with the request", half: "One or the other", why: "A photo of the display and the codes lets the tech bring the right part the first time. That can save a whole trip." },
  { key: "d", short: "Machines covered", full: "Clear about what equipment and problems they handle", half: "Vague, or only inventory for sale", why: "A farmer with a sprayer problem wants to know in five seconds whether you do sprayers." },
  { key: "e", short: "Where they go", full: "Home base and service area made clear", half: "An address only", why: "Mobile repair lives and dies on distance. Show where you start so farmers know you'll come." },
  { key: "f", short: "Real work photos", full: "Photos of their own truck, shop and jobs", half: "Brand or stock photos", why: "Real photos of your truck next to a real combine say \"we do this every day\" better than any sentence." },
  { key: "g", short: "Prices shown", full: "Real prices for common work", half: "A \"call for pricing\" note", why: "Flat inspection prices take the fear out of calling. Farmers book what they can budget." },
  { key: "h", short: "Reviews shown", full: "Rating and real customer quotes", half: "A claim, or reviews still coming in", why: "Farmers trust other farmers. One good word from a neighbor beats any ad." },
  { key: "i", short: "Credentials", full: "Certifications and experience spelled out", half: "Years in business only", why: "\"Master Tech\" and real certifications tell a farmer you know their machine, not just engines in general." },
  { key: "j", short: "Who shows up", full: "The actual tech, by name and face", half: "Staff names only", why: "You're letting someone work on a machine worth more than your house. People want to know who's coming." },
  { key: "k", short: "Built for phones", full: "Fast, modern and easy one-handed in a cab", half: "Dated or a generic dealer template", why: "Most of these requests start on a phone, in a cab, on one bar of signal." },
  { key: "l", short: "The basics", full: "Secure link, right page title, description and business markup", half: "Some of those missing or wrong", why: "Google uses these to show your name, phone and services in search. Get them wrong and you're invisible." },
];

const ROWS: Row[] = [
  { name: "GHN Repair (new site)", kind: "Mobile ag + diesel · Sharon Springs", scores: [2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2], ours: true, note: "Scored as it will launch. Request form takes photos, fault codes and a GPS pin. Reviews get a 1 until more come in: one real recommendation so far, already on the site." },
  { name: "Plains Ag", kind: "Case IH / New Holland dealer · Sharon Springs + Goodland", scores: [2, 2, 0, 2, 2, 1, 0, 0, 1, 0, 1, 1], note: "The best site nearby: tap-to-call and a service form. But the form takes no photos or codes and makes you solve a picture puzzle, and the home page title reads \"Privacy Policy\"." },
  { name: "Yost Farm Supply", kind: "New Holland dealer · Goodland", scores: [1, 1, 0, 2, 2, 1, 0, 0, 1, 1, 1, 2], note: "Hours and locations are clear, but no phone number is tappable and the home page offers no way to request service." },
  { name: "Colby Ag Center", kind: "Case IH + Kubota dealer · Colby", scores: [1, 1, 0, 2, 1, 1, 0, 0, 0, 1, 1, 2], note: "Built to sell inventory. There's no service link in the menu at all, and the phone number isn't tappable." },
  { name: "GHN Repair (today)", kind: "Facebook page only", scores: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], today: true, note: "No website and no Google listing. 4K Facebook followers, but a farmer searching Google for repair near Sharon Springs finds the dealers above instead." },
];

export default function GhnScorecard() {
  return (
    <Scorecard
      theme={{ dark: "#161b13", accent: "#8fe04e", soft: "#e2f2d2", display: "var(--font-ghn-display), Impact, sans-serif" }}
      backHref="/clients/ghn-repair"
      kicker="Northwest Kansas equipment repair · Website scorecard"
      title="Best truck in the field. Soon the best site too."
      intro="We opened every equipment service website around Sharon Springs and scored it on the 12 things a farmer needs when a machine goes down. The dealers have websites built to sell iron. None of them let you send photos or fault codes, and the independent techs nearby have no website at all. That's the opening."
      criteria={CRITERIA}
      rows={ROWS}
      whyHeading="Why every point means more calls"
      ctaLabel="See the new site"
      howScored="In December 2026 we searched Google Maps for farm equipment repair around Sharon Springs, Goodland and Colby, opened every business website listed, and scored each one 0, 1 or 2 on the same 12 points from the page itself. Design was judged from page content, so competitors cap at 1 there. Independent repair shops with no website at all (Moorhous Ag Service, Glover Equipment Repair, Dellere Equipment, East Plains Tractor) are not ranked. The nearest John Deere dealer on Google Maps is 21st Century Equipment in Burlington, Colorado."
    />
  );
}
