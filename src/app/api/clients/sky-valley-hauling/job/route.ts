import { NextRequest, NextResponse } from "next/server";
import { sendEmailToWithAlert, sendOwnerAlert, sendOwnerEmail } from "@/lib/alerts";
import { createClientLead } from "@/lib/client-leads";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

/**
 * POST /api/clients/sky-valley-hauling/job
 *
 * Photo quote request from the Sky Valley site, adapted from the Go
 * Getter's job route: up to 6 photos, a city, and a phone OR an email.
 *
 * Flow: spam checks → photos to Supabase storage → client_leads row →
 * job card email (with photo links) + Ben's copy + Ben's SMS ping.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 30;

const SLUG = "sky-valley-hauling";
// Preview: leads land in BlueJays' inbox. Flip to the owner's email (we
// don't have one yet) the day Sky Valley signs.
const CLIENT_EMAIL = "bluejaycontactme@gmail.com";
const LABEL = "Sky Valley Hauling & Transport (Monroe, WA)";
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

const str = (fd: FormData, k: string, max = 2000) =>
  String(fd.get(k) ?? "").trim().slice(0, max);

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, error: "Too many tries. Give it a minute." }, { status: 429 });
  }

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
  if (!phone && !email) {
    return NextResponse.json({ ok: false, error: "Leave a phone number or email so we can reach you." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "That email doesn't look right." }, { status: 400 });
  }

  if (!str(fd, "town", 80)) {
    return NextResponse.json({ ok: false, error: "Which city is the pickup in?" }, { status: 400 });
  }

  const fields = {
    contact_by: str(fd, "contact_by", 20),
    services: str(fd, "services", 400),
    details: str(fd, "details"),
    trailer_list: str(fd, "load", 300),
    estimate: str(fd, "estimate", 80),
    address: str(fd, "address", 200),
    town: str(fd, "town", 80),
    timing: str(fd, "timing", 80),
    where_it_is: str(fd, "access", 80),
  };

  // ── Photos ──
  const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0).slice(0, MAX_PHOTOS);
  const photoUrls: string[] = [];
  let photoNote = "";
  if (files.length) {
    if (!isSupabaseConfigured()) {
      photoNote = `${files.length} photo(s) attached but storage isn't configured here, so they were not saved.`;
    } else {
      const supabase = getSupabase();
      await supabase.storage.createBucket(BUCKET, { public: true }).catch(() => undefined);
      const folder = `${SLUG}/jobs/${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      for (const [i, f] of files.entries()) {
        if (f.size > MAX_BYTES || !OK_MIME.test(f.type || "image/jpeg")) continue;
        const ext = (f.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
        const path = `${folder}/photo-${i + 1}.${ext}`;
        const { error } = await supabase.storage
          .from(BUCKET)
          .upload(path, Buffer.from(await f.arrayBuffer()), { contentType: f.type || "image/jpeg", upsert: false });
        if (error) {
          console.error("[sky-valley/job] photo upload failed:", error.message);
          continue;
        }
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        if (data?.publicUrl) photoUrls.push(data.publicUrl);
      }
      if (photoUrls.length < files.length) {
        photoNote = `${files.length - photoUrls.length} photo(s) could not be saved. Ask the customer to text them.`;
      }
    }
  }

  // ── Job card ──
  const line = (label: string, v: string) => (v ? `  • ${label}: ${v}` : null);
  const card = [
    `🏔️ New job request — ${LABEL}`,
    "",
    `From: ${name}`,
    phone ? `Phone: ${phone}` : null,
    email ? `Email: ${email}` : null,
    fields.contact_by ? `Wants a: ${fields.contact_by}` : null,
    "",
    "The job:",
    line("What's going", fields.services),
    line("Details", fields.details),
    line("Loaded on the trailer", fields.trailer_list),
    line("Calculator showed", fields.estimate),
    line("Where it's sitting", fields.where_it_is),
    line("Address", [fields.address, fields.town].filter(Boolean).join(", ")),
    line("When", fields.timing),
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
        intent: fields.services || "junk removal",
        source: "job-form",
        raw_payload: { ...fields, name, phone, email, photos: photoUrls },
        sms_consent: false,
      });
      leadId = created.id;
    } catch (err) {
      console.error("[sky-valley/job] client_leads insert failed:", err);
    }
  }

  const who = phone || email;
  const [forward, copy] = await Promise.allSettled([
    sendEmailToWithAlert({
      to: CLIENT_EMAIL,
      subject: `🏔️ New job — ${name}${fields.town ? ` (${fields.town})` : ""}${photoUrls.length ? ` · ${photoUrls.length} photo${photoUrls.length > 1 ? "s" : ""}` : ""}`,
      body: card,
      fromName: "Sky Valley Website",
      clientSlug: SLUG,
      replyTo: email || undefined,
      alertContext: `🏔️ Sky Valley job-form forward (lead ${leadId ?? "unsaved"})`,
    }),
    sendOwnerEmail({ subject: `🏔️ New job — ${LABEL} — ${name}`, body: card, clientSlug: SLUG }),
    sendOwnerAlert(`🏔️ Sky Valley job\n${name} · ${who}\n${photoUrls.length} photo(s) → check email`, { clientSlug: SLUG }),
  ]);

  // Never tell a customer "got it" when nobody did.
  const emailed = [forward, copy].some((r) => r.status === "fulfilled" && r.value);
  if (!leadId && !emailed) {
    console.error("[sky-valley/job] request not saved and not emailed");
    return NextResponse.json(
      { ok: false, error: "That didn't go through on our end. Please call or text 425-350-7988." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, leadId, photos: photoUrls.length });
}
