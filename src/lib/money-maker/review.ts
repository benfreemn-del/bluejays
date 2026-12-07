/**
 * Ben's daily review queue: one place to approve or veto every business
 * (money maker) and every vehicle trade pitch (Deal Hunt) before anyone is
 * contacted. Approving never sends anything by itself:
 *  - an approved business lands on Ben's call sheet (he dials),
 *  - an approved pitch is queued; Claude sends it only after Ben says so in chat.
 */

import { supabase } from "@/lib/supabase";

export type BusinessCard = {
  kind: "business";
  id: string;
  title: string;
  subtitle: string;
  rating: number | null;
  reviews: number | null;
  siteState: string;
  hook: string | null;
  giveFirst: string | null;
  opener: string | null;
  hasEmail: boolean;
  links: { label: string; href: string }[];
  status: string; // pending | approved | vetoed
  decidedAt: string | null;
  priority: number;
};

export type VehicleCard = {
  kind: "vehicle";
  id: string;
  title: string;
  price: number | null;
  place: string | null;
  driveMin: number | null;
  source: string | null;
  vehicleKind: string | null;
  why: string | null;
  pitch: string | null;
  url: string | null;
  status: string; // pending | approved | held | vetoed | sent ...
  decidedAt: string | null;
};

export type ReviewCard = BusinessCard | VehicleCard;

const SITE: Record<string, string> = {
  none: "No website",
  facebook: "Facebook only",
  broken: "Site down",
  weak: "Weak site",
  ok: "Decent site",
  unknown: "Site ?",
};

export async function getReviewData() {
  const [{ data: biz }, { data: veh }] = await Promise.all([
    supabase
      .from("money_maker_leads")
      .select(
        "id,business_name,trade,town,google_rating,review_count,website,website_state,maps_url,audit_id,hook,give_first,opener,email,review,reviewed_at,priority",
      )
      .eq("stage", "ready")
      .order("priority", { ascending: false })
      .limit(500),
    supabase.from("deal_hunt_pitches").select("*").order("created_at", { ascending: false }).limit(300),
  ]);

  const businesses: BusinessCard[] = (biz || []).map((r) => {
    const links: { label: string; href: string }[] = [];
    if (r.website) links.push({ label: "Their site", href: r.website as string });
    if (r.maps_url) links.push({ label: "Google listing", href: r.maps_url as string });
    if (r.audit_id) links.push({ label: "Audit they'd see", href: `/audit/${r.audit_id}` });
    return {
      kind: "business",
      id: r.id as string,
      title: r.business_name as string,
      subtitle: `${String(r.trade).replace(/-/g, " ")} · ${r.town}`,
      rating: r.google_rating as number | null,
      reviews: r.review_count as number | null,
      siteState: SITE[r.website_state as string] || (r.website_state as string),
      hook: r.hook as string | null,
      giveFirst: r.give_first as string | null,
      opener: r.opener as string | null,
      hasEmail: !!r.email,
      links,
      status: (r.review as string) || "pending",
      decidedAt: r.reviewed_at as string | null,
      priority: r.priority as number,
    };
  });

  const vehicles: VehicleCard[] = (veh || []).map((r) => ({
    kind: "vehicle",
    id: r.key as string,
    title: r.title as string,
    price: r.price as number | null,
    place: r.place as string | null,
    driveMin: r.drive_min as number | null,
    source: r.source as string | null,
    vehicleKind: r.kind as string | null,
    why: r.why as string | null,
    pitch: r.pitch as string | null,
    url: r.url as string | null,
    status: r.status as string,
    decidedAt: r.decided_at as string | null,
  }));

  return { businesses, vehicles };
}

export const BUSINESS_DECISIONS = ["approved", "vetoed", "pending"] as const;
export const VEHICLE_DECISIONS = ["approved", "held", "vetoed", "pending"] as const;

export async function decide(input: { kind: "business" | "vehicle"; id: string; decision: string; pitch?: string }) {
  const now = new Date().toISOString();
  if (input.kind === "business") {
    if (!(BUSINESS_DECISIONS as readonly string[]).includes(input.decision)) throw new Error("Bad decision");
    const { error } = await supabase
      .from("money_maker_leads")
      .update({ review: input.decision, reviewed_at: input.decision === "pending" ? null : now, updated_at: now })
      .eq("id", input.id);
    if (error) throw error;
    return;
  }
  if (!(VEHICLE_DECISIONS as readonly string[]).includes(input.decision)) throw new Error("Bad decision");
  const patch: Record<string, unknown> = {
    status: input.decision,
    decided_at: input.decision === "pending" ? null : now,
    updated_at: now,
  };
  if (typeof input.pitch === "string" && input.pitch.trim()) patch.pitch = input.pitch.trim().slice(0, 1500);
  // Never touch a pitch that already went out.
  const { error } = await supabase
    .from("deal_hunt_pitches")
    .update(patch)
    .eq("key", input.id)
    .in("status", ["pending", "approved", "held", "vetoed"]);
  if (error) throw error;
}
