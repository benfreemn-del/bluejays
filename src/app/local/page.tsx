/**
 * /local: landing page for BlueJays' local ads (Meta + Google).
 * Offer: Ben builds your new site first and sends it over. You only pay if you love it.
 * Every submit lands at the top of Ben's call sheet and emails him to call within 5 minutes.
 */
import LocalForm from "./LocalForm";
import { TRADES } from "@/lib/money-maker/config";

export const metadata = {
  title: "I'll build your website first, Quilcene WA",
  description:
    "Ben Freeman builds websites for Olympic Peninsula businesses. He builds yours first and sends it over. You only pay if you love it.",
};

const trades = [...TRADES.map((t) => ({ key: t.key, label: t.label })), { key: "general", label: "something else" }];

export default function LocalPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-5xl px-5 pt-10 pb-16 grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-start">
        <div>
          <p className="text-sm text-sky-300">Ben Freeman · Quilcene, WA · Olympic Peninsula</p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold leading-tight">
            I&apos;ll build your new website first.
            <span className="block text-sky-300">You only pay if you love it.</span>
          </h1>
          <p className="mt-5 text-lg text-slate-300">
            I&apos;m a local guy who builds websites for businesses around here. Tell me about yours, I&apos;ll build it
            and send it over. If you like it, great. If not, delete it, no hard feelings.
          </p>
          <ul className="mt-6 space-y-3 text-slate-200">
            <li>✓ <b>See it finished before you pay a dime.</b></li>
            <li>✓ <b>One price, $997,</b> including domain registration and hosting setup. No contract.</li>
            <li>✓ <b>Built to get you calls:</b> big call button, your reviews, your work photos, your service area.</li>
            <li>✓ <b>Local.</b> I live in Quilcene. You can call me, and I&apos;ll actually pick up.</li>
            <li>✓ <b>I take trades</b> too, if cash is tight.</li>
          </ul>
          <p className="mt-6 text-sm text-slate-400">
            Sites I&apos;ve built for neighbors: Meyer Electric (Sequim), Elite Hardscapes (Port Angeles), Thrive Church
            (Sequim), Olympic Inspections. See them at{" "}
            <a href="/#work" className="underline hover:text-white">bluejayportfolio.com</a>.
          </p>
        </div>
        <LocalForm trades={trades} />
      </section>
    </main>
  );
}
