import { NextRequest, NextResponse } from "next/server";
import { sendEmailToWithAlert, sendOwnerAlert, sendOwnerEmail } from "@/lib/alerts";
import { createClientLead } from "@/lib/client-leads";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

/**
 * POST /api/clients/ghn-repair/request
 *
 * The service request on the GHN Repair site (Dalton Richards, Sharon
 * Springs KS). Same shape as the Go Getter's job route: multipart with up
 * to 6 photos, phone OR email. Builds a work order: machine (make, model,
 * year, hours, serial), symptoms + fault codes, urgency, GPS pin with a
 * Google Maps link, directions, and the customer.
 *
 * Flow: spam checks → photos to Supabase storage (client-uploads/
 * ghn-repair/requests/...) → client_leads row → work order email + Ben's
 * copy + Ben's SMS ping. "Down in the field" requests get a 🚨 subject.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const SLUG = "ghn-repair";
// Preview: requests land in BlueJays' inbox. Flip to ghnrepair@gmail.com
// the day Dalton says go.
const CLIENT_EMAIL = "bluejaycontactme@gmail.com";
const LABEL = "GHN Repair LLC (Sharon Springs, KS) · Dalton";
const BUCKET = "client-uploads";
const MAX_PHOTOS = 6;
const MAX_BYTES = 8 * 1024 * 1024;
const OK_MIME = /^image\/(jpeg|png|webp|heic|heif|gif)$/;

const hits = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const str = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  if (tooMany(ip)) return NextResponse.json({ ok: false, error: "Too many tries. Give it a minute." }, { status: 429 });

  let fd: FormData;
  try {
    fd = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "That didn't come through. Try again." }, { status: 400 });
  }

  // Silent drops: honeypot + timing trap (bots get a fake success).
  if (str(fd, "website")) return NextResponse.json({ ok: true });
  const loadedAt = Number(str(fd, "_loadedAt"));
  if (loadedAt > 0 && Date.now() - loadedAt < 2500) return NextResponse.json({ ok: true });

  const name = str(fd, "name", 120);
  const phone = str(fd, "phone", 40);
  const email = str(fd, "email", 200).toLowerCase();
  if (!name) return NextResponse.json({ ok: false, error: "What's your name?" }, { status: 400 });
  if (!phone && !email) return NextResponse.json({ ok: false, error: "Leave a phone number or email so Dalton can reach you." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, error: "That email doesn't look right." }, { status: 400 });

  const f = {
    ticket: str(fd, "ticket", 20),
    farm: str(fd, "farm", 120),
    contact_by: str(fd, "contact_by", 20),
    machine: str(fd, "machine", 60),
    make: str(fd, "make", 60),
    model: str(fd, "model", 80),
    year: str(fd, "year", 8),
    hours: str(fd, "hours", 20),
    serial: str(fd, "serial", 60),
    symptoms: str(fd, "symptoms", 400),
    codes: str(fd, "codes", 400),
    details: str(fd, "details"),
    urgency: str(fd, "urgency", 60),
    sitting: str(fd, "sitting", 40),
    gps: str(fd, "gps", 80),
    directions: str(fd, "directions", 300),
    town: str(fd, "town", 80),
  };
  const coords = f.gps.match(/^(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  const mapsLink = coords ? `https://www.google.com/maps?q=${coords[1]},${coords[2]}` : "";
  const down = /down in the field/i.test(f.urgency);

  // ── Photos ──
  const files = fd.getAll("photos").filter((x): x is File => x instanceof File && x.size > 0).slice(0, MAX_PHOTOS);
  const photoUrls: string[] = [];
  let photoNote = "";
  if (files.length) {
    if (!isSupabaseConfigured()) {
      photoNote = `${files.length} photo(s) attached but storage isn't configured here, so they were not saved.`;
    } else {
      const supabase = getSupabase();
      await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => undefined);
      const folder = `${SLUG}/requests/${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      for (const [i, file] of files.entries()) {
        if (file.size > MAX_BYTES || !OK_MIME.test(file.type || "image/jpeg")) continue;
        const ext = (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
        const path = `${folder}/photo-${i + 1}.${ext}`;
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type || "image/jpeg", upsert: false });
        if (error) {
          console.error("[ghn-repair/request] photo upload failed:", error.message);
          continue;
        }
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        if (data?.publicUrl) photoUrls.push(data.publicUrl);
      }
      if (photoUrls.length < files.length) photoNote = `${files.length - photoUrls.length} photo(s) could not be saved. Ask the customer to text them.`;
    }
  }

  // ── Work order ──
  const line = (label: string, v: string) => (v ? `  • ${label}: ${v}` : null);
  const unit = [f.year, f.make, f.model].filter(Boolean).join(" ");
  const card = [
    `${down ? "🚨 DOWN IN THE FIELD" : "🔧 New service request"} · ${f.ticket || "work order"} · ${LABEL}`,
    "",
    `From: ${name}${f.farm ? ` (${f.farm})` : ""}`,
    phone ? `Phone: ${phone}` : null,
    email ? `Email: ${email}` : null,
    f.contact_by ? `Wants a: ${f.contact_by}` : null,
    "",
    "The machine:",
    line("Type", f.machine),
    line("Unit", unit),
    line("Hours", f.hours),
    line("Serial / PIN", f.serial),
    "",
    "The problem:",
    line("Priority", f.urgency),
    line("Symptoms", f.symptoms),
    line("Fault codes", f.codes),
    line("Details", f.details),
    "",
    "Where:",
    line("Sitting", f.sitting),
    line("GPS", f.gps),
    line("Map", mapsLink),
    line("Directions", f.directions),
    line("Nearest town", f.town),
    "",
    photoUrls.length ? `Photos (${photoUrls.length}):` : "Photos: none sent",
    ...photoUrls.map((u, i) => `  ${i + 1}. ${u}`),
    photoNote ? `  ⚠ ${photoNote}` : null,
    "",
    `Forward to client: ${CLIENT_EMAIL}`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  let leadId: string | null = null;
  if (isSupabaseConfigured()) {
    try {
      const created = await createClientLead({
        client_slug: SLUG,
        name,
        email: email || null,
        phone: phone || null,
        intent: [f.urgency, f.machine].filter(Boolean).join(" · ") || "service request",
        source: "service-request",
        raw_payload: { ...f, maps: mapsLink, name, phone, email, photos: photoUrls },
        sms_consent: false,
      });
      leadId = created.id;
    } catch (err) {
      console.error("[ghn-repair/request] client_leads insert failed:", err);
    }
  }

  const subject = `${down ? "🚨 DOWN" : "🔧"} ${name}${unit || f.machine ? ` · ${unit || f.machine}` : ""}${f.town ? ` (${f.town})` : ""}${photoUrls.length ? ` · ${photoUrls.length} photo${photoUrls.length > 1 ? "s" : ""}` : ""}`;
  await Promise.allSettled([
    sendEmailToWithAlert({
      to: CLIENT_EMAIL,
      subject,
      body: card,
      fromName: "GHN Repair Website",
      clientSlug: SLUG,
      alertContext: `🔧 GHN Repair request forward (lead ${leadId ?? "unsaved"})`,
    }),
    sendOwnerEmail({ subject: `🔧 ${LABEL} · ${name}`, body: card, clientSlug: SLUG }),
    sendOwnerAlert(`${down ? "🚨" : "🔧"} GHN Repair request\n${name} · ${phone || email}\n${f.urgency || "no priority"} · ${photoUrls.length} photo(s)`, { clientSlug: SLUG }),
  ]);

  return NextResponse.json({ ok: true, leadId, photos: photoUrls.length });
}
