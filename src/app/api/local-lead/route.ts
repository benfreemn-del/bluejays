import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase";
import { createAdLead } from "@/lib/money-maker/inbound";

/** POST /api/local-lead: the /local ad landing form. Public, rate-limited. */
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`local-lead:${ip}`, 5, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ error: "Too many tries. Call or text Ben instead." }, { status: 429 });
  }
  if (!isSupabaseConfigured()) return NextResponse.json({ error: "Try again in a minute." }, { status: 503 });

  let b: Record<string, unknown> = {};
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const str = (k: string, max = 200) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
  // Honeypot: bots fill every field.
  if (str("company_url")) return NextResponse.json({ ok: true });

  const ownerName = str("ownerName", 80);
  const businessName = str("businessName", 120);
  const trade = str("trade", 40) || "general";
  const town = str("town", 60);
  const phone = str("phone", 30);
  const email = str("email", 120).toLowerCase();
  let website = str("website", 200);
  if (website && !/^https?:\/\//i.test(website)) website = `https://${website}`;

  if (!ownerName || !businessName || !town) {
    return NextResponse.json({ error: "Fill in your name, business and town." }, { status: 400 });
  }
  if (phone.replace(/\D/g, "").length < 10) {
    return NextResponse.json({ error: "Add a phone number so Ben can call you." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  }

  const utmRaw = (b.utm && typeof b.utm === "object" ? b.utm : {}) as Record<string, unknown>;
  const utm: Record<string, string> = {};
  for (const [k, v] of Object.entries(utmRaw)) if (typeof v === "string" && /^utm_|^fbclid$|^gclid$/.test(k)) utm[k] = v.slice(0, 120);

  try {
    const r = await createAdLead({
      ownerName,
      businessName,
      trade,
      town,
      phone,
      email: email || undefined,
      website: website || undefined,
      notes: str("notes", 600) || undefined,
      utm,
      fbc: str("fbc", 300) || undefined,
      fbp: str("fbp", 300) || undefined,
      eventId: str("eventId", 80) || undefined,
      ip,
      userAgent: req.headers.get("user-agent") || undefined,
      pageUrl: str("pageUrl", 500) || undefined,
    });
    return NextResponse.json({ ok: true, leadId: r.leadId });
  } catch (e) {
    console.error("[local-lead]", (e as Error).message);
    return NextResponse.json({ error: "Something broke on our end. Text Ben instead." }, { status: 500 });
  }
}
