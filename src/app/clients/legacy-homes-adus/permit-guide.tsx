"use client";

import { useState } from "react";
import { COUNTY_URL } from "./data";

/** Plan and fee facts come from the county's ADU page, read 2026-12-16. */
const PLACES = [
  {
    key: "city",
    label: "In a city",
    sub: "Bainbridge Island, Bremerton, Port Orchard or Poulsbo",
    head: "The permit-ready plans are free here.",
    points: [
      "They stay free as long as you build them without modifying the plan.",
      "You still choose the siding, roof, colors, doors, windows and lighting.",
      "Your city runs the permit, so ask the city for its fees.",
    ],
  },
  {
    key: "urban",
    label: "Outside city limits, in an urban area",
    sub: "Parts of Kingston and Silverdale, for example",
    head: "The permit-ready plans are free here too.",
    points: [
      "They stay free as long as you build them without modifying the plan.",
      "County permit fees run roughly $4,700 to $5,800 for 480 to 800 sq ft.",
      "Other fees can apply depending on the site, so get the full number before you commit.",
    ],
  },
  {
    key: "rural",
    label: "On rural land",
    sub: "Acreage, usually on a well or septic",
    head: "You can apply. It takes one more step.",
    points: [
      "Rural zoning needs a Conditional Use Permit as well as the building permit.",
      "Plan on a $1,000 design fee for the permit-ready plans, plus the Conditional Use fees.",
      "Dig out your septic and well records before the site visit.",
    ],
  },
  {
    key: "unsure",
    label: "I'm not sure",
    sub: "Your mailing address won't tell you",
    head: "Send the address. That's enough to start.",
    points: [
      "Zoning belongs to the parcel, and the county can look it up.",
      "Find out which rules apply before you spend money on plans.",
      "Outside Kitsap County the rules are different, so start with your own county.",
    ],
  },
] as const;

export default function PermitGuide() {
  const [k, setK] = useState<(typeof PLACES)[number]["key"]>("city");
  const p = PLACES.find((x) => x.key === k)!;
  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <div className="flex flex-col border-t-2 border-[var(--lh-ink)]" role="group" aria-label="Where is the property?">
        {PLACES.map((x) => (
          <button key={x.key} type="button" aria-pressed={x.key === k} onClick={() => setK(x.key)} className="lh-place">
            <span className="block text-[20px] font-bold leading-tight">{x.label}</span>
            <span className="mt-1 block text-[16px] opacity-80">{x.sub}</span>
          </button>
        ))}
      </div>
      <div className="lg:min-h-[400px]">
        <div aria-live="polite">
          <h3 className="lh-wide text-[30px] font-extrabold leading-[1.08] sm:text-[40px]">{p.head}</h3>
          <ul className="mt-7 space-y-4">
            {p.points.map((t) => (
              <li key={t} className="lh-check text-[18px] leading-relaxed">{t}</li>
            ))}
          </ul>
        </div>
        <p className="mt-8 text-[16px] leading-relaxed opacity-80">
          Plan and fee details are from <a href={COUNTY_URL} target="_blank" rel="noopener noreferrer" className="lh-link">Kitsap County&rsquo;s ADU page</a>, checked December 2026. They change, so confirm before you plan around them.
        </p>
      </div>
    </div>
  );
}
