/**
 * /dashboard/money/review — Ben sees every business before anyone reaches out.
 * Everyone starts unchecked-for-veto (kept). Ben strikes the ones he doesn't
 * want, then approves the rest. Only approved leads reach the call sheet or
 * get a follow-up email draft.
 */

import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getReviewList } from "@/lib/money-maker/sheet";
import ReviewList from "./ReviewList";

export const dynamic = "force-dynamic";
export const metadata = { title: "Review leads | BlueJays", robots: { index: false, follow: false } };

export default async function ReviewPage() {
  if (!isSupabaseConfigured()) return <main className="p-8 text-white">Supabase not configured.</main>;
  const { pending, approved, vetoed } = await getReviewList();
  const slim = (rows: typeof pending) =>
    rows.map((r) => ({
      id: r.id,
      business_name: r.business_name,
      town: r.town,
      trade: r.trade,
      phone: r.phone,
      email: r.email,
      website: r.website,
      website_state: r.website_state,
      google_rating: r.google_rating,
      review_count: r.review_count,
      audit_id: r.audit_id,
      audit_score: r.audit_score,
      hook: r.hook,
      give_first: r.give_first,
      maps_url: r.maps_url,
      priority: r.priority,
    }));

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-900/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5">
          <Link href="/dashboard/money" className="text-sm text-slate-400 hover:text-white">
            ← Today&apos;s calls
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Who we reach out to</h1>
          <p className="text-sm text-slate-400">
            Nobody gets a call or an email until you approve them here. Tap Veto on anyone you don&apos;t want, then
            approve the rest.
          </p>
        </div>
      </header>
      <ReviewList pending={slim(pending)} approved={slim(approved)} vetoed={slim(vetoed)} />
    </main>
  );
}
