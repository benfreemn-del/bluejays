/**
 * The daily call sheet + outcome logging for the money maker.
 */

import { supabase } from "@/lib/supabase";
import { logTouch, type TouchOutcome } from "@/lib/prospect-touches";
import { updateProspect } from "@/lib/store";
import { createOutboxDraft } from "@/lib/outbox";
import { DAILY, BEN } from "./config";
import type { LeadRow } from "./pipeline";

export const OUTCOMES = {
  no_answer: { label: "No answer", status: "retry" },
  left_voicemail: { label: "Left voicemail", status: "retry" },
  callback: { label: "Call back", status: "callback" },
  interested: { label: "Interested", status: "interested" },
  booked: { label: "Booked a meeting", status: "booked" },
  won: { label: "Won", status: "won" },
  not_now: { label: "Not now", status: "not_now" },
  dnc: { label: "Do not call", status: "dnc" },
  bad_number: { label: "Bad number", status: "bad_number" },
} as const;
export type OutcomeKey = keyof typeof OUTCOMES;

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

/** Days from now at 9 AM Pacific, skipping weekends. */
function businessDaysOut(days: number, hourPt = 9): string {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) left--;
  }
  d.setHours(hourPt, 0, 0, 0);
  const offset = Date.now() - new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })).getTime();
  return new Date(d.getTime() + offset).toISOString();
}

export async function getCallSheet(limit = DAILY.callSheetSize) {
  const due = endOfTodayPacific();
  const { data } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("stage", "ready")
    // Ben's gate: nobody is called or emailed until he approved them on /dashboard/money/review.
    .eq("review", "approved")
    // Leads handed to a partner (David etc.) live on their sheet, not Ben's.
    .is("assigned_partner_id", null)
    .in("status", ACTIVE)
    .or(`next_call_at.is.null,next_call_at.lte.${due}`)
    .order("priority", { ascending: false })
    .limit(300);
  const rows = (data || []) as LeadRow[];
  // Promised callbacks and warm leads first, then never-called by priority, then retries.
  // Ad leads who just asked for a site go above everything (call within 5 minutes).
  const hot = (r: LeadRow) => r.facts?.source === "ad" && r.attempts === 0;
  const rank = (r: LeadRow) =>
    hot(r) ? -1 : r.status === "callback" || r.status === "interested" ? 0 : r.status === "new" ? 1 : 2;
  rows.sort((a, b) => rank(a) - rank(b) || b.priority - a.priority);
  return rows.slice(0, limit).map(fillScripts);
}

export async function getStats() {
  const since = startOfTodayPacific();
  const { data } = await supabase.from("money_maker_leads").select("stage,status,last_called_at,call_log,review");
  const rows = (data || []) as (Pick<LeadRow, "stage" | "status" | "last_called_at" | "call_log"> & { review: string })[];
  let callsToday = 0;
  let talkedToday = 0;
  for (const r of rows) {
    for (const c of r.call_log || []) {
      if (String(c.at) >= since) {
        callsToday++;
        if (!["no_answer", "left_voicemail", "bad_number"].includes(String(c.outcome))) talkedToday++;
      }
    }
  }
  const count = (fn: (r: (typeof rows)[number]) => boolean) => rows.filter(fn).length;
  return {
    callsToday,
    talkedToday,
    total: rows.length,
    building: count((r) => r.stage !== "ready"),
    ready: count((r) => r.stage === "ready" && r.status === "new" && r.review === "approved"),
    toReview: count((r) => r.stage === "ready" && r.review === "pending"),
    interested: count((r) => r.status === "interested" || r.status === "callback"),
    booked: count((r) => r.status === "booked"),
    won: count((r) => r.status === "won"),
  };
}

/** Fill {{BEN_PHONE}} / {{AUDIT_LINK}} in the spoken scripts too. */
export function fillScripts<T extends { opener: string | null; voicemail: string | null; give_first: string | null; audit_id: string | null }>(lead: T): T {
  const phone = BEN.phone || "my cell";
  const link = lead.audit_id ? `bluejayportfolio.com/audit/${lead.audit_id}` : "";
  const fill = (v: string | null) => (v ? v.replace(/{{BEN_PHONE}}/g, phone).replace(/{{AUDIT_LINK}}/g, link) : v);
  return { ...lead, opener: fill(lead.opener), voicemail: fill(lead.voicemail), give_first: fill(lead.give_first) };
}

export function fillEmail(lead: LeadRow, base = "https://bluejayportfolio.com") {
  const auditLink = lead.audit_id ? `${base}/audit/${lead.audit_id}` : "";
  const body = (lead.email_body || "")
    .replace(/\{\{AUDIT_LINK\}\}/g, auditLink)
    .replace(/\{\{BEN_PHONE\}\}/g, BEN.phone || "(my cell)");
  // CAN-SPAM: every commercial email carries a postal address and a way to opt out.
  const footer = `\n\n--\nBen Freeman, BlueJays · ${BEN.mailingAddress}\nIf you'd rather not hear from me, reply "stop" and I won't write again.`;
  return { subject: lead.email_subject || `${lead.business_name}`, body: body.trimEnd() + footer };
}

export async function getReviewList() {
  const { data } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("stage", "ready")
    .order("priority", { ascending: false })
    .limit(500);
  const rows = (data || []) as (LeadRow & { review: string })[];
  return {
    pending: rows.filter((r) => r.review === "pending"),
    approved: rows.filter((r) => r.review === "approved"),
    vetoed: rows.filter((r) => r.review === "vetoed"),
  };
}

export async function setReview(ids: string[], review: "approved" | "vetoed" | "pending") {
  if (!ids.length) return 0;
  const { error } = await supabase
    .from("money_maker_leads")
    .update({ review, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
    .in("id", ids);
  if (error) throw error;
  return ids.length;
}

export async function recordOutcome(input: {
  leadId: string;
  outcome: OutcomeKey;
  note?: string;
  callbackAt?: string;
  /** Who made the call. Defaults to Ben; partner calls pass their code. */
  by?: string;
}) {
  const { data: lead } = await supabase.from("money_maker_leads").select("*").eq("id", input.leadId).maybeSingle();
  if (!lead) throw new Error("Lead not found");
  const l = lead as LeadRow;
  const o = OUTCOMES[input.outcome];
  if (!o) throw new Error("Unknown outcome");

  const now = new Date().toISOString();
  const attempts = l.attempts + 1;
  let status: string = o.status;
  let next: string | null = null;

  switch (input.outcome) {
    case "no_answer":
      // Alternate morning and afternoon so we catch them at a different time.
      next = businessDaysOut(1, attempts % 2 ? 15 : 8);
      break;
    case "left_voicemail":
      next = businessDaysOut(2, attempts % 2 ? 15 : 8);
      break;
    case "callback":
      next = input.callbackAt ? new Date(input.callbackAt).toISOString() : businessDaysOut(2);
      break;
    case "interested":
      next = input.callbackAt ? new Date(input.callbackAt).toISOString() : businessDaysOut(1);
      break;
    case "not_now":
      next = businessDaysOut(65); // check back in about three months
      break;
    default:
      next = null;
  }
  if (status === "retry" && attempts >= DAILY.maxAttempts) status = "no_answer_out";

  const entry = { at: now, outcome: input.outcome, note: input.note?.slice(0, 500) || null, by: input.by || "ben" };
  await supabase
    .from("money_maker_leads")
    .update({
      status,
      attempts,
      last_outcome: input.outcome,
      last_called_at: now,
      next_call_at: next,
      call_log: [...(l.call_log || []), entry],
      updated_at: now,
    })
    .eq("id", l.id);

  if (input.outcome === "won") {
    // Ad leads report the sale back to Meta (no-op for everyone else).
    const { reportPurchase } = await import("./inbound");
    await reportPurchase(l.id).catch(() => false);
  }

  const touchOutcome: Record<OutcomeKey, TouchOutcome> = {
    no_answer: "no_answer",
    left_voicemail: "left_voicemail",
    callback: "connected",
    interested: "connected",
    booked: "meeting_booked",
    won: "connected",
    not_now: "declined",
    dnc: "declined",
    bad_number: "no_answer",
  };
  await logTouch({
    prospectId: l.prospect_id,
    kind: input.outcome === "left_voicemail" ? "voicemail" : "call",
    outcome: touchOutcome[input.outcome],
    notes: [o.label, input.note].filter(Boolean).join(": "),
    by_user: input.by || "ben",
    next_touch_kind: next ? "call" : undefined,
    next_touch_at: next || undefined,
  }).catch(() => null);

  if (input.outcome === "dnc") {
    await updateProspect(l.prospect_id, { status: "unsubscribed" }).catch(() => null);
  }

  // After two unanswered tries, queue the personal follow-up email for Ben to approve.
  let draftId: string | null = l.email_draft_id;
  if (
    !draftId &&
    // Follow-up emails go out in Ben's name, so only for Ben's own calls.
    !input.by &&
    (l as LeadRow & { review?: string }).review === "approved" &&
    l.email &&
    l.email_body &&
    (input.outcome === "no_answer" || input.outcome === "left_voicemail") &&
    attempts >= 2
  ) {
    const { subject, body } = fillEmail(l);
    const draft = await createOutboxDraft({
      prospectId: l.prospect_id,
      channel: "email",
      subject,
      body,
      reasoning: `Money maker: ${attempts} call attempts, no live answer. Personal follow-up with the free audit.`,
      toneNotes: "Ben's voice, local, one specific observation, easy out.",
    });
    draftId = draft?.id || null;
    if (draftId) await supabase.from("money_maker_leads").update({ email_draft_id: draftId }).eq("id", l.id);
  }

  return { status, next, draftId };
}
