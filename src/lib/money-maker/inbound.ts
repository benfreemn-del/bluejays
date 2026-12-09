/**
 * Ad leads (Ben 2026-12-08: "bring back the free-audit ads, but better").
 *
 * Someone taps the local ad -> /local form -> createAdLead():
 *   1. prospect row tagged with the real source (meta-local / google-local / local-landing)
 *   2. money_maker_leads row, already approved, status callback, due NOW,
 *      so it sits at the very top of Ben's call sheet ("HOT")
 *   3. instant email to Ben with a tap-to-call number
 *   4. Meta Conversions API "Lead" (deduped with the browser pixel)
 * When the client later pays, reportPurchase() sends "Purchase" to Meta so the
 * ads learn to find buyers, not just form-fillers.
 */

import { v4 as uuidv4 } from "uuid";
import { supabase } from "@/lib/supabase";
import { sendOwnerEmail } from "@/lib/alerts";
import { fireMetaCapi } from "@/lib/server-conversions";
import { TRADES } from "./config";

export type AdLeadInput = {
  ownerName: string;
  businessName: string;
  trade: string;
  town: string;
  phone: string;
  email?: string;
  website?: string;
  notes?: string;
  utm?: Record<string, string>;
  fbc?: string;
  fbp?: string;
  eventId?: string;
  ip?: string;
  userAgent?: string;
  pageUrl?: string;
};

export function adChannel(utm?: Record<string, string>) {
  const src = (utm?.utm_source || "").toLowerCase();
  if (["facebook", "fb", "meta", "instagram", "ig"].includes(src)) return "meta-local";
  if (src === "google") return "google-local";
  if (src) return `local-${src.replace(/[^a-z0-9-]/g, "").slice(0, 30)}`;
  return "local-landing";
}

const tradeLabel = (key: string) => TRADES.find((t) => t.key === key)?.label || key.replace(/-/g, " ");

export async function createAdLead(input: AdLeadInput) {
  const channel = adChannel(input.utm);
  const first = input.ownerName.trim().split(/\s+/)[0] || "there";
  const hasSite = !!input.website;
  const now = new Date().toISOString();

  const prospectId = uuidv4();
  const { error: pErr } = await supabase.from("prospects").insert({
    id: prospectId,
    business_name: input.businessName,
    owner_name: input.ownerName,
    email: input.email || null,
    phone: input.phone,
    address: input.town,
    city: input.town,
    state: "WA",
    category: input.trade,
    current_website: input.website || null,
    status: "audit_lead",
    source: "inbound",
    source_channel: channel,
    scraped_data: { ...(input.utm || {}), notes: input.notes || null, submittedFrom: "local_ad" },
  });
  if (pErr) throw new Error(`prospect insert failed: ${pErr.message}`);

  const hook = `HOT: ${first} asked for a site from the ad${input.notes ? `: "${input.notes.slice(0, 160)}"` : "."} ${
    hasSite ? `Current site: ${input.website}` : "No website yet."
  }`;
  const opener = `Hey ${first}, this is Ben from BlueJays over in Quilcene. You just asked about a website for ${input.businessName}, so I figured I'd call while it's fresh. Got two minutes? Tell me a little about what you do and who you want calling you.`;

  const { data: lead, error: lErr } = await supabase
    .from("money_maker_leads")
    .insert({
      prospect_id: prospectId,
      business_name: input.businessName,
      phone: input.phone,
      email: input.email || null,
      town: input.town,
      trade: input.trade,
      website: input.website || null,
      website_state: hasSite ? "unknown" : "none",
      facts: {
        source: "ad",
        channel,
        owner: input.ownerName,
        notes: input.notes || null,
        utm: input.utm || {},
        fbc: input.fbc || null,
        fbp: input.fbp || null,
        asked_at: now,
      },
      hook,
      opener,
      voicemail: `Hey ${first}, it's Ben from BlueJays, you asked about a website for ${input.businessName}. Call or text me back at {{BEN_PHONE}} whenever works. Talk soon.`,
      give_first: "Ask what they do, who their best customers are, and what they'd want on the site. Then: I'll build it and send it over, you only pay if you love it.",
      call_window: "Right now. Inbound leads go cold in minutes.",
      priority: 100,
      stage: "ready",
      review: "approved",
      status: "callback",
      next_call_at: now,
    })
    .select("id")
    .single();
  if (lErr) throw new Error(`lead insert failed: ${lErr.message}`);

  const tel = input.phone.replace(/[^\d+]/g, "");
  await sendOwnerEmail({
    subject: `CALL NOW: ${input.businessName} (${tradeLabel(input.trade)}, ${input.town}) wants a website`,
    body: [
      `${input.ownerName} just filled out the ad form. Call in the next 5 minutes.`,
      ``,
      `Phone: ${input.phone}  (tap: tel:${tel})`,
      input.email ? `Email: ${input.email}` : null,
      `Business: ${input.businessName}, ${tradeLabel(input.trade)} in ${input.town}`,
      `Website now: ${input.website || "none"}`,
      input.notes ? `They said: ${input.notes}` : null,
      `Source: ${channel}${input.utm?.utm_campaign ? ` / ${input.utm.utm_campaign}` : ""}`,
      ``,
      `It's at the top of your call sheet: https://bluejayportfolio.com/dashboard/money`,
    ]
      .filter((x) => x !== null)
      .join("\n"),
    prospectId,
  }).catch(() => false);

  const [firstName, ...rest] = input.ownerName.trim().split(/\s+/);
  await fireMetaCapi({
    eventName: "Lead",
    eventId: input.eventId,
    eventSourceUrl: input.pageUrl,
    userData: {
      email: input.email,
      phone: input.phone,
      firstName,
      lastName: rest.join(" ") || undefined,
      clientIpAddress: input.ip,
      clientUserAgent: input.userAgent,
      fbc: input.fbc,
      fbp: input.fbp,
    },
    customData: { content_name: "local-site-built-first", content_category: input.trade },
  }).catch(() => false);

  return { leadId: (lead as { id: string }).id, prospectId };
}

/** Tell Meta a lead became a paying client. Safe to call for any lead; only ad leads report. */
export async function reportPurchase(leadId: string, valueDollars?: number) {
  const { data } = await supabase
    .from("money_maker_leads")
    .select("id,phone,email,facts")
    .eq("id", leadId)
    .maybeSingle();
  const lead = data as { id: string; phone: string | null; email: string | null; facts: Record<string, unknown> } | null;
  if (!lead || lead.facts?.source !== "ad" || lead.facts?.purchase_reported) return false;
  const owner = String(lead.facts.owner || "").trim().split(/\s+/);
  const ok = await fireMetaCapi({
    eventName: "Purchase",
    eventId: `purchase-${lead.id}`,
    value: valueDollars && valueDollars > 0 ? valueDollars : 997,
    currency: "USD",
    userData: {
      email: lead.email || undefined,
      phone: lead.phone || undefined,
      firstName: owner[0] || undefined,
      lastName: owner.slice(1).join(" ") || undefined,
      fbc: (lead.facts.fbc as string) || undefined,
      fbp: (lead.facts.fbp as string) || undefined,
    },
  }).catch(() => false);
  if (ok) {
    await supabase
      .from("money_maker_leads")
      .update({ facts: { ...lead.facts, purchase_reported: new Date().toISOString() } })
      .eq("id", lead.id);
  }
  return ok;
}
