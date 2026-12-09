/**
 * Split partners (David, 2026-12-08).
 *
 * Ben hands a partner a batch of money-maker leads he already approved.
 * The partner calls them from /partners/calls, logs every call, and taps
 * YES when a business wants a site. That creates a partner_deals row and
 * emails Ben right away. The partner's share is owed only after the
 * client pays (payout_status not_due -> owed -> paid).
 */

import { supabase } from "@/lib/supabase";
import { sendOwnerEmail } from "@/lib/alerts";
import type { Partner } from "@/lib/partners";
import type { LeadRow } from "./pipeline";
import { BEN } from "./config";
import { recordOutcome, type OutcomeKey } from "./sheet";
import { reportPurchase } from "./inbound";

export type SplitPartner = Partner & {
  split_pct?: number | null;
  recurring_pct?: number | null;
  recurring_months?: number | null;
};

export type PartnerDeal = {
  id: string;
  partner_id: string;
  lead_id: string | null;
  prospect_id: string | null;
  business_name: string;
  contact_name: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  wants: string[];
  notes: string | null;
  needed_by: string | null;
  status: "yes" | "building" | "preview" | "paid" | "lost";
  price_cents: number | null;
  monthly_cents: number | null;
  split_pct: number;
  recurring_pct: number | null;
  partner_share_cents: number | null;
  payout_status: "not_due" | "owed" | "paid";
  paid_at: string | null;
  payout_at: string | null;
  payout_note: string | null;
  created_at: string;
  updated_at: string;
};

/** Monthly care plan (hosting + small updates). Ben approved $29/mo on 2026-12-08. */
export const CARE_PLAN = { price: "$29/mo", note: "hosting, security and small updates each month" };

export const WANTS = [
  { key: "website", label: "Website" },
  { key: "logo", label: "Logo" },
  { key: "license", label: "Business license / LLC" },
  { key: "monthly", label: "Monthly care plan" },
] as const;

export function isSplitPartner(p: Partner | null | undefined): p is SplitPartner {
  return !!p && typeof (p as SplitPartner).split_pct === "number";
}

const ACTIVE = ["new", "retry", "callback", "interested"];

function endOfTodayPacific(): string {
  const now = new Date();
  const pt = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  const offset = now.getTime() - pt.getTime();
  pt.setHours(23, 59, 59, 999);
  return new Date(pt.getTime() + offset).toISOString();
}

function startOfTodayPacific(): string {
  const now = new Date();
  const pt = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  const offset = now.getTime() - pt.getTime();
  pt.setHours(0, 0, 0, 0);
  return new Date(pt.getTime() + offset).toISOString();
}

/**
 * The scripts are written in Ben's voice ("This is Ben Freeman. I'm over
 * in Quilcene..."). Rewrite them so the partner introduces himself and
 * says he works with Ben. Callbacks go to the partner's own phone.
 */
export function partnerizeScript(text: string | null, partner: SplitPartner): string | null {
  if (!text) return text;
  const first = (partner.name || "").trim().split(/\s+/)[0] || "a friend of Ben's";
  const phone = partner.phone || BEN.phone || "my cell";
  return text
    .replace(/[Tt]his is Ben Freeman, (a local web guy|calling from) (in )?Quilcene/g, (m) =>
      `${m[0]}his is ${first} with BlueJays, a local web shop in Quilcene`,
    )
    .replace(/[Tt]his is Ben Freeman\./g, (m) => `${m[0]}his is ${first}. I work with Ben Freeman at BlueJays, a local web shop in Quilcene.`)
    .replace(/[Tt]his is Ben Freeman\b/g, (m) => `${m[0]}his is ${first} with BlueJays`)
    .replace(/I'm (over )?in Quilcene and I help local businesses with (their )?websites\.\s*/g, "We help local businesses with their websites. ")
    .replace(/I'm (over )?in Quilcene,? and /g, "")
    // "I'm a neighbor over in Quilcene." is Ben's line, not the partner's.
    .replace(/I'm (a neighbor|a local|local)[^.?!]*?Quilcene[.,]?\s*/g, "")
    .replace(/, a neighbor (over )?in Quilcene/g, ", a local web shop over in Quilcene")
    .replace(/\bI wrote up\b/g, "we wrote up")
    .replace(/\bBen Freeman\b(?! at BlueJays)/g, first)
    .replace(/{{BEN_PHONE}}/g, phone)
    .replace(/{{AUDIT_LINK}}/g, "");
}

export function partnerizeLead(lead: LeadRow, partner: SplitPartner): LeadRow {
  const link = lead.audit_id ? `bluejayportfolio.com/audit/${lead.audit_id}` : "";
  const fill = (v: string | null) => partnerizeScript(v ? v.replace(/{{AUDIT_LINK}}/g, link) : v, partner);
  return {
    ...lead,
    opener: fill(lead.opener),
    voicemail: fill(lead.voicemail),
    give_first: fill(lead.give_first)?.replace(/\bhim\b/g, "us") ?? null,
  };
}

/** Leads due today for this partner: promised callbacks first, then fresh, then retries. */
export async function getPartnerSheet(partner: SplitPartner, limit = 40) {
  const due = endOfTodayPacific();
  const { data } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("assigned_partner_id", partner.id)
    .eq("stage", "ready")
    .eq("review", "approved")
    .in("status", ACTIVE)
    .or(`next_call_at.is.null,next_call_at.lte.${due}`)
    .order("priority", { ascending: false })
    .limit(200);
  const rows = (data || []) as LeadRow[];
  const rank = (r: LeadRow) => (r.status === "callback" || r.status === "interested" ? 0 : r.status === "new" ? 1 : 2);
  rows.sort((a, b) => rank(a) - rank(b) || b.priority - a.priority);
  return rows.slice(0, limit).map((l) => partnerizeLead(l, partner));
}

/** Callbacks the partner promised for later days, so they can see what's coming. */
export async function getUpcomingCallbacks(partnerId: string) {
  const due = endOfTodayPacific();
  const { data } = await supabase
    .from("money_maker_leads")
    .select("id,business_name,town,next_call_at,status")
    .eq("assigned_partner_id", partnerId)
    .in("status", ["callback", "interested"])
    .gt("next_call_at", due)
    .order("next_call_at", { ascending: true })
    .limit(20);
  return (data || []) as Array<Pick<LeadRow, "id" | "business_name" | "town" | "next_call_at" | "status">>;
}

export async function getPartnerStats(partnerId: string) {
  const since = startOfTodayPacific();
  const [{ data: leads }, { data: deals }] = await Promise.all([
    supabase.from("money_maker_leads").select("status,call_log").eq("assigned_partner_id", partnerId),
    supabase.from("partner_deals").select("status,partner_share_cents,payout_status,price_cents,split_pct").eq("partner_id", partnerId),
  ]);
  let callsToday = 0;
  let callsAll = 0;
  let talked = 0;
  for (const r of (leads || []) as Pick<LeadRow, "status" | "call_log">[]) {
    for (const c of r.call_log || []) {
      callsAll++;
      if (String(c.at) >= since) callsToday++;
      if (!["no_answer", "left_voicemail", "bad_number"].includes(String(c.outcome))) talked++;
    }
  }
  const d = (deals || []) as Pick<PartnerDeal, "status" | "partner_share_cents" | "payout_status" | "price_cents" | "split_pct">[];
  const sum = (fn: (x: (typeof d)[number]) => boolean) =>
    d.filter(fn).reduce((acc, x) => acc + (x.partner_share_cents || 0), 0);
  const pendingCents = d
    .filter((x) => x.status !== "paid" && x.status !== "lost")
    .reduce((acc, x) => acc + Math.round(((x.price_cents ?? 100000) * x.split_pct) / 100), 0);
  return {
    assigned: (leads || []).length,
    callsToday,
    callsAll,
    talked,
    yeses: d.filter((x) => x.status !== "lost").length,
    paidDeals: d.filter((x) => x.status === "paid").length,
    pendingCents,
    owedCents: sum((x) => x.payout_status === "owed"),
    paidOutCents: sum((x) => x.payout_status === "paid"),
  };
}

export async function listDeals(partnerId?: string) {
  let q = supabase.from("partner_deals").select("*").order("created_at", { ascending: false }).limit(200);
  if (partnerId) q = q.eq("partner_id", partnerId);
  const { data } = await q;
  return (data || []) as PartnerDeal[];
}

async function loadOwnedLead(partnerId: string, leadId: string): Promise<LeadRow> {
  const { data } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("id", leadId)
    .eq("assigned_partner_id", partnerId)
    .maybeSingle();
  if (!data) throw new Error("That lead isn't on your list.");
  return data as LeadRow;
}

export async function recordPartnerOutcome(
  partner: SplitPartner,
  input: { leadId: string; outcome: OutcomeKey; note?: string; callbackAt?: string },
) {
  await loadOwnedLead(partner.id, input.leadId);
  if (input.outcome === "won" || input.outcome === "booked") {
    throw new Error("Use the YES button so Ben gets the details.");
  }
  return recordOutcome({ ...input, by: partner.code });
}

export async function recordPartnerYes(
  partner: SplitPartner,
  input: {
    leadId: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    wants: string[];
    notes?: string;
    neededBy?: string;
  },
) {
  const lead = await loadOwnedLead(partner.id, input.leadId);
  const wants = input.wants.filter((w) => WANTS.some((x) => x.key === w));
  const clip = (v: string | undefined, n: number) => (v ? v.trim().slice(0, n) || null : null);

  const { data: deal, error } = await supabase
    .from("partner_deals")
    .insert({
      partner_id: partner.id,
      lead_id: lead.id,
      prospect_id: lead.prospect_id,
      business_name: lead.business_name,
      contact_name: clip(input.contactName, 120),
      contact_phone: clip(input.contactPhone, 40),
      contact_email: clip(input.contactEmail, 160),
      wants: wants.length ? wants : ["website"],
      notes: clip(input.notes, 2000),
      needed_by: clip(input.neededBy, 120),
      split_pct: partner.split_pct ?? 50,
      recurring_pct: partner.recurring_pct ?? null,
    })
    .select("*")
    .single();
  if (error || !deal) throw new Error(error?.message || "Could not save the YES");

  await recordOutcome({
    leadId: lead.id,
    outcome: "booked",
    note: `YES via ${partner.name}: ${(deal as PartnerDeal).wants.join(", ")}${input.notes ? `. ${input.notes}` : ""}`,
    by: partner.code,
  });

  const d = deal as PartnerDeal;
  const wantLabels = d.wants.map((w) => WANTS.find((x) => x.key === w)?.label || w).join(", ");
  const lines = [
    `${partner.name} just got a YES.`,
    "",
    `Business: ${lead.business_name} (${lead.trade.replace(/-/g, " ")}, ${lead.town})`,
    `Wants: ${wantLabels}`,
    d.contact_name ? `Contact: ${d.contact_name}` : null,
    d.contact_phone || lead.phone ? `Phone: ${d.contact_phone || lead.phone}` : null,
    d.contact_email || lead.email ? `Email: ${d.contact_email || lead.email}` : null,
    d.needed_by ? `Needs it by: ${d.needed_by}` : null,
    d.notes ? `\nWhat they said:\n${d.notes}` : null,
    lead.website ? `\nCurrent site: ${lead.website}` : null,
    lead.audit_id ? `Audit: https://bluejayportfolio.com/audit/${lead.audit_id}` : null,
    lead.hook ? `What we noticed: ${lead.hook}` : null,
    "",
    `Split: ${d.split_pct}% to ${partner.name.split(/\s+/)[0]} once the client pays.`,
    "Deals page: https://bluejayportfolio.com/dashboard/money/partners",
    "",
    "Next: tell Claude \"start the build for " + lead.business_name + "\" and review the preview tonight.",
  ].filter((x) => x !== null);

  await sendOwnerEmail({
    subject: `YES from ${partner.name.split(/\s+/)[0]}: ${lead.business_name} wants ${wantLabels.toLowerCase()}`,
    body: lines.join("\n"),
    prospectId: lead.prospect_id,
  }).catch(() => false);

  return d;
}

// ── admin (Ben) ─────────────────────────────────────────────────────

export async function listSplitPartners() {
  const { data } = await supabase
    .from("partners")
    .select("*")
    .not("split_pct", "is", null)
    .order("created_at", { ascending: true });
  return (data || []) as SplitPartner[];
}

/** Fresh approved leads nobody has called or claimed yet. */
export async function countUnassignedFresh() {
  const { count } = await supabase
    .from("money_maker_leads")
    .select("id", { count: "exact", head: true })
    .eq("stage", "ready")
    .eq("review", "approved")
    .eq("status", "new")
    .eq("attempts", 0)
    .is("assigned_partner_id", null);
  return count || 0;
}

export async function assignLeads(partnerId: string, count: number) {
  const n = Math.max(1, Math.min(100, Math.floor(count)));
  const { data } = await supabase
    .from("money_maker_leads")
    .select("id")
    .eq("stage", "ready")
    .eq("review", "approved")
    .eq("status", "new")
    .eq("attempts", 0)
    .is("assigned_partner_id", null)
    .order("priority", { ascending: false })
    .limit(n);
  const ids = (data || []).map((r) => (r as { id: string }).id);
  if (!ids.length) return 0;
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("money_maker_leads")
    .update({ assigned_partner_id: partnerId, assigned_at: now, updated_at: now })
    .in("id", ids)
    .is("assigned_partner_id", null);
  if (error) throw error;
  return ids.length;
}

/** Take back the leads a partner hasn't touched yet. */
export async function unassignUntouched(partnerId: string) {
  const { data, error } = await supabase
    .from("money_maker_leads")
    .update({ assigned_partner_id: null, assigned_at: null, updated_at: new Date().toISOString() })
    .eq("assigned_partner_id", partnerId)
    .eq("attempts", 0)
    .select("id");
  if (error) throw error;
  return (data || []).length;
}

export async function updateDeal(
  id: string,
  patch: {
    status?: PartnerDeal["status"];
    priceDollars?: number | null;
    monthlyDollars?: number | null;
    payout?: "paid" | "owed";
    payoutNote?: string;
  },
) {
  const { data: row } = await supabase.from("partner_deals").select("*").eq("id", id).maybeSingle();
  if (!row) throw new Error("Deal not found");
  const d = row as PartnerDeal;
  const now = new Date().toISOString();
  const upd: Record<string, unknown> = { updated_at: now };

  if (patch.priceDollars !== undefined) upd.price_cents = patch.priceDollars == null ? null : Math.round(patch.priceDollars * 100);
  if (patch.monthlyDollars !== undefined) upd.monthly_cents = patch.monthlyDollars == null ? null : Math.round(patch.monthlyDollars * 100);
  const price = (upd.price_cents as number | null | undefined) ?? d.price_cents;

  if (patch.status) {
    upd.status = patch.status;
    if (patch.status === "paid") {
      if (!price) throw new Error("Set the price before marking it paid.");
      upd.paid_at = d.paid_at || now;
      upd.partner_share_cents = Math.round((price * d.split_pct) / 100);
      if (d.payout_status === "not_due") upd.payout_status = "owed";
    } else if (d.status === "paid") {
      // Moving off paid (refund, mistake): nothing is owed unless already paid out.
      if (d.payout_status !== "paid") {
        upd.payout_status = "not_due";
        upd.partner_share_cents = null;
      }
    }
  } else if (patch.priceDollars !== undefined && d.status === "paid" && price) {
    upd.partner_share_cents = Math.round((price * d.split_pct) / 100);
  }

  if (patch.payout === "paid") {
    if ((upd.status ?? d.status) !== "paid") throw new Error("The client has to pay first.");
    upd.payout_status = "paid";
    upd.payout_at = now;
  } else if (patch.payout === "owed" && d.payout_status === "paid") {
    upd.payout_status = "owed";
    upd.payout_at = null;
  }
  if (patch.payoutNote !== undefined) upd.payout_note = patch.payoutNote.slice(0, 300) || null;

  const { error } = await supabase.from("partner_deals").update(upd).eq("id", id);
  if (error) throw error;

  if (patch.status === "paid" && d.lead_id) {
    await supabase.from("money_maker_leads").update({ status: "won", updated_at: now }).eq("id", d.lead_id);
    // If it came from an ad, tell Meta a real buyer converted.
    const price = upd.price_cents as number | undefined;
    await reportPurchase(d.lead_id, price ? price / 100 : d.price_cents ? d.price_cents / 100 : undefined).catch(() => false);
  }
  return true;
}
