/**
 * The "note from Ben" version of a site audit, used for money-maker leads
 * (businesses Ben called himself, not ones that filled out the audit form).
 *
 * Deliberately the opposite of agency audits: no dollar-leak claims, no
 * scare badges, no upsell widgets. A neighbor's plain-English list of what
 * he'd fix and why, his face, his number, his prices, and an easy out.
 */

import Link from "next/link";
import type { AuditContent, AuditFinding } from "@/lib/site-audit";
import { SERVICES, BUNDLE, CONTACT_EMAIL } from "@/components/home/offer";

const RANK = { critical: 0, high: 1, medium: 2, low: 3 } as const;

function plain(s: string | undefined): string {
  return (s || "").replace(/\s*[—–]\s*/g, ", ").replace(/,\s*,/g, ",").trim();
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/$/, "");
}

export default function NeighborAudit({
  businessName,
  targetUrl,
  content,
  benPhone,
  generatedAt,
}: {
  businessName: string;
  targetUrl: string;
  content: AuditContent;
  benPhone: string;
  generatedAt: string | null;
}) {
  const findings: AuditFinding[] = [
    ...(content.heroAnalysis?.findings || []),
    ...(content.copyAndPositioning?.findings || []),
    ...(content.trustAndSocialProof?.findings || []),
    ...(content.mobileAndUx?.findings || []),
    ...(content.technicalAndSeo?.findings || []),
  ]
    .filter((f) => f && f.title)
    .filter((f, i, all) => all.findIndex((g) => plain(g.title).toLowerCase() === plain(f.title).toLowerCase()) === i)
    .sort((a, b) => RANK[a.severity] - RANK[b.severity])
    .slice(0, 6);

  const date = generatedAt
    ? new Date(generatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "";
  const tel = benPhone.replace(/[^\d+]/g, "");

  return (
    <main className="min-h-screen bg-[#f6f3ee] text-[#1d2433]">
      <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        <header className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/ben.webp" alt="Ben Freeman" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
          <div>
            <div className="text-sm text-[#5b6475]">A note from Ben Freeman · BlueJays · Quilcene, WA</div>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">For {businessName}</h1>
          </div>
        </header>

        <section className="mt-8 space-y-4 text-[17px] leading-relaxed">
          <p>Hi,</p>
          <p>
            I looked through <strong>{prettyUrl(targetUrl)}</strong>
            {date ? ` on ${date}` : ""}{" "}
            and wrote down what I&apos;d fix, in plain English, most important first. It&apos;s
            yours to keep, whether or not we ever work together. Plenty of it you can do yourself.
          </p>
        </section>

        <section className="mt-8 space-y-4">
          {findings.map((f, i) => (
            <article key={i} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <div className="text-xs font-semibold uppercase tracking-wide text-[#2f6fd6]">Fix {i + 1}</div>
              <h2 className="mt-1 text-lg font-semibold">{plain(f.title)}</h2>
              {f.observation ? (
                <p className="mt-2 text-[15px] text-[#3a4252]">
                  <span className="font-semibold">What I saw: </span>
                  {plain(f.observation)}
                </p>
              ) : null}
              {f.recommendation ? (
                <p className="mt-2 text-[15px] text-[#3a4252]">
                  <span className="font-semibold">What I&apos;d do: </span>
                  {plain(f.recommendation)}
                </p>
              ) : null}
            </article>
          ))}
        </section>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h2 className="text-xl font-bold">If you&apos;d rather I just handle it</h2>
          <p className="mt-2 text-[15px] text-[#3a4252]">
            Flat prices, no contracts. For a website, you see it finished before you pay anything. I also take trades.
          </p>
          <ul className="mt-4 divide-y divide-black/5">
            {SERVICES.map((s) => (
              <li key={s.id} className="flex items-baseline justify-between gap-4 py-3">
                <div>
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-sm text-[#5b6475]">{s.priceNote}</div>
                </div>
                <div className="text-lg font-bold">{s.price}</div>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-4 py-3">
              <div>
                <div className="font-semibold">All three ({BUNDLE.name})</div>
                <div className="text-sm text-[#5b6475]">
                  {BUNDLE.priceNote}, {BUNDLE.separately} separately
                </div>
              </div>
              <div className="text-lg font-bold">{BUNDLE.price}</div>
            </li>
          </ul>
        </section>

        <section className="mt-10 text-[17px] leading-relaxed">
          <p>
            Questions about any of it, call or text me. I&apos;m a real person up the road in Quilcene, and I&apos;ll
            answer. If you fix these yourself, I&apos;d honestly love to see it.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {tel ? (
              <a href={`tel:${tel}`} className="rounded-full bg-[#2f6fd6] px-5 py-3 font-semibold text-white hover:bg-[#2559ad]">
                Call or text Ben · {benPhone}
              </a>
            ) : null}
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${businessName} website notes`)}`}
              className="rounded-full bg-white px-5 py-3 font-semibold ring-1 ring-black/10 hover:bg-[#eef2f8]"
            >
              Email me
            </a>
          </div>
          <p className="mt-8">Ben</p>
          <p className="mt-10 text-sm text-[#5b6475]">
            BlueJays · business licensing, logos and websites · Quilcene, WA ·{" "}
            <Link href="/" className="underline">
              bluejayportfolio.com
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
