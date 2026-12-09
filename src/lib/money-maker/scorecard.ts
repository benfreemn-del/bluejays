/**
 * Weekly scorecard (Ben 2026-12-08: "track everything and self check to keep improving").
 * Read-only: pulls Meta ad numbers + the call sheet + partner deals, grades them against
 * the scorecard in docs/ads/local-built-first-2026-12.md, and emails Ben what's slipping
 * plus the one fix that matters most. Never spends, pauses or edits anything.
 */
import { supabase } from "@/lib/supabase";
import { sendOwnerEmail } from "@/lib/alerts";

type Insight = { spend?: string; impressions?: string; clicks?: string; ctr?: string; cpc?: string; actions?: Array<{ action_type: string; value: string }>; ad_name?: string; campaign_name?: string };

const LEAD_ACTIONS = ["lead", "offsite_conversion.fb_pixel_lead", "onsite_web_lead"];
const n = (v: unknown) => (v == null || v === "" ? 0 : Number(v));
const money = (v: number) => `$${v.toFixed(v >= 100 ? 0 : 2)}`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "n/a");

async function meta(path: string) {
  const token = process.env.META_ADS_SYSTEM_TOKEN;
  if (!token) return null;
  const sep = path.includes("?") ? "&" : "?";
  const r = await fetch(`https://graph.facebook.com/v19.0/${path}${sep}access_token=${encodeURIComponent(token)}`);
  const j = await r.json().catch(() => null);
  return j && !j.error ? j : null;
}

export async function buildScorecard() {
  const since = new Date(Date.now() - 7 * 86400_000);
  const sinceIso = since.toISOString();
  const flags: string[] = [];
  const wins: string[] = [];

  // ── Ads (Meta) ──
  const acctRaw = process.env.META_ADS_ACCOUNT_ID || "";
  const act = acctRaw.startsWith("act_") ? acctRaw : `act_${acctRaw}`;
  const fields = "spend,impressions,clicks,ctr,cpc,actions";
  const week = acctRaw ? await meta(`${act}/insights?date_preset=last_7d&fields=${fields}`) : null;
  const ads = acctRaw ? await meta(`${act}/insights?date_preset=last_7d&level=ad&fields=ad_name,${fields}&limit=50`) : null;
  const active = acctRaw ? await meta(`${act}/campaigns?fields=name,effective_status&effective_status=["ACTIVE"]&limit=20`) : null;
  const w: Insight = week?.data?.[0] || {};
  const spend = n(w.spend);
  const clicks = n(w.clicks);
  const impressions = n(w.impressions);
  const metaLeads = (w.actions || []).filter((a) => LEAD_ACTIONS.includes(a.action_type)).reduce((s, a) => Math.max(s, n(a.value)), 0);
  const adsRunning = (active?.data || []).length > 0;

  // ── Leads that came from ads (our own records, the truth) ──
  const { data: adRows } = await supabase
    .from("money_maker_leads")
    .select("id,business_name,status,attempts,call_log,facts,created_at")
    .eq("facts->>source", "ad")
    .gte("created_at", sinceIso);
  const adLeads = (adRows || []) as Array<{ id: string; business_name: string; status: string; attempts: number; call_log: Array<{ at: string; outcome: string }>; facts: Record<string, unknown>; created_at: string }>;
  const speeds: number[] = [];
  let uncalled = 0;
  let talked = 0;
  for (const l of adLeads) {
    const first = (l.call_log || [])[0];
    if (!first) { uncalled++; continue; }
    speeds.push((new Date(first.at).getTime() - new Date(String(l.facts.asked_at || l.created_at)).getTime()) / 60000);
    if ((l.call_log || []).some((c) => !["no_answer", "left_voicemail", "bad_number"].includes(c.outcome))) talked++;
  }
  const within5 = speeds.filter((m) => m <= 5).length;
  const medianMin = speeds.length ? [...speeds].sort((a, b) => a - b)[Math.floor(speeds.length / 2)] : null;
  const adYes = adLeads.filter((l) => ["booked", "won"].includes(l.status)).length;
  const { count: adWonAll } = await supabase.from("money_maker_leads").select("id", { count: "exact", head: true }).eq("facts->>source", "ad").eq("status", "won");

  // ── All calling this week (Ben + partners) ──
  const { data: allRows } = await supabase.from("money_maker_leads").select("call_log,status,review,stage");
  let calls = 0, convos = 0, booked = 0, benCalls = 0;
  for (const r of (allRows || []) as Array<{ call_log: Array<{ at: string; outcome: string; by?: string }> }>) {
    for (const c of r.call_log || []) {
      if (String(c.at) < sinceIso) continue;
      calls++;
      if (!c.by || c.by === "ben") benCalls++;
      if (!["no_answer", "left_voicemail", "bad_number"].includes(c.outcome)) convos++;
      if (c.outcome === "booked" || c.outcome === "won") booked++;
    }
  }
  const pendingReview = (allRows || []).filter((r: { review?: string }) => r.review === "pending").length;
  const ready = (allRows || []).filter((r: { review?: string; stage?: string; status?: string }) => r.review === "approved" && r.stage === "ready" && r.status === "new").length;

  const { data: deals } = await supabase.from("partner_deals").select("status,payout_status,partner_share_cents,created_at");
  const d = (deals || []) as Array<{ status: string; payout_status: string; partner_share_cents: number | null; created_at: string }>;
  const newDeals = d.filter((x) => x.created_at >= sinceIso).length;
  const owed = d.filter((x) => x.payout_status === "owed").reduce((s, x) => s + (x.partner_share_cents || 0), 0) / 100;

  // ── Grade it (thresholds from docs/ads/local-built-first-2026-12.md) ──
  if (adsRunning || spend > 0) {
    const cpc = clicks ? spend / clicks : 0;
    if (clicks && cpc > 4) flags.push(`Clicks cost ${money(cpc)} each (kill line is $4). The ad isn't stopping the scroll: swap in a new creative, Ben-on-camera first.`);
    else if (clicks && cpc < 2) wins.push(`Clicks are cheap at ${money(cpc)}.`);
    if (spend >= 100 && adLeads.length === 0) flags.push(`${money(spend)} spent this week and no form fills. Check /local loads fast on a phone, then change the offer line or the creative.`);
    if (adLeads.length) {
      const cpl = spend / adLeads.length;
      (cpl <= 40 ? wins : flags).push(`${adLeads.length} form fill${adLeads.length > 1 ? "s" : ""} at ${money(cpl)} each${cpl > 40 ? " (target $25 to $40)" : ""}.`);
    }
    for (const a of (ads?.data || []) as Insight[]) {
      if (n(a.impressions) >= 1000 && n(a.ctr) < 1) flags.push(`Ad "${a.ad_name}" is tired: ${n(a.ctr).toFixed(2)}% click rate on ${n(a.impressions)} views. Turn it off.`);
    }
    if (metaLeads && adLeads.length && Math.abs(metaLeads - adLeads.length) > 1) flags.push(`Meta counts ${metaLeads} leads, our records show ${adLeads.length}. Tracking may be off, tell Claude.`);
  }
  if (adLeads.length) {
    if (uncalled) flags.push(`${uncalled} ad lead${uncalled > 1 ? "s were" : " was"} never called. Those are people who raised their hand.`);
    if (speeds.length && within5 / speeds.length < 0.9) flags.push(`Only ${pct(within5, speeds.length)} of ad leads were called within 5 minutes (median ${Math.round(medianMin || 0)} min). Speed is the biggest lever: turn on Gmail push for "CALL NOW".`);
    else if (speeds.length) wins.push(`${pct(within5, speeds.length)} of ad leads called within 5 minutes.`);
  }
  if (calls < 50) flags.push(`${calls} calls this week. The plan is 30 to 40 a day. Block an hour a morning.`);
  if (pendingReview > 15) flags.push(`${pendingReview} businesses waiting on your review. Approve a batch so the sheet stays full.`);
  if (ready < 20) flags.push(`Only ${ready} fresh approved leads left. Approve more on /dashboard/review.`);
  if (owed > 0) flags.push(`You owe partners ${money(owed)}. Pay it and mark it on /dashboard/money/partners.`);
  if (booked) wins.push(`${booked} YES${booked > 1 ? "es" : ""} this week.`);

  // Which ad actually brings leads and clients (utm_content = ad name minus "local-").
  const { data: allAd } = await supabase.from("money_maker_leads").select("status,facts").eq("facts->>source", "ad");
  const byAd = new Map<string, { leads: number; yes: number; won: number }>();
  for (const l of (allAd || []) as Array<{ status: string; facts: { utm?: Record<string, string> } }>) {
    const k = l.facts?.utm?.utm_content || "unknown";
    const v = byAd.get(k) || { leads: 0, yes: 0, won: 0 };
    v.leads++;
    if (l.status === "booked" || l.status === "won") v.yes++;
    if (l.status === "won") v.won++;
    byAd.set(k, v);
  }
  const adLines: string[] = [];
  for (const a of (ads?.data || []) as Insight[]) {
    const k = String(a.ad_name || "").replace(/^local-/, "");
    const v = byAd.get(k) || { leads: 0, yes: 0, won: 0 };
    adLines.push(`  ${a.ad_name}: ${money(n(a.spend))} · ${n(a.clicks)} clicks · ${n(a.ctr).toFixed(1)}% · leads (all time) ${v.leads} · YES ${v.yes} · paid ${v.won}`);
  }
  if (adLines.length > 1) {
    const ranked = ((ads?.data || []) as Insight[]).filter((a) => n(a.impressions) >= 500).sort((a, b) => n(b.ctr) - n(a.ctr));
    if (ranked.length > 1) wins.push(`Best ad by clicks: ${ranked[0].ad_name} (${n(ranked[0].ctr).toFixed(1)}%). Make the next creative like it.`);
  }

  const topFix = flags[0] || "Nothing slipping. Keep the same plan and add one new ad creative.";
  const lines = [
    `TOP FIX THIS WEEK: ${topFix}`,
    ``,
    `ADS (last 7 days)${adsRunning ? "" : " - no campaign running"}`,
    `  Spend ${money(spend)} · ${impressions} views · ${clicks} clicks${clicks ? ` (${money(spend / clicks)}/click, ${(clicks / Math.max(impressions, 1) * 100).toFixed(1)}%)` : ""}`,
    `  Form fills ${adLeads.length}${adLeads.length && spend ? ` (${money(spend / adLeads.length)} each)` : ""} · called ${adLeads.length - uncalled} · within 5 min ${speeds.length ? pct(within5, speeds.length) : "n/a"} · talked ${talked} · YES ${adYes}`,
    `  Paid clients from ads, all time: ${adWonAll ?? 0}`,
    adLines.length ? `  BY AD (last 7 days spend):\n${adLines.join("\n")}` : null,
    ``,
    `CALLING (you + partners)`,
    `  ${calls} calls (${benCalls} yours) · ${convos} conversations (${pct(convos, calls)}) · ${booked} YES`,
    `  Fresh approved leads left: ${ready} · waiting on your review: ${pendingReview}`,
    `  Partner deals this week: ${newDeals} · owed to partners: ${money(owed)}`,
    ``,
    flags.length > 1 ? `ALSO WATCH\n${flags.slice(1).map((f) => `  - ${f}`).join("\n")}\n` : null,
    wins.length ? `WORKING\n${wins.map((f) => `  + ${f}`).join("\n")}\n` : null,
    `Call sheet: https://bluejayportfolio.com/dashboard/money`,
    `Partners: https://bluejayportfolio.com/dashboard/money/partners`,
    `Plan + thresholds: docs/ads/local-built-first-2026-12.md`,
  ].filter((x) => x !== null) as string[];

  const subject = `Weekly scorecard: ${booked} YES, ${calls} calls, ${adLeads.length} ad leads${adsRunning || spend ? `, ${money(spend)} spent` : ""}`;
  return { subject, body: lines.join("\n"), flags, wins };
}

export async function sendScorecard() {
  const s = await buildScorecard();
  const sent = await sendOwnerEmail({ subject: s.subject, body: s.body });
  return { ...s, sent };
}
