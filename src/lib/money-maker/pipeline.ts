/**
 * Money maker pipeline. Three idempotent stages, each safe to re-run:
 *
 *   1. scoutStage   Google Places, town x trade, neighbors first. Keeps
 *                   only independent businesses with a phone and a weak,
 *                   broken, Facebook-only or missing website.
 *   2. auditStage   Real site audit (existing runAudit) for leads with a
 *                   website, plus a public contact email if the site shows one.
 *   3. copyStage    One specific hook, a 20-second opener, a live voicemail
 *                   script, a free give-first offer and a follow-up email,
 *                   all in Ben's voice and built ONLY from verified facts.
 *
 * Nothing here calls, texts or emails anyone. Ben dials every call himself
 * from /dashboard/money. Email drafts land in the outbox for his approval.
 */

import { v4 as uuidv4 } from "uuid";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { addProspect } from "@/lib/store";
import { logCost, COST_RATES } from "@/lib/cost-logger";
import { checkWebsiteQuality, isLikelyChain } from "@/lib/scout-optimizer";
import { runAudit, type AuditContent } from "@/lib/site-audit";
import { getSetting, setSetting } from "@/lib/system-settings";
import type { Category, Prospect } from "@/lib/types";
import { TOWNS, TRADES, DAILY, BEN, localProofFor, type Town, type Trade } from "./config";

const GOOGLE_API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const COPY_MODEL = "claude-sonnet-5-5";
const CURSOR_KEY = "money_maker.cursor";

export type WebsiteState = "none" | "facebook" | "broken" | "weak" | "ok" | "unknown";

export type LeadRow = {
  id: string;
  prospect_id: string;
  place_id: string | null;
  business_name: string;
  phone: string | null;
  email: string | null;
  town: string;
  county: string | null;
  trade: string;
  maps_url: string | null;
  website: string | null;
  website_state: WebsiteState;
  google_rating: number | null;
  review_count: number | null;
  audit_id: string | null;
  audit_score: number | null;
  facts: Record<string, unknown>;
  hook: string | null;
  opener: string | null;
  voicemail: string | null;
  give_first: string | null;
  local_proof: string | null;
  email_subject: string | null;
  email_body: string | null;
  call_window: string | null;
  priority: number;
  stage: string;
  status: string;
  attempts: number;
  last_outcome: string | null;
  last_called_at: string | null;
  next_call_at: string | null;
  call_log: Array<Record<string, unknown>>;
  email_draft_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
};

// ── helpers ─────────────────────────────────────────────────────────

const TOWNS_BY_HOME = [...TOWNS].sort((a, b) => b.homeBonus - a.homeBonus);

function pairAt(i: number): { town: Town; trade: Trade } {
  const trade = TRADES[i % TRADES.length];
  const town = TOWNS_BY_HOME[Math.floor(i / TRADES.length) % TOWNS_BY_HOME.length];
  return { town, trade };
}

/** "123 Main St, Port Townsend, WA 98368, USA" -> "Port Townsend" */
function cityFromAddress(addr: string | undefined): string | null {
  if (!addr) return null;
  const m = addr.match(/,\s*([^,]+),\s*WA\b/);
  return m ? m[1].trim() : null;
}

function countyForCity(city: string, fallback: string): string {
  return TOWNS.find((t) => t.name.toLowerCase() === city.toLowerCase())?.county || fallback;
}

function classifyWebsite(url: string | undefined): WebsiteState {
  if (!url) return "none";
  if (/facebook\.com|fb\.com|instagram\.com|yelp\.com|google\.com\/maps|business\.site|linktr\.ee/i.test(url)) {
    return "facebook";
  }
  return "unknown";
}

function stripEmDashes(s: string): string {
  return s.replace(/\s*[—–]\s*/g, ", ").replace(/,\s*,/g, ",");
}

async function fetchText(url: string, ms = 8000): Promise<string | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    const res = await fetch(url, {
      signal: ctl.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BlueJaysSiteCheck/1.0)" },
      redirect: "follow",
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return (await res.text()).slice(0, 400_000);
  } catch {
    return null;
  }
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const EMAIL_JUNK = /(example|sentry|wixpress|godaddy|domain|yourname|email@|@2x|\.png|\.jpg|\.webp|squarespace|schema\.org)/i;

/** Public contact email shown on the business's own site (homepage or /contact). */
async function findPublicEmail(site: string): Promise<string | null> {
  const base = site.replace(/\/+$/, "");
  for (const url of [base, `${base}/contact`, `${base}/contact-us`]) {
    const html = await fetchText(url);
    if (!html) continue;
    const mailto = [...html.matchAll(/mailto:([^"'?>\s]+)/gi)].map((m) => decodeURIComponent(m[1]));
    const plain = html.match(EMAIL_RE) || [];
    const found = [...mailto, ...plain].map((e) => e.trim().toLowerCase()).find((e) => !EMAIL_JUNK.test(e));
    if (found) return found;
  }
  return null;
}

// ── 1. scout ────────────────────────────────────────────────────────

type PlaceResult = {
  place_id: string;
  name: string;
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  business_status?: string;
};

type PlaceDetails = {
  formatted_phone_number?: string;
  website?: string;
  url?: string;
  business_status?: string;
  opening_hours?: { weekday_text?: string[] };
};

async function placesSearch(query: string): Promise<PlaceResult[]> {
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&region=us&key=${GOOGLE_API_KEY}`;
  const data = await (await fetch(url)).json();
  await logCost({ service: "google_places", action: "money_maker_search", costUsd: COST_RATES.google_places_search, metadata: { query } });
  if (data.status === "ZERO_RESULTS") return [];
  if (data.status !== "OK") throw new Error(`Places ${data.status}: ${data.error_message || ""}`);
  return data.results as PlaceResult[];
}

async function placeDetails(placeId: string): Promise<PlaceDetails> {
  const fields = "formatted_phone_number,website,url,business_status,opening_hours";
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&key=${GOOGLE_API_KEY}`;
  const data = await (await fetch(url)).json();
  await logCost({ service: "google_places", action: "money_maker_details", costUsd: COST_RATES.google_places_detail, metadata: { placeId } });
  return (data.result || {}) as PlaceDetails;
}

export async function scoutStage(opts: { maxSearches?: number; maxNew?: number } = {}) {
  const maxSearches = opts.maxSearches ?? DAILY.searchesPerRun;
  const maxNew = opts.maxNew ?? DAILY.newLeadsPerRun;
  const log: string[] = [];
  if (!GOOGLE_API_KEY) return { added: 0, searches: 0, log: ["GOOGLE_PLACES_API_KEY missing, scout skipped"] };

  const cursor = await getSetting<{ i: number }>(CURSOR_KEY, { i: 0 });
  let i = cursor.i || 0;
  let searches = 0;
  let added = 0;

  while (searches < maxSearches && added < maxNew) {
    const { town, trade } = pairAt(i);
    i++;
    searches++;
    const q = `${trade.query} in ${town.name}, WA`;
    let results: PlaceResult[] = [];
    try {
      results = await placesSearch(q);
    } catch (e) {
      log.push(`search failed "${q}": ${(e as Error).message}`);
      continue;
    }

    // Skip places we already have.
    const ids = results.map((r) => r.place_id);
    const { data: known } = await supabase.from("money_maker_leads").select("place_id").in("place_id", ids);
    const knownIds = new Set((known || []).map((k) => k.place_id as string));

    let kept = 0;
    for (const r of results) {
      if (added >= maxNew) break;
      if (knownIds.has(r.place_id)) continue;
      if (r.business_status && r.business_status !== "OPERATIONAL") continue;
      if (isLikelyChain(r.name)) continue;
      const city = cityFromAddress(r.formatted_address);
      // Stay local: the result must sit in one of our towns' counties.
      const county = city ? countyForCity(city, "") : "";
      if (!county) continue;

      const d = await placeDetails(r.place_id);
      if (!d.formatted_phone_number) continue;

      let state = classifyWebsite(d.website);
      if (state === "unknown" && d.website) {
        const q2 = await checkWebsiteQuality(d.website).catch(() => null);
        if (!q2 || !q2.exists) state = "broken";
        else if (q2.isModern && q2.score < 30) state = "ok";
        else state = "weak";
      }
      // A modern site is not our best opener; licensing/logo leads come from the weak ones.
      if (state === "ok") continue;

      // Same business already in the CRM from another funnel? Leave it alone.
      const [{ data: byPhone }, { data: byName }] = await Promise.all([
        supabase.from("prospects").select("id").eq("phone", d.formatted_phone_number).limit(1),
        supabase.from("prospects").select("id").ilike("business_name", r.name).limit(1),
      ]);
      if (byPhone?.length || byName?.length) continue;

      const now = new Date().toISOString();
      const prospect: Prospect = {
        id: uuidv4(),
        businessName: r.name,
        phone: d.formatted_phone_number,
        address: r.formatted_address || "",
        city: city!,
        state: "WA",
        category: trade.key as Category,
        currentWebsite: state === "none" ? undefined : d.website,
        googleRating: r.rating,
        reviewCount: r.user_ratings_total,
        estimatedRevenueTier: (r.user_ratings_total || 0) > 100 ? "high" : (r.user_ratings_total || 0) > 30 ? "medium" : "low",
        status: "scouted",
        source: "scouted",
        // Rule 49: never auto-pitched. Ben calls these himself.
        manuallyManaged: true,
        createdAt: now,
        updatedAt: now,
      } as Prospect;

      try {
        await addProspect(prospect);
        const { error } = await supabase.from("money_maker_leads").insert({
          prospect_id: prospect.id,
          place_id: r.place_id,
          business_name: r.name,
          phone: d.formatted_phone_number,
          town: city,
          county,
          trade: trade.key,
          maps_url: d.url || null,
          website: state === "none" ? null : d.website || null,
          website_state: state,
          google_rating: r.rating ?? null,
          review_count: r.user_ratings_total ?? null,
          call_window: trade.window,
          local_proof: localProofFor(trade.key, county),
          facts: { hours: d.opening_hours?.weekday_text || null, searchedAs: q, address: r.formatted_address },
          stage: "new",
        });
        if (error) throw error;
        added++;
        kept++;
      } catch (e) {
        log.push(`insert failed ${r.name}: ${(e as Error).message}`);
      }
    }
    log.push(`"${q}": ${results.length} found, ${kept} kept`);
  }

  await setSetting(CURSOR_KEY, { i }, "money-maker");
  return { added, searches, log };
}

// ── 2. audit ────────────────────────────────────────────────────────

function summarizeAudit(a: AuditContent) {
  const all = [
    ...a.heroAnalysis.findings,
    ...a.copyAndPositioning.findings,
    ...a.trustAndSocialProof.findings,
    ...a.technicalAndSeo.findings,
    ...a.mobileAndUx.findings,
  ];
  const rank = { critical: 0, high: 1, medium: 2, low: 3 } as const;
  all.sort((x, y) => rank[x.severity] - rank[y.severity]);
  return {
    score: a.overallScore,
    summary: a.oneLineSummary,
    top: all.slice(0, 4).map((f) => ({ severity: f.severity, title: f.title, observation: f.observation })),
  };
}

export async function auditStage(opts: { max?: number } = {}) {
  const max = opts.max ?? DAILY.auditsPerRun;
  const log: string[] = [];
  const { data: leads } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("stage", "new")
    .order("created_at", { ascending: true })
    .limit(max * 3);

  const work: LeadRow[] = [];
  for (const lead of (leads || []) as LeadRow[]) {
    // No real website: nothing to audit, the missing site IS the finding.
    if (!lead.website || lead.website_state === "facebook" || lead.website_state === "none") {
      await supabase.from("money_maker_leads").update({ stage: "audited", updated_at: new Date().toISOString() }).eq("id", lead.id);
      continue;
    }
    if (work.length < max) work.push(lead);
  }

  // Three at a time keeps a run well inside Vercel's 300 s limit.
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, work.length) }, async () => {
      while (cursor < work.length) {
        const lead = work[cursor++];
        await auditOne(lead as LeadRow & { website: string }, log).catch((e) => log.push(`audit crashed ${lead.business_name}: ${(e as Error).message}`));
      }
    }),
  );
  return { audited: work.length, log };
}

async function auditOne(lead: LeadRow & { website: string }, log: string[]) {
  {
    const facts = { ...(lead.facts || {}) };
    const email = await findPublicEmail(lead.website).catch(() => null);
    if (email) {
      facts.publicEmail = email;
      await supabase.from("prospects").update({ email }).eq("id", lead.prospect_id);
    }

    if (lead.website_state === "broken") {
      await supabase
        .from("money_maker_leads")
        .update({ stage: "audited", email, facts, updated_at: new Date().toISOString() })
        .eq("id", lead.id);
      return;
    }

    const auditId = uuidv4();
    const { error: insErr } = await supabase.from("site_audits").upsert(
      {
        id: auditId,
        prospect_id: lead.prospect_id,
        target_url: lead.website,
        business_category: lead.trade,
        status: "pending",
        metadata: { submittedFrom: "money_maker", targetBusinessName: lead.business_name },
      },
      { onConflict: "prospect_id,target_url", ignoreDuplicates: false },
    );
    if (insErr) {
      log.push(`audit row failed ${lead.business_name}: ${insErr.message}`);
      // Still callable: skip the audit, write copy from what we know.
      await supabase.from("money_maker_leads").update({ stage: "audited", email, facts, error: insErr.message }).eq("id", lead.id);
      return;
    }
    const { data: row } = await supabase
      .from("site_audits")
      .select("id")
      .eq("prospect_id", lead.prospect_id)
      .eq("target_url", lead.website)
      .maybeSingle();
    const finalId = (row?.id as string) || auditId;

    const res = await runAudit({
      auditId: finalId,
      // Town rides along in the name so the advice says "Silverdale", not a made-up
      // county. (Category must stay the bare trade key: it drives pain-point lookups.)
      prospect: { id: lead.prospect_id, businessName: `${lead.business_name} (${lead.town}, WA)`, email },
      targetUrl: lead.website,
      businessCategory: lead.trade,
    });

    let auditScore: number | null = null;
    if (res.ok) {
      const { data: done } = await supabase.from("site_audits").select("audit_content").eq("id", finalId).maybeSingle();
      const content = done?.audit_content as AuditContent | undefined;
      if (content) {
        const s = summarizeAudit(content);
        facts.audit = s;
        auditScore = s.score;
      }
    } else {
      log.push(`audit failed ${lead.business_name}: ${res.error}`);
    }

    await supabase
      .from("money_maker_leads")
      .update({
        stage: "audited",
        audit_id: res.ok ? finalId : null,
        audit_score: auditScore,
        email,
        facts,
        error: res.ok ? null : res.error || "audit failed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", lead.id);
    log.push(`audited ${lead.business_name}: ${auditScore ?? "n/a"}`);
  }
}

// ── 3. copy (the human part) ────────────────────────────────────────

const COPY_SYSTEM = `You write call notes for Ben Freeman, who runs BlueJays out of Quilcene, WA on the Olympic Peninsula. He helps local small businesses with three things: business licensing paperwork ($197 + state fees), logos ($297), and websites ($997 one time, then $29 a month). He also takes trades. He calls every business himself, live, from his own phone.

Your job: help a real neighbor sound like a real neighbor. The person answering is a busy owner who gets spam calls from "web agencies" every week. Ben wins by being the opposite of that: local, specific, honest, brief, and useful before he asks for anything.

Hard rules:
- Use ONLY the facts given. Never invent reviews, numbers, competitors, problems or compliments. If a fact is not in the input, do not mention it.
- Plain spoken English. Short sentences. No hype words (amazing, skyrocket, boost, leverage, game-changer, solutions, digital presence). No exclamation marks. NEVER use em dashes or en dashes.
- Never say "I was just looking at businesses" or anything that sounds like a list. Say what he actually noticed about THIS business.
- Never pressure. Always give an easy out.
- No emojis.

Write JSON only:
{
  "hook": "the ONE specific thing Ben noticed, as a note to himself, max 22 words",
  "opener": "what Ben says in the first 20 seconds once someone answers. Starts with 'Hi, is this <business or owner>?' then who he is, that he's in Quilcene, the one thing he noticed, the free thing, and a soft question. Max 70 words.",
  "voicemail": "a live voicemail Ben reads himself, under 25 seconds (max 55 words). Name, Quilcene, the one specific thing, the free offer, his number said slowly, 'no pressure'.",
  "give_first": "a small, concrete thing Ben will do for free regardless (for example: send the full written audit, fix their Google listing hours/links, sketch a logo idea, check their state license renewal date). Pick the one that fits the facts. Max 18 words.",
  "email_subject": "lowercase-ish, personal, 3 to 7 words, no clickbait",
  "email_body": "a follow-up email for AFTER a call attempt, signed Ben. 60 to 110 words. Mentions he tried calling, the one specific thing, the free give-first, the audit link placeholder {{AUDIT_LINK}} only if an audit exists, his phone {{BEN_PHONE}}, and a one-line easy out. Plain text, no links other than the placeholder."
}`;

function factsForCopy(lead: LeadRow) {
  const f = lead.facts || {};
  const audit = f.audit as { score?: number; summary?: string; top?: unknown[] } | undefined;
  return {
    business: lead.business_name,
    trade: TRADES.find((t) => t.key === lead.trade)?.label || lead.trade,
    town: lead.town,
    county: lead.county,
    googleRating: lead.google_rating,
    googleReviewCount: lead.review_count,
    website:
      lead.website_state === "none"
        ? "NO WEBSITE listed on their Google profile"
        : lead.website_state === "facebook"
          ? `No real website. Their Google profile links to ${lead.website} instead`
          : lead.website_state === "broken"
            ? `Their website ${lead.website} did not load when checked`
            : lead.website,
    audit: audit ? { overallScore: audit.score, summary: audit.summary, topFindings: audit.top } : null,
    hoursOnGoogle: (f.hours as string[] | null) || null,
    localProofBenCanName: lead.local_proof,
    benLivesIn: BEN.town,
  };
}

async function writeCopy(lead: LeadRow) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY || "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: COPY_MODEL,
      max_tokens: 6000,
      system: COPY_SYSTEM,
      messages: [{ role: "user", content: `Facts:\n${JSON.stringify(factsForCopy(lead), null, 2)}` }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const blocks = (data.content || []) as Array<{ type: string; text?: string }>;
  const text = blocks.filter((c) => c.type === "text").map((c) => c.text || "").join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error(`no JSON in reply (stop: ${data.stop_reason}): ${text.slice(0, 160) || JSON.stringify(blocks.map((c) => c.type))}`);
  }
  const out = JSON.parse(text.slice(start, end + 1)) as Record<string, string>;
  await logCost({
    prospectId: lead.prospect_id,
    service: "anthropic",
    action: "money_maker_copy",
    costUsd: ((data.usage?.input_tokens || 0) * 3 + (data.usage?.output_tokens || 0) * 15) / 1_000_000,
    metadata: { leadId: lead.id },
  });
  const clean = (k: string) => (out[k] ? stripEmDashes(String(out[k]).trim()) : null);
  return {
    hook: clean("hook"),
    opener: clean("opener"),
    voicemail: clean("voicemail"),
    give_first: clean("give_first"),
    email_subject: clean("email_subject"),
    email_body: clean("email_body"),
  };
}

export function scoreLead(
  lead: Pick<LeadRow, "website_state" | "audit_score" | "review_count" | "google_rating" | "town" | "website">,
): number {
  let p = 30;
  // Google link carries agency tracking (utm_...): they already pay someone. Lower odds.
  if (lead.website && /[?&]utm_/i.test(lead.website)) p -= 25;
  p += { none: 40, facebook: 38, broken: 35, weak: 15, ok: 0, unknown: 10 }[lead.website_state] ?? 10;
  if (lead.website_state === "weak" && lead.audit_score != null) p += lead.audit_score < 50 ? 15 : lead.audit_score < 70 ? 8 : 0;
  const reviews = lead.review_count || 0;
  p += reviews > 300 ? -10 : reviews >= 50 ? 12 : reviews >= 15 ? 8 : reviews >= 5 ? 4 : 0; // busy enough to pay, small enough to need us
  if ((lead.google_rating || 0) >= 4.5) p += 4;
  p += TOWNS.find((t) => t.name === lead.town)?.homeBonus ?? 0;
  return Math.min(100, p);
}

export async function copyStage(opts: { max?: number } = {}) {
  const max = opts.max ?? DAILY.copyPerRun;
  const log: string[] = [];
  const { data: leads } = await supabase
    .from("money_maker_leads")
    .select("*")
    .eq("stage", "audited")
    .order("created_at", { ascending: true })
    .limit(max);

  let written = 0;
  const rows = (leads || []) as LeadRow[];
  let cursor = 0;
  const worker = async () => {
    while (cursor < rows.length) {
      const lead = rows[cursor++];
      await copyOne(lead);
    }
  };
  const copyOne = async (lead: LeadRow) => {
    try {
      const copy = await writeCopy(lead);
      await supabase
        .from("money_maker_leads")
        .update({ ...copy, stage: "ready", priority: scoreLead(lead), error: null, updated_at: new Date().toISOString() })
        .eq("id", lead.id);
      written++;
    } catch (e) {
      log.push(`copy failed ${lead.business_name}: ${(e as Error).message}`);
      await supabase.from("money_maker_leads").update({ error: (e as Error).message }).eq("id", lead.id);
    }
  };
  // Four at a time: ~15 s per lead with thinking, so 25 leads finish in ~100 s.
  await Promise.all(Array.from({ length: Math.min(4, rows.length) }, worker));
  return { written, log };
}

export async function runMoneyMaker(opts: { scout?: boolean; audit?: boolean; copy?: boolean } = {}) {
  if (!isSupabaseConfigured()) return { ok: false, error: "Supabase not configured" };
  const started = Date.now();
  const scout = opts.scout === false ? null : await scoutStage();
  const audit = opts.audit === false ? null : await auditStage();
  const copy = opts.copy === false ? null : await copyStage();
  return { ok: true, ms: Date.now() - started, scout, audit, copy };
}
