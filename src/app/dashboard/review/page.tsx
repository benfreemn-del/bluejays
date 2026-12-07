/**
 * /dashboard/review — Ben's one daily stop. Every business (money maker) and
 * every vehicle trade pitch (Deal Hunt) waits here for approve / veto before
 * anyone is contacted.
 */

import { isSupabaseConfigured } from "@/lib/supabase";
import { getReviewData } from "@/lib/money-maker/review";
import ReviewDeck from "./ReviewDeck";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily review | BlueJays", robots: { index: false, follow: false } };

export default async function DailyReviewPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!isSupabaseConfigured()) return <main className="p-8 text-white">Supabase not configured.</main>;
  const [{ businesses, vehicles, replies }, sp] = await Promise.all([getReviewData(), searchParams]);
  return <ReviewDeck
      businesses={businesses}
      vehicles={vehicles}
      replies={replies}
      initialTab={sp.tab === "vehicles" ? "vehicles" : sp.tab === "replies" ? "replies" : "businesses"}
    />;
}
