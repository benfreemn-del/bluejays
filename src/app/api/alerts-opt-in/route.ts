import { NextRequest, NextResponse } from "next/server";
import { sendOwnerEmail } from "@/lib/alerts";
import { ALERT_SMS_CONFIRMATION, ALERT_SMS_CONSENT } from "@/lib/alert-sms-consent";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

/**
 * POST /api/alerts-opt-in
 *
 * Records a business owner's consent to lead-alert texts (the /alerts page)
 * in sms_alert_optins, with the exact consent wording, IP and user agent as
 * the A2P proof of opt-in. Then sends the opt-in confirmation text and
 * emails Ben. The confirmation text only delivers once the Twilio campaign
 * is approved; until then the row records the failure status.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

// Env values on Vercel were saved with a trailing literal "\n"; strip it.
const env = (k: string) => (process.env[k] ?? "").replace(/\\n/g, "").trim();

function toE164(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (d.length === 10) return `+1${d}`;
  if (d.length === 11 && d.startsWith("1")) return `+${d}`;
  return null;
}

async function sendConfirmation(to: string): Promise<{ sid: string | null; status: string }> {
  const sid = env("TWILIO_ACCOUNT_SID");
  const token = env("TWILIO_AUTH_TOKEN");
  const from = env("TWILIO_PHONE_NUMBER");
  if (!sid || !token || !from) return { sid: null, status: "not_configured" };
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: from, Body: ALERT_SMS_CONFIRMATION }),
    });
    const j = (await res.json().catch(() => ({}))) as { sid?: string; status?: string; message?: string };
    return { sid: j.sid ?? null, status: res.ok ? j.status ?? "queued" : `error: ${j.message ?? res.status}` };
  } catch (e) {
    return { sid: null, status: `error: ${e instanceof Error ? e.message : "send failed"}` };
  }
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: "Too many tries. Give it a minute." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "That didn't come through. Try again." }, { status: 400 });
  }

  // Honeypot: bots get a quiet success.
  if (String(body.website ?? "").trim()) return NextResponse.json({ ok: true });

  const business = String(body.business ?? "").trim().slice(0, 120);
  const name = String(body.name ?? "").trim().slice(0, 120);
  const phone = toE164(String(body.phone ?? ""));
  if (!business) return NextResponse.json({ ok: false, error: "What's the business name?" }, { status: 400 });
  if (!name) return NextResponse.json({ ok: false, error: "What's your name?" }, { status: 400 });
  if (!phone) return NextResponse.json({ ok: false, error: "Enter a 10-digit US mobile number." }, { status: 400 });
  if (body.agree !== true) return NextResponse.json({ ok: false, error: "Tick the box to sign up for texts." }, { status: 400 });

  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Sign-up is down right now. Try again later." }, { status: 503 });

  const db = getSupabase();
  const { data, error } = await db
    .from("sms_alert_optins")
    .insert({
      business_name: business,
      owner_name: name,
      phone,
      consent_text: ALERT_SMS_CONSENT,
      ip,
      user_agent: (request.headers.get("user-agent") ?? "").slice(0, 400),
    })
    .select("id")
    .single();
  if (error || !data) {
    console.error("[alerts-opt-in] insert failed:", error?.message);
    return NextResponse.json({ ok: false, error: "That didn't save. Try again." }, { status: 500 });
  }

  const conf = await sendConfirmation(phone);
  await db.from("sms_alert_optins").update({ confirmation_sid: conf.sid, confirmation_status: conf.status }).eq("id", data.id);

  await sendOwnerEmail({
    subject: `📲 Lead-alert texts: ${business} signed up`,
    body: `${name} (${business}) opted in to lead-alert texts at ${phone.slice(0, -4)}XXXX.\nConfirmation text: ${conf.status}\nRecord: sms_alert_optins ${data.id}`,
  });

  return NextResponse.json({ ok: true });
}
