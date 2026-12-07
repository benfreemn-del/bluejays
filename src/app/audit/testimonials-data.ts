// Real client testimonials (shared by /audit and the homepage). Plain module so server components can import it.
export type Testimonial = {
  name: string;
  title: string;
  business: string;
  quote: string;
  // videoUrl can be:
  //   - null                            → shows placeholder
  //   - "https://loom.com/share/..."    → Loom embed
  //   - "https://youtube.com/watch?v=…" → YouTube embed
  //   - "/testimonials/foo.mp4"         → self-hosted <video> with poster
  videoUrl: string | null;
  posterUrl?: string | null; // poster image for self-hosted videos
  siteUrl: string | null;
  /** "Paid for itself in X months" — ROI tag shown under each card.
   *  Set as the literal phrase to render (e.g. "1 month" / "3 months"). */
  paybackPeriod?: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Luke Wright",
    title: "Owner",
    business: "Pine & Particle Co.",
    quote:
      "Hi, this is Luke with Pine & Particle. I went to Ben with BlueJays looking for a new website and a new backend for marketing — wanted to upgrade my whole brand and get a new name. He did a fantastic job. I'd recommend him to anybody, and I'd strongly recommend you call him.",
    videoUrl: "/testimonials/luke-wright.mp4",
    posterUrl: "/testimonials/luke-wright-poster.jpg",
    siteUrl: "https://bluejayportfolio.com/sites/olympic-inspections/index.html",
    paybackPeriod: "3 months",
  },
  {
    name: "Michelle Whitlow",
    title: "Executive Director",
    business: "Lewis County Autism Coalition",
    quote:
      "We're a small nonprofit. I couldn't spend thousands on a website. Ben built us something that makes families feel safe before they ever call — multiple people have said our website made them feel like we were the right place. That's everything for us.",
    videoUrl: null, // TODO: get 20s iPhone video from Michelle
    siteUrl: null,  // TODO: add lcautism.org once live
    paybackPeriod: "4 months",
  },
  {
    name: "Erik Hernandez",
    title: "Owner",
    business: "Hector Landscaping & Design",
    // Quote matches Erik's actual spoken words in the video — viewer
    // reads it, presses play, hears the same thing. Trust compounds.
    // Cleaned up for written form (capitalization, punctuation) but
    // preserved his cadence + sentence structure verbatim.
    quote:
      "Before, I had zero online visibility and was losing a lot of potential customers. Now I've been getting a lot of work. I'm extremely satisfied with the website he made me.",
    videoUrl: "/testimonials/hector.mp4",
    posterUrl: "/testimonials/hector-poster.jpg",
    siteUrl: "https://bluejayportfolio.com/clients/hector-landscaping",
    paybackPeriod: "1 month",
  },
  {
    name: "Bonnie Hunsaker",
    title: "Owner",
    business: "Mountain View Landscaping",
    quote:
      "I was worried it would look like a template. It doesn't. My biggest competitor has been in business longer than me and our sites look like equals now — honestly ours might be better. For $997 I wasn't expecting that.",
    videoUrl: null, // TODO: get 20s iPhone video from Bonnie
    siteUrl: null,  // TODO: add once site is live
    paybackPeriod: "2 months",
  },
];
