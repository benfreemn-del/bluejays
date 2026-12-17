/* eslint-disable @next/next/no-img-element -- stock photos, sized by URL */
import BluejayLogo from "@/components/BluejayLogo";
import AskForm from "./ask-form";
import BuildHouse from "./build-house";
import { BASE, BUSINESS, PHOTOS, img } from "./data";
import FloorPlans from "./floor-plans";
import PermitGuide from "./permit-guide";
import { SizeProvider } from "./size-context";
import YardFit from "./yard-fit";

/** Suggested mark: the main house, and the little one tucked in behind it. */
function Mark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={className} aria-hidden="true">
      <path d="M34 42V24l12-10 12 10v18z" fill="#f6c51b" />
      <path d="M4 42V20L21 4l17 16v22z" fill="currentColor" />
      <path d="M17 42V29h8v13z" fill="#f6c51b" />
    </svg>
  );
}

const PROCESS = [
  { t: "Walk the yard", b: "Jack looks at access, slope, septic and where the sun lands, and you say what you're after." },
  { t: "Settle the plan and the price", b: "Pick a permit-ready plan or draw your own. You see the number in writing before you decide." },
  { t: "Get the permit", b: "The plan goes to the city or county for approval. Nothing gets dug until it comes back." },
  { t: "Build it", b: "Foundation, framing, dried in, finished. The same steps you just pulled the tape through." },
  { t: "Hand over the keys", b: "Walk it together, fix what needs fixing, then move somebody in." },
];

const FAQ = [
  { q: "What is an ADU?", a: "It's short for accessory dwelling unit: a second, smaller home on the same property as your main house. It can stand on its own in the yard or attach to the house." },
  { q: "What can I change on a permit-ready plan?", a: "Kitsap County lets you choose siding, roof material, colors, doors, window operation and lighting. Structural changes mean it's no longer the pre-approved plan." },
  { q: "Are the permit-ready plans really free?", a: "Yes in the four cities and in urban parts of unincorporated Kitsap County, if you don't modify them. On rural land there's a fee. Permit fees are separate everywhere." },
  { q: "Can I get a two-story one?", a: "Yes. The county's Blakely plan is 800 square feet on two floors, which helps when the yard is short on ground space." },
];

const NEEDED = [
  "Photos of homes or ADUs you've built, even phone photos",
  "A photo of you",
  "The towns you want work in",
  "The number and email you want requests sent to",
  "What you build: ADUs, whole houses, additions, or all of it",
  "Anything people always say about your work",
];

export default function LegacyHome() {
  return (
    <SizeProvider>
      <div className="lh-dark bg-[var(--lh-ink)] text-white">
        <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 py-2.5 text-center text-[15px]">
          <span>Private draft for {BUSINESS.owner}. Photos and floor plans are samples.</span>
          <a href="#for-jack" className="font-bold underline underline-offset-4">What&rsquo;s still needed</a>
        </p>
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--lh-ink)]/15 bg-[var(--lh-fog)]">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5 sm:gap-3">
            <Mark className="h-9 w-auto shrink-0" />
            <span className="lh-wide text-[17px] font-extrabold leading-[1.05] sm:text-[22px]">Legacy Homes <span className="whitespace-nowrap">&amp; ADUs</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-[17px] font-semibold lg:flex" aria-label="Main">
            <a href="#sizes" className="hover:underline hover:underline-offset-8">Sizes</a>
            <a href="#yard" className="hover:underline hover:underline-offset-8">Will it fit?</a>
            <a href="#permits" className="hover:underline hover:underline-offset-8">Permits</a>
            <a href="#jack" className="hover:underline hover:underline-offset-8">Jack</a>
          </nav>
          <a href="#ask" className="lh-btn !min-h-[46px] shrink-0 !px-4 !text-[16px] sm:!px-6">Ask Jack</a>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-6 lg:pb-24 lg:pt-14">
          <div>
            <h1 className="lh-wide text-[46px] font-extrabold leading-[0.98] sm:text-[66px] xl:text-[78px]">Keep family close. Build out back.</h1>
            <p className="mt-6 max-w-[34ch] text-[20px] leading-relaxed sm:text-[22px]">
              Backyard homes and new houses, built by Jack Helmkamp. Room for your parents, your grown kids or a renter, on land you already own.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#ask" className="lh-btn">Ask for a site visit</a>
              <a href="#yard" className="lh-btn-line !min-h-[52px]">See if it fits your yard</a>
            </div>
          </div>
          <BuildHouse />
        </section>

        {/* Sizes */}
        <section id="sizes" className="scroll-mt-16 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="lh-wide max-w-[18ch] text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">Start with who&rsquo;s moving in.</h2>
            <p className="mt-5 max-w-[60ch] text-[18px] leading-relaxed sm:text-[20px]">
              Three sizes, drawn at the same scale so you can compare them. These are sample layouts. Yours gets drawn around the person living in it.
            </p>
            <FloorPlans />
          </div>
        </section>

        {/* Yard */}
        <section id="yard" className="lh-dark scroll-mt-16 bg-[var(--lh-fir)] py-20 text-white sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="lh-wide max-w-[16ch] text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">Will it fit in your yard?</h2>
            <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed sm:text-[20px]">Pace it off. One big step is about three feet. Then set the numbers here.</p>
            <YardFit />
          </div>
        </section>

        {/* Permits */}
        <section id="permits" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="lh-wide max-w-[18ch] text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">Can you build one in Kitsap?</h2>
            <p className="mt-5 max-w-[56ch] text-[18px] leading-relaxed sm:text-[20px]">It depends on where the land is. Pick yours.</p>
            <PermitGuide />
          </div>
        </section>

        {/* Process */}
        <section className="bg-white py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <div>
              <h2 className="lh-wide max-w-[16ch] text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">From a bare yard to a set of keys.</h2>
              <ol className="mt-12">
                {PROCESS.map((s, i) => (
                  <li key={s.t} className="grid grid-cols-[52px_1fr] border-t-2 border-[var(--lh-ink)] py-6">
                    <span className="lh-wide text-[26px] font-extrabold leading-none text-[var(--lh-chalk)]">{i + 1}</span>
                    <div>
                      <h3 className="text-[22px] font-bold leading-tight">{s.t}</h3>
                      <p className="mt-2 max-w-[52ch] text-[17px] leading-relaxed opacity-80">{s.b}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="lh-photo aspect-[4/3] lg:sticky lg:top-28 lg:aspect-[4/5] lg:self-start">
              <img src={img(PHOTOS.hands, 1100)} alt="Carpenter driving a screw into roof boards" loading="lazy" />
              <figcaption>Sample photo</figcaption>
            </figure>
          </div>
        </section>

        {/* Jack */}
        <section id="jack" className="scroll-mt-16 py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <figure className="lh-photo aspect-[4/5] max-h-[560px] w-full">
              <img src={img(PHOTOS.cottage, 1000)} alt="Small cabin with lit windows among tall evergreens at dusk" loading="lazy" style={{ objectPosition: "78% 50%" }} />
              <figcaption>Sample photo. Jack goes here.</figcaption>
            </figure>
            <div>
              <h2 className="lh-wide text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">You hire Jack. You get Jack.</h2>
              <div className="mt-6 max-w-[54ch] space-y-5 text-[19px] leading-relaxed">
                <p>Legacy Homes &amp; ADUs is Jack Helmkamp&rsquo;s company. Until now the work has come by word of mouth, one neighbor telling another.</p>
                <p>That&rsquo;s a good way to find a builder. If nobody has told you about Jack yet, tell him about your place and see what he thinks.</p>
              </div>
              <a href="#ask" className="lh-btn mt-8">Ask Jack about your place</a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="lh-wide text-[38px] font-extrabold leading-[1.02] sm:text-[58px]">Before you ask</h2>
            <dl className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <dt className="text-[22px] font-bold leading-snug">{f.q}</dt>
                  <dd className="mt-2 max-w-[58ch] text-[17px] leading-relaxed opacity-80">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Ask */}
        <section id="ask" className="lh-dark scroll-mt-16 bg-[var(--lh-fir)] py-20 text-white sm:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
            <div>
              <h2 className="lh-wide text-[42px] font-extrabold leading-[1] sm:text-[64px]">Tell Jack about your place.</h2>
              <p className="mt-6 max-w-[42ch] text-[19px] leading-relaxed">
                Who it&rsquo;s for and where it is will do. A couple of photos of the yard help, taken from the back door and from the far corner.
              </p>
            </div>
            <AskForm />
          </div>
        </section>

        {/* Draft-only notes for Jack */}
        <section id="for-jack" className="scroll-mt-16 bg-[var(--lh-tape)] py-16 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
            <div>
              <h2 className="lh-wide text-[34px] font-extrabold leading-[1.05] sm:text-[48px]">Jack, this part is just for you.</h2>
              <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed">
                It comes off before launch. Send Ben these and the samples get swapped for the real thing. Change any wording you don&rsquo;t like.
              </p>
              <a href={`${BASE}/scorecard`} className="lh-btn-line mt-7">See how it stacks up locally</a>
            </div>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {NEEDED.map((n) => (
                <li key={n} className="border-t-2 border-[var(--lh-ink)] py-4 text-[18px] font-semibold leading-snug">{n}</li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="lh-dark bg-[var(--lh-ink)] py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
          <p className="flex items-center gap-3 text-[17px] font-bold"><Mark className="h-8 w-auto" /> {BUSINESS.name}</p>
          <a href="https://bluejayportfolio.com" className="inline-flex items-center gap-2 text-[16px] text-white/80 hover:text-white"><BluejayLogo size={18} /> Website by BlueJays</a>
        </div>
      </footer>
    </SizeProvider>
  );
}
