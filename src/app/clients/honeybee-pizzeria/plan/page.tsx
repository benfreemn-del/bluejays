/* eslint-disable @next/next/no-img-element -- static client photos */
import type { Metadata } from "next";
import BluejayLogo from "@/components/BluejayLogo";
import { ASSET, RATING } from "../data";
import { BeeMark } from "../parts";

export const metadata: Metadata = {
  title: { absolute: "The Plan: Honey Bee Pizzeria + Crone & Co. | BlueJays" },
  description: "Two new websites for the price of one, everything BlueJays will set up, and the marketing moves that matter most for both businesses.",
  robots: { index: false, follow: false },
};

/**
 * Proposal + marketing plan for Laura (2026-12-12). Ben's offer: both
 * websites for the price of one, $997 + tax. Price rule: every mention of
 * the website price says it includes domain registration and hosting setup.
 * Facts used here were verified 2026-12-12: Google 4.8 / 170 reviews, the
 * old littlejimsmenu.com ordering link (still on Facebook + MapQuest) is
 * down, an old "Honeybee Drive-In" listing sits at the same address, no
 * Instagram found for Crone & Co (Honey Bee's @honeybee_pizzeria is dormant), Crone & Co's Google listing is unclaimed.
 */

const BEN = { name: "Ben Freeman", phone: "(253) 886-3753", tel: "tel:+12538863753", sms: "sms:+12538863753", email: "ben@bluejayportfolio.com" };

const DO_HONEYBEE = [
  ["The new site, on honeybee.pizza", "Same address people already have. Then the Squarespace plan can be cancelled."],
  ["A real menu link", "The full menu as text with prices at one short link, plus a printed QR code for the counter, the window and the tables."],
  ["Sunday Bunday pre-orders", "The online pre-order form goes straight to your email, so the rolls are spoken for before you open."],
  ["The Rolls List", "An email signup right on the site. Your regulars join once, and every Saturday you can tell them the rolls are on. That list belongs to you, not to Facebook."],
  ["Fix the broken order link", "Your Facebook page, your Instagram bio and MapQuest still send people to littlejimsmenu.com, which is down. We point everything at the new menu."],
  ["Clean up Google", "Add the menu link and photos to your Google profile, and ask Google to retire the old \"Honeybee Drive-In\" listing at your address so its old reviews stop confusing people."],
  ["Restaurant markup", "The hidden labels Google reads to show your hours, menu and rating right in search. Your current site has them, but they're empty."],
] as const;

const DO_CRONE = [
  ["A website of its own", "Your photos, your story, address, hours and links to Instagram and Facebook, on a domain you pick."],
  ["\"Ask about an item\" form", "Shoppers ask about a piece from their couch, and it lands in your inbox."],
  ["Claim your Google listing", "Crone & Co is on Google Maps, but nobody has claimed the listing: no phone, hours, website or photos. We claim it, verify it and fill it in."],
  ["Get on the Explore Hood Canal shopping list", "Your neighbors are on it. Travelers use it to plan their stops."],
] as const;

const DO_BOTH = [
  ["Domain registration and hosting setup", "For both sites, and the first year of hosting and care is included."],
  ["Small updates included", "A new special, new hours, a new photo: text us and we update it."],
  ["Quarterly report", "Every three months: how many people visited, how they found you and how many reached out."],
  ["The two businesses send customers to each other", "\"Hungry after shopping?\" on one, \"Browse the shop\" on the other."],
  ["Instagram and Facebook help, if you want it", "We can also coach you on both pages: what to post, when to post it, and how to turn followers into customers. Just say the word."],
] as const;

const MOVES_HONEYBEE = [
  ["Put Google to work", `You already have ${RATING.stars} stars from ${RATING.count} reviews. Add the menu link, post a photo of each new special, and answer every review. A small "Loved it? Review us" QR card at the register keeps them coming.`],
  ["Make the Pickled! famous", "It's the pizza reviewers name first. A 15-second video of one coming out of the oven, posted to Facebook and Instagram, does more than any ad."],
  ["Turn Sunday Bunday into a ritual", "Grow the Rolls List from the site, the register and every pre-order. Saturday afternoon, one email: \"Rolls are in the oven tomorrow at 9.\""],
  ["Catch the 101 traffic", "Hoodsport is the turnoff for Lake Cushman and Staircase. Leave menu QR cards with campgrounds and vacation rentals, and get on the Explore Hood Canal dining list."],
  ["Give locals a reason in the quiet months", "A standing weeknight deal or family bundle, announced on Facebook and the text list, keeps the ovens busy when the tourists go home."],
  ["Wake up the Instagram", "@honeybee_pizzeria has 36 followers and hasn't posted since March 2025. Reuse what you already post to Facebook (987 followers); it takes two minutes a post."],
] as const;

const MOVES_CRONE = [
  ["Finish your Google listing", "\"Gift shop near me\" and \"vintage store\" searches start on Maps. Yours shows up with one 5-star review and nothing else. Hours, photos and a website link make people stop. Then ask happy customers for a review."],
  ["Use Instagram like a shop window", "Post every new find with a price, and pick one drop day a week (\"New Finds Friday\") so people learn to check in."],
  ["Make one-of-a-kind work for you", "\"When it's gone, it's gone\" is real urgency. Point every post to the website's ask-about-an-item form or your DMs."],
  ["Build a finds list", "Regulars sign up on the site for a text or email when new pieces land. These are your best customers; talk to them first."],
  ["Bring people in for a moment", "A seasonal sip-and-shop or a pop-up at a local market gives people a reason to make the drive."],
  ["Share customers with Honey Bee", "A small card at the pizza counter for the shop, and the reverse. Same owner, two reasons to stop."],
] as const;

/** Value-adds Ben approved 2026-12-12 ("Add all of them"), included in the one price. */
const EXTRAS_A = [
  ["Review QR cards for both counters", "\"Loved it? Review us.\" Crone & Co has one review and Honey Bee has 170. A card by the register is the fastest way to grow both."],
  ["Printed menus and a window QR sticker", "A clean printed menu for the counter, and a sticker in the window so people walking by can pull up the full menu on their phone."],
  ["A one-tap \"Rolls are on\" email", "A ready-made Saturday email for the Rolls List. Change the date, hit send, done."],
  ["Gift cards on both sites", "Easy money at the holidays. Someone buys a gift card online and the person they give it to walks in."],
] as const;

const EXTRAS_B = [
  ["A Honey Bee + Crone & Co deal", "Something like \"Show your Crone & Co receipt, get a free cinnamon roll.\" Every shopper becomes a pizza customer, and the reverse."],
  ["Event pages", "A sip-and-shop at Crone & Co or a pizza night at Honey Bee gets its own page you can share."],
  ["A photo refresh every quarter", "Text us new photos of the food and the shop, and we swap them in so both sites always look current."],
  ["Every listing claimed and cleaned up", "Yelp, Apple Maps, Bing and MapQuest for both businesses, plus retiring the old \"Honeybee Drive-In\" listing at your address."],
] as const;

function Tick() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="pl-tick">
      <path d="M12 1.5 21.2 6.8v10.4L12 22.5 2.8 17.2V6.8z" fill="#f2b632" />
      <path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="#1f3a2c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DoList({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ul className="pl-do">
      {items.map(([t, d]) => (
        <li key={t}>
          <Tick />
          <div>
            <strong>{t}</strong>
            <p>{d}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Moves({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <ol className="pl-moves">
      {items.map(([t, d], i) => (
        <li key={t}>
          <span className="pl-move-n">{i + 1}</span>
          <div>
            <strong>{t}</strong>
            <p>{d}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function PlanPage() {
  return (
    <main className="pl-root">
      <section className="pl-hero">
        <div className="hb-wrap">
          <p className="pl-for">Prepared for Laura · December 2026</p>
          <h1 className="hb-display pl-title">
            Two businesses. Two new websites. <em>One price.</em>
          </h1>
          <p className="pl-lede">
            A world-class site for Honey Bee Pizzeria &amp; Grinders, a first website for Crone &amp; Co., and the
            marketing moves that will matter most for each.
          </p>
          <div className="pl-previews">
            <a href="/clients/honeybee-pizzeria" className="pl-preview">
              <img src={`${ASSET}/pickled-700.webp`} alt="" width={700} height={578} />
              <span><BeeMark size={26} /> Honey Bee: see the new site →</span>
            </a>
            <a href="/clients/crone-and-co" className="pl-preview pl-preview-cc">
              <span className="pl-cc-mark">Crone <em>&amp; Co.</em></span>
              <span>Crone &amp; Co.: see the new site →</span>
            </a>
          </div>
        </div>
      </section>

      <section className="pl-offer-wrap">
        <div className="hb-wrap">
          <div className="pl-offer">
            <div>
              <p className="pl-k">The offer</p>
              <p className="pl-price">$997 <span>+ sales tax</span></p>
              <p className="pl-price-note">For both websites. That&rsquo;s the price of one.</p>
            </div>
            <ul className="pl-offer-list">
              <li>Both sites, designed and built</li>
              <li>Domain registration and hosting setup for both</li>
              <li>First year of hosting and care included</li>
              <li>You see everything before you pay</li>
              <li>After year one, the Website Care Plan is $29/month: it keeps the sites online, the domains renewed, and covers small updates. Cancel anytime.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pl-section">
        <div className="hb-wrap">
          <p className="hb-kicker">If you say yes</p>
          <h2 className="hb-h2">Everything we&rsquo;ll do</h2>
          <div className="pl-cols">
            <div className="pl-col">
              <h3 className="pl-h3"><BeeMark size={28} /> Honey Bee</h3>
              <DoList items={DO_HONEYBEE} />
            </div>
            <div className="pl-col">
              <h3 className="pl-h3 pl-h3-cc">Crone &amp; Co.</h3>
              <DoList items={DO_CRONE} />
              <h3 className="pl-h3 pl-h3-both">For both</h3>
              <DoList items={DO_BOTH} />
            </div>
          </div>
        </div>
      </section>

      <section className="pl-section pl-extras">
        <div className="hb-wrap">
          <p className="hb-kicker">Included in the same price</p>
          <h2 className="hb-h2">A few extras, on the house</h2>
          <p className="hb-section-lede">Small things that bring people back, and send them from one of your businesses to the other.</p>
          <div className="pl-cols">
            <div className="pl-col"><DoList items={EXTRAS_A} /></div>
            <div className="pl-col"><DoList items={EXTRAS_B} /></div>
          </div>
        </div>
      </section>

      <section className="pl-section pl-scores">
        <div className="hb-wrap pl-score-grid">
          <a href="/clients/honeybee-pizzeria/scorecard" className="pl-score-card">
            <p className="pl-k">Restaurant websites near Hoodsport</p>
            <p className="pl-score-big">11 → 24 <span>/24</span></p>
            <p>Your current site scores 11. The best one nearby scores 20. The new Honey Bee site scores 24.</p>
            <span className="hb-link">See the scorecard →</span>
          </a>
          <a href="/clients/crone-and-co/scorecard" className="pl-score-card pl-score-cc">
            <p className="pl-k">Boutique websites on Hood Canal</p>
            <p className="pl-score-big">0 → 23 <span>/24</span></p>
            <p>No website today. The best boutique or gift shop site nearby scores 21, and many have none at all.</p>
            <span className="hb-link">See the scorecard →</span>
          </a>
        </div>
      </section>

      <section className="pl-section">
        <div className="hb-wrap">
          <p className="hb-kicker">The marketing plan</p>
          <h2 className="hb-h2">The best moves, in order</h2>
          <p className="hb-section-lede">Free or close to it, and in the order we&rsquo;d do them. The website is the hub; each of these sends people to it.</p>
          <div className="pl-cols">
            <div className="pl-col">
              <h3 className="pl-h3"><BeeMark size={28} /> Honey Bee</h3>
              <Moves items={MOVES_HONEYBEE} />
            </div>
            <div className="pl-col">
              <h3 className="pl-h3 pl-h3-cc">Crone &amp; Co.</h3>
              <Moves items={MOVES_CRONE} />
            </div>
          </div>
        </div>
      </section>

      <section className="pl-cta">
        <div className="hb-wrap pl-cta-inner">
          <h2 className="hb-h2 hb-h2-light">Ready when you are.</h2>
          <p>Text or call me with any questions, or just say go and I&rsquo;ll get both sites ready to launch.</p>
          <div className="hb-cta-row pl-center">
            <a href={BEN.sms} className="hb-btn hb-btn-lg pl-btn-honey">Text Ben</a>
            <a href={BEN.tel} className="hb-btn hb-btn-lg pl-btn-outline">Call {BEN.phone}</a>
          </div>
          <p className="pl-sig">{BEN.name} · BlueJays · <a href={`mailto:${BEN.email}`}>{BEN.email}</a></p>
          <a href="https://bluejayportfolio.com" className="pl-bj"><BluejayLogo size={16} /> bluejayportfolio.com</a>
        </div>
      </section>
    </main>
  );
}
