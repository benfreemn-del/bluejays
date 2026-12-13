import { NextRequest, NextResponse } from "next/server";
import { sendOwnerAlert, sendOwnerEmail, sendEmailToWithAlert } from "@/lib/alerts";
import {
  createClientLead,
  detectAudience,
  updateClientLead,
  type NewClientLead,
} from "@/lib/client-leads";
import { listOwnersWithPrefsForClient } from "@/lib/client-owner-preferences";
import { isSupabaseConfigured } from "@/lib/supabase";

/**
 * POST /api/clients/inquire
 *
 * Shared inquiry endpoint for the custom-tier showcase sites at
 * /clients/[slug] and /v2/consulting (Daniel Consulting). Each site
 * has its own form with business-specific fields, but they all post
 * the same shape to this endpoint:
 *
 *   { slug: "ps-reiki" | "heale-counseling" | "tacos-yum" | "consulting",
 *     name: string,
 *     email: string,
 *     ...all other fields the form collected }
 *
 * Behavior:
 *   - Validates name + email
 *   - Renders a structured email + SMS to Ben describing the inquiry
 *     (sender name, the slug, every field they filled in)
 *   - Returns ok:true so the form can show its success state
 *
 * Why we don't store these in Supabase yet: at low volume Ben can
 * forward each lead to the actual client (Pratima, Melissa, Bob, Reece)
 * directly. Once volume picks up we'll add a `client_inquiries` table.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Per-slug config for routing context. Keeps the email subject + intro
// readable when Ben triages the inbox so he knows which client this is
// for at a glance.
const SLUG_CONFIG: Record<
  string,
  { businessLabel: string; clientEmail: string; emoji: string }
> = {
  "ps-reiki": {
    businessLabel: "PS Reiki (Pratima)",
    clientEmail: "pratima.reiki@gmail.com",
    emoji: "🪷",
  },
  "heale-counseling": {
    businessLabel: "Heale (Melissa Hale, LCSW)",
    clientEmail: "connect@heale.me",
    emoji: "⚖️",
  },
  "tacos-yum": {
    businessLabel: "Tacos Yum (Bob)",
    clientEmail: "bobstaco@tacosyum.com",
    emoji: "🌮",
  },
  consulting: {
    businessLabel: "Daniel Consulting Group (Reece)",
    clientEmail: "reece@danielconsultinggroup.com",
    emoji: "🔋",
  },
  "itc-quick-attach": {
    businessLabel: "Innovative Tractor Components (Jake McCall)",
    clientEmail: "jake@itcquickattach.com",
    emoji: "🚜",
  },
  "visit-marfa": {
    businessLabel: "Visit Marfa (MARFA Visitor Center)",
    clientEmail: "contact@visitmarfa.com",
    emoji: "🌵",
  },
  "wholme-naturopathy": {
    businessLabel: "Wholme Naturopathic Clinic (Debbie Kaczor)",
    clientEmail: "debbie@wholmenaturopathy.com.au",
    emoji: "🌿",
  },
  "greatminds-ae": {
    businessLabel: "Great Minds Early Childhood Center (Areti Panagiotou)",
    clientEmail: "info@greatminds.ae",
    emoji: "🦋",
  },
  "zenith-sports": {
    businessLabel: "Zenith Sports (Philip Lund + Paul Hanson)",
    clientEmail: "info@zenithsports.org",
    emoji: "⚽",
  },
  "riv-inc": {
    businessLabel: "RIV Inc. / CibusCloud (Ikkei Uemura + Arjun Sharma)",
    clientEmail: "info@riv-inc.jp",
    emoji: "🌾",
  },
  "hector-landscaping": {
    businessLabel: "Hector Landscaping & Design (Renton, WA)",
    clientEmail: "hectorlandscapingonline@gmail.com",
    emoji: "🌿",
  },
  "family-care-cleaning": {
    // Family-run residential cleaning · Clallam + Jefferson Counties WA
    // Inbound from the bespoke preview at /clients/family-care-cleaning.
    businessLabel: "Family Care Cleaning (Olympic Peninsula, WA)",
    clientEmail: "familycarecleaning@gmail.com",
    emoji: "🍋",
  },
  "thrive-church-sequim": {
    // Modern non-denominational church · 640 N Sequim Ave · Sundays 10:30am.
    // Inbound from the bespoke preview at /clients/thrive-church-sequim.
    // Handles both connect_card + prayer_request form_type submissions.
    businessLabel: "Thrive Church (Sequim, WA)",
    clientEmail: "office@thrivesequim.com",
    emoji: "🌅",
  },
  "elite-hardscapes-and-landscapes": {
    // Tyler Fritz · $1k bespoke · Port Angeles WA · Olympic Peninsula.
    // Email TBD — routing to Ben's inbox until Tyler shares one.
    businessLabel: "Elite Hardscapes & Landscaping (Tyler Fritz · Port Angeles, WA)",
    clientEmail: "bluejaycontactme@gmail.com",
    emoji: "🔨",
  },
  "honeybee-pizzeria": {
    // Honey Bee Pizzeria & Grinders, Hoodsport WA (Laura). PREVIEW: Sunday
    // pre-orders route to BlueJays until she signs, then flip clientEmail
    // to Honeybeepizzeria@gmail.com (on their Facebook; confirm with her).
    businessLabel: "Honey Bee Pizzeria (Hoodsport, WA) · Laura",
    clientEmail: "bluejaycontactme@gmail.com",
    emoji: "🐝",
  },
  "crone-and-co": {
    // Crone & Co. gift and vintage shop (Laura). PREVIEW: routes to BlueJays until
    // she signs, then flip clientEmail to hers.
    businessLabel: "Crone & Co. (Hoodsport, WA) · Laura",
    clientEmail: "bluejaycontactme@gmail.com",
    emoji: "👑",
  },
  "go-getters-junk-removal": {
    // Go Getter's Junk Removal LLC, Missoula MT. David Overbaugh's first
    // lead (2026-12-11). PREVIEW: routes to BlueJays until they sign,
    // then flip clientEmail to gogettersmt@gmail.com (their card).
    businessLabel: "Go Getter's Junk Removal (Missoula, MT) · David's lead",
    clientEmail: "bluejaycontactme@gmail.com",
    emoji: "🐠",
  },
  "lewis-county-autism": {
    businessLabel: "Lewis County Autism Coalition",
    clientEmail: "info@lewiscountyautism.com",
    emoji: "🧩",
  },
  "mt-view-landscaping": {
    // Primary inbox is the gmail the Hunsakers check daily — locked
    // 2026-05-19 launch prep. The brand inbox info@mountainviewlandscape.com
    // is CC'd by the dedicated contact route at
    // /api/clients/mt-view-landscaping/contact (CLIENT_CC_EMAILS), which
    // is what the showcase form actually posts to. This SLUG_CONFIG
    // entry only fires as a fallback if something ever wires Mt View
    // into the generic /inquire path.
    businessLabel: "Mountain View Landscape",
    clientEmail: "mtviewlandscapeonline@gmail.com",
    emoji: "⛰️",
  },
  "pine-and-particle": {
    businessLabel: "Pine & Particle",
    clientEmail: "info@pineandparticle.com",
    emoji: "🌲",
  },
  "laser-lakes": {
    businessLabel: "Laser Lakes (Nate)",
    clientEmail: "hello@laserlakes.com",
    emoji: "🪵",
  },
  bloodlines: {
    // Bespoke author site for the Bloodlines fantasy series.
    // Primary: Preston (placeholder address until Ben confirms the real
    // one — swap then redeploy). Ben is CC'd via the global owner-alert
    // path in sendOwnerEmail() / sendOwnerAlert() below, so nothing is
    // lost during the placeholder window.
    businessLabel: "Bloodlines — Preston James Hunsaker",
    clientEmail: "preston@prestonhunsaker.com",
    emoji: "🗡️",
  },
};

// ── zenith-sports lead-context extraction ───────────────────────────────
//
// Pulls the structured player-context fields out of the form payload and
// into top-level columns on `client_leads` (gender, age_group,
// competition_tier, state_override). Without this, a parent's gender +
// age + skill picks live buried inside `raw_payload` JSON and the
// dashboard can't filter or report on them.
//
// Used by Build Your Player (numeric age + skillLevel 1-5 + gender
// male/female) and the Camp Finder quiz (string age band(s) +
// skill tag(s) + 2-letter state).
function extractZenithContext(body: Record<string, unknown>): {
  gender?: string;
  age_group?: string;
  competition_tier?: string;
  state_override?: string;
} {
  const out: {
    gender?: string;
    age_group?: string;
    competition_tier?: string;
    state_override?: string;
  } = {};

  // Gender — Build Your Player explicitly captures "male" | "female".
  const g = String(body.gender ?? "").trim().toLowerCase();
  if (g === "male" || g === "female") out.gender = g;

  // Age — BYP sends numeric `age` (5-35). Camp Finder sends `ageGroups`
  // (string[] of "U6-U8" etc.) — store the joined label so multi-picks
  // survive intact.
  if (Array.isArray(body.ageGroups) && body.ageGroups.length > 0) {
    out.age_group = body.ageGroups.map(String).join(" + ");
  } else if (typeof body.age === "number") {
    const a = body.age;
    out.age_group =
      a < 8
        ? "U6-U8"
        : a < 11
          ? "U9-U10"
          : a < 13
            ? "U11-U12"
            : a < 15
              ? "U13-U14"
              : a < 17
                ? "U15-U16"
                : a < 20
                  ? "U17-U19"
                  : `Adult ${a}`;
  }

  // Competition tier — BYP sends 1-5 numeric skillLevel. Camp Finder
  // sends `skillLevels` (string[] of "rec" / "select" / etc).
  const TIER_LABELS = [
    "Rec",
    "Travel",
    "Club",
    "ECNL / MLS Next",
    "Elite",
  ];
  if (Array.isArray(body.skillLevels) && body.skillLevels.length > 0) {
    out.competition_tier = body.skillLevels.map(String).join(" + ");
  } else if (typeof body.skillLevel === "number") {
    const idx = Math.min(Math.max(Math.round(body.skillLevel) - 1, 0), 4);
    out.competition_tier = TIER_LABELS[idx]!;
  }

  // State — Camp Finder sends 2-letter postal code.
  const s = String(body.state ?? "").trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(s)) out.state_override = s;

  return out;
}

// in-memory rate-limit bucket — resets on deploy, sufficient for MVP
const recentByIp = new Map<string, number[]>();
const LIMIT_WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;

function tooMany(ip: string): boolean {
  const now = Date.now();
  const arr = (recentByIp.get(ip) ?? []).filter((t) => now - t < LIMIT_WINDOW_MS);
  arr.push(now);
  recentByIp.set(ip, arr);
  return arr.length > MAX_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (tooMany(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests — try again in a minute." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Silent-drop spam checks. Both return ok:true so bots get a "success"
  // response and never learn what tripped them. Layered defense:
  //   1. Honeypot — an off-screen "website" input bots fill but humans
  //      never see. Forms that opt in include the field; older forms
  //      omit it and pass through unchanged.
  //   2. Timing trap — forms send _loadedAt (ms epoch) at mount;
  //      submissions <2.5s later are almost always automated.
  if (String(body.website || "").trim() !== "") {
    console.log(
      "[clients/inquire] honeypot tripped from IP:", ip,
      "slug:", body.slug,
    );
    return NextResponse.json({ ok: true });
  }
  const loadedAtRaw = body._loadedAt;
  if (typeof loadedAtRaw === "number" && loadedAtRaw > 0) {
    const gap = Date.now() - loadedAtRaw;
    if (gap < 2500) {
      console.log(
        "[clients/inquire] timing-trap tripped from IP:", ip,
        "slug:", body.slug, "gap_ms:", gap,
      );
      return NextResponse.json({ ok: true });
    }
  }

  const slug = String(body.slug || "").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();

  const cfg = SLUG_CONFIG[slug];
  if (!cfg) {
    return NextResponse.json({ ok: false, error: "Unknown site" }, { status: 400 });
  }
  if (!name || !email) {
    return NextResponse.json(
      { ok: false, error: "Name and email are required." },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "That email doesn't look right." },
      { status: 400 },
    );
  }

  // Build a readable owner-alert body. Iterate every body key (except
  // slug/name/email which are summarized in the header) so site-specific
  // fields surface without needing per-slug code here.
  const skipKeys = new Set(["slug", "name", "email", "website", "_loadedAt"]);
  const fieldLines: string[] = [];
  for (const [k, v] of Object.entries(body)) {
    if (skipKeys.has(k)) continue;
    if (v === "" || v === null || v === undefined) continue;
    const label = k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const valueStr = typeof v === "boolean" ? (v ? "Yes" : "No") : String(v);
    fieldLines.push(`${label}: ${valueStr}`);
  }

  const summaryLines = [
    `${cfg.emoji} New inquiry — ${cfg.businessLabel}`,
    "",
    `From: ${name} <${email}>`,
    "",
    "Details:",
    ...(fieldLines.length > 0 ? fieldLines.map((l) => `  • ${l}`) : ["  (no additional fields)"]),
    "",
    `Forward to client: ${cfg.clientEmail}`,
  ];

  const fullMessage = summaryLines.join("\n");
  const subject = `${cfg.emoji} New inquiry — ${cfg.businessLabel} — ${name}`;
  const smsMessage = `${cfg.emoji} ${cfg.businessLabel}\n${name} <${email}>\n→ Check email for details`;

  // Persist as a client_lead so the per-client dashboard + funnel engine
  // can pick it up. Best-effort — if Supabase isn't configured (local
  // dev) we still fire the owner alerts. The audience-segment auto-tag
  // runs on the raw payload; null result surfaces in the dashboard as
  // "needs manual tag" instead of false-confidently bucketing.
  let leadId: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      const audience = detectAudience(slug, body);
      // Source heuristic — the email-capture component posts a
      // "source": "email-capture" field; main inquiry forms don't.
      const source = (body.source as string) || "main-inquiry-form";
      const phone = (body.phone as string) || (body.tel as string) || null;
      // TCPA gate (Rule: migration 20260519). Forms surface an OPTIONAL
      // unchecked SMS-consent checkbox. The funnel runner only sends
      // SMS touches when sms_consent === true. Phone alone is NOT
      // consent — a parent can give us their number for callbacks while
      // still opting out of marketing texts.
      const smsConsent = body.smsConsent === true || body.sms_consent === true;
      const newLead: NewClientLead = {
        client_slug: slug,
        audience_segment: audience,
        name,
        email,
        phone,
        intent: (body.intent as string) || null,
        source,
        raw_payload: body,
        sms_consent: smsConsent,
        sms_consent_at: smsConsent ? new Date().toISOString() : null,
        sms_consent_source: smsConsent ? "form_checkbox" : null,
      };
      const created = await createClientLead(newLead);
      leadId = created.id;

      // Pull zenith-sports player-context fields into top-level columns
      // so the dashboard can filter by gender / age / tier / state
      // without parsing raw_payload JSON. Best-effort — failure here
      // shouldn't kill the lead capture.
      if (slug === "zenith-sports") {
        const ctx = extractZenithContext(body);
        if (Object.keys(ctx).length > 0) {
          try {
            await updateClientLead(created.id, ctx);
          } catch (err) {
            console.error(
              "[clients/inquire] zenith-sports context update failed:",
              err,
            );
          }
        }
      }
    } catch (err) {
      // Don't fail the form submit if the DB write fails — the owner
      // alert below still surfaces the lead.
      console.error("[clients/inquire] client_leads insert failed:", err);
    }
  }

  // Direct send to the canonical client email from SLUG_CONFIG.
  // Unconditional — every slug in SLUG_CONFIG auto-routes to its
  // clientEmail without requiring a client_owners row to be seeded.
  // This is what guarantees the client always gets the lead the moment
  // a form is submitted (Hector, Pine & Particle, every future entry).
  // Ben keeps getting his own copy via sendOwnerEmail() below.
  //
  // Uses sendEmailToWithAlert (Rule 68, locked 2026-05-18 after Hector
  // silent-drop bug) — the wrapper fires sendOwnerAlert SMS automatically
  // if the send returns false (SendGrid suppression / 4xx / network).
  // Without this wrapper, silent failures route 0 alerts → 0 visibility
  // → lost leads.
  const clientOwnerSends: Promise<unknown>[] = [];
  const clientEmailLower = cfg.clientEmail.toLowerCase();
  clientOwnerSends.push(
    sendEmailToWithAlert({
      to: cfg.clientEmail,
      subject: `${cfg.emoji} New lead — ${name}`,
      body: fullMessage,
      fromName: `${cfg.businessLabel} Alerts`,
      clientSlug: slug,
      alertContext: `${cfg.emoji} ${cfg.businessLabel} new-lead forward (lead ${leadId ?? "unsaved"})`,
    }).catch((err) =>
      console.error("[clients/inquire] direct client email threw:", err),
    ),
  );

  // Additional fan-out to client portal owners that have opted into
  // INSTANT email alerts (co-owners, partners, etc. with their own
  // client_owners row). Owners on "digest" wait for the daily roll-up;
  // "off" gets nothing. Skip the canonical clientEmail to avoid
  // double-sending — that's already handled by the direct send above.
  if (isSupabaseConfigured()) {
    try {
      const owners = await listOwnersWithPrefsForClient(slug);
      const audience = detectAudience(slug, body);
      for (const o of owners) {
        if (o.email.toLowerCase() === clientEmailLower) continue; // dedupe
        const filter = o.prefs.instant_audience_filter ?? [];
        if (filter.length > 0 && audience && !filter.includes(audience)) {
          continue; // owner only wants specific audiences
        }
        if (o.prefs.new_lead_email === "instant") {
          const ownerEmail = o.email;
          clientOwnerSends.push(
            sendEmailToWithAlert({
              to: ownerEmail,
              subject: `${cfg.emoji} New lead — ${name}`,
              body: fullMessage,
              fromName: `${cfg.businessLabel} Alerts`,
              clientSlug: slug,
              alertContext: `${cfg.emoji} ${cfg.businessLabel} co-owner forward (lead ${leadId ?? "unsaved"})`,
            }).catch((err) =>
              console.error("[clients/inquire] client-owner email threw:", err),
            ),
          );
        }
        // SMS fan-out is intentionally skipped here — owners' personal
        // numbers + Twilio routing happens in a follow-up sprint when we
        // wire per-client Twilio sub-accounts.
      }
    } catch (err) {
      console.error("[clients/inquire] owner pref fan-out failed:", err);
    }
  }

  await Promise.allSettled([
    // Tag every owner alert with the client_slug so /spending's
    // per-client filter counts these against the right tenant.
    sendOwnerAlert(smsMessage, { clientSlug: slug }).catch((err) =>
      console.error("[clients/inquire] owner SMS failed:", err),
    ),
    sendOwnerEmail({ subject, body: fullMessage, clientSlug: slug }).catch(
      (err) => console.error("[clients/inquire] owner email failed:", err),
    ),
    ...clientOwnerSends,
  ]);

  return NextResponse.json({ ok: true, leadId });
}
