/** Shared by the scorecard page and the flyer images. Scores from the 2026-12-11 review. */

export const CRITERIA = [
  { key: "a", short: "Tap to call", why: "70% of mobile searchers have called a business straight from search. A number they can tap, at the top of every screen, is the shortest path to a booked job." },
  { key: "b", short: "Text option", why: "Junk removal customers would rather snap a photo and text than talk. A one-tap text button catches the people who never call." },
  { key: "c", short: "Online quote form", why: "People browse at 10 PM. A form takes the request while you sleep, so the job isn't lost to whoever answers first in the morning." },
  { key: "d", short: "Photo upload", why: "Photos let you price a job without driving out. Fewer wasted trips, faster quotes, more jobs booked per day." },
  { key: "e", short: "Shows a price", why: "\"How much?\" is the first question. A ballpark answers it on the spot and keeps them from clicking back to Google to compare." },
  { key: "f", short: "Real reviews shown", why: "A 5.0 with 69 reviews is your best salesman. Most competitors hide theirs or don't have them." },
  { key: "g", short: "Real job photos", why: "Stock photos look like every other site. Your crew and your trailer prove you're local and real." },
  { key: "h", short: "Services listed", why: "Each service named is another way a customer recognizes their exact problem (and another search you can show up for)." },
  { key: "i", short: "Service area named", why: "Someone in Lolo or Florence needs to see their town, or they assume you don't come out there." },
  { key: "j", short: "Hours shown", why: "Open 7 days, 8 to 7 is a real advantage. Only one local competitor even lists hours." },
  { key: "k", short: "Modern design", why: "76% of people who search nearby visit a business within a day. A site that looks current earns that call over the one that doesn't." },
  { key: "l", short: "The basics", why: "Secure link, a proper page title and description, works on any phone. Table stakes Google checks for." },
] as const;

export type Row = { name: string; kind: string; scores: number[]; ours?: boolean; note?: string };

export const ROWS: Row[] = [
  { name: "Go Getter's (new site)", kind: "Local · family-owned", scores: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], ours: true },
  { name: "LoadUp", kind: "National chain", scores: [2, 2, 2, 1, 2, 1, 0, 2, 2, 1, 1, 2], note: "Illustrations, not crew photos. Hours shown in Eastern time. Out-of-state text number." },
  { name: "Dropcurb", kind: "National platform", scores: [1, 2, 2, 1, 2, 2, 1, 2, 1, 0, 1, 2], note: "Strong on pricing. No phone in the header, no hours." },
  { name: "Junk Removal Veterans", kind: "Lead-gen site", scores: [1, 0, 2, 2, 1, 1, 0, 2, 1, 0, 1, 1], note: "Nearest job it shows is in Lewiston, ID. No street address." },
  { name: "Missoula Junk Removal", kind: "Local", scores: [1, 1, 0, 0, 0, 0, 1, 2, 1, 2, 1, 1], note: "No form and no prices. Reviews heading with no reviews under it." },
  { name: "Junk Hunks 406", kind: "Local", scores: [1, 0, 0, 0, 0, 0, 1, 2, 2, 0, 1, 2], note: "No form, no text option, no hours. Stock hero photo." },
  { name: "JunkDoor", kind: "Franchise", scores: [1, 0, 1, 0, 0, 0, 1, 2, 2, 0, 1, 1], note: "Says \"upfront pricing\" but shows no numbers." },
  { name: "Blue Mountain Disposal", kind: "Local", scores: [2, 0, 0, 0, 0, 0, 0, 2, 0, 0, 1, 1], note: "Phone and a newsletter signup. Little else." },
  { name: "Go Getter's (today)", kind: "No website yet", scores: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], note: "Google profile only. Anyone who searches past Maps finds the sites above instead." },
];

export const total = (r: Row) => r.scores.reduce((a, b) => a + b, 0);
export const SORTED = [...ROWS].sort((a, b) => total(b) - total(a));

/**
 * Website vs no website. Verified on the source pages 2026-12-11.
 * DreamHost 2026 Local Business Trust Index: 1,201 US adults, fieldwork
 * Nov 2025 (a hosting company's survey, so we say whose it is).
 * BrightLocal Local Consumer Review Survey 2026 (Oct 2026).
 */
export const WEBSITE_FACTS = [
  { big: "69%", small: "say a local business needs a website to be credible", src: "DreamHost 2026" },
  { big: "39%", small: "have skipped a business because it had no website", src: "DreamHost 2026" },
  { big: "54%", small: "go check the business's website right after reading good reviews", src: "BrightLocal 2026" },
  { big: "70%", small: "are more likely to hire a company that has a website", src: "DreamHost 2026" },
] as const;

export const SEARCH_FACTS = [
  { big: "84%", small: "of US consumers searched online for a local business in the last three months" },
  { big: "6 in 10", small: "Google searches happen on a phone" },
  { big: "76%", small: "of people who search nearby on their phone visit a business within a day" },
  { big: "70%", small: "of mobile searchers have called a business straight from the results" },
] as const;

export const FACT_SOURCES =
  "Sources: DreamHost Local Business Trust Index 2026 (1,201 US adults) · BrightLocal Local Consumer Review Survey 2026 · BrightLocal Consumer Search Behavior 2026 · Semrush and StatCounter 2025 · Google and Ipsos mobile search research.";
