import { NextRequest, NextResponse } from "next/server";
import { sendEmailToWithAlert, sendOwnerAlert, sendOwnerEmail } from "@/lib/alerts";
import { createClientLead } from "@/lib/client-leads";
import { createJob } from "@/lib/client-jobs";
import { onMyWayLink, pushNewRequest, scheduleLink } from "@/lib/ghn-notify";
import { appleMapsLink } from "@/lib/ghn-schedule";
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
// Work orders go straight to Dalton (connected 2026-12-12, Ben's go).
// Ben still gets his own copy + SMS ping below.
const CLIENT_EMAIL = "ghnrepair@gmail.com";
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
    preferred: str(fd, "preferred", 300),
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
    line("When works", f.preferred),
    "",
    photoUrls.length ? `Photos (${photoUrls.length}):` : "Photos: none sent",
    ...photoUrls.map((u, i) => `  ${i + 1}. ${u}`),
    photoNote ? `  ⚠ ${photoNote}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
  const ownerCard = `${card}\n\nSent to Dalton at: ${CLIENT_EMAIL}`;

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

  // Every request becomes a "new" job on Dalton's board (ghnrepair.com/jobs).
  const jobFields = {
    client_slug: SLUG,
    lead_id: leadId,
    source: "web",
    priority: f.urgency || null,
    customer_name: [name, f.farm].filter(Boolean).join(" · "),
    phone: phone || null,
    email: email || null,
    town: f.town || null,
    machine: unit || f.machine || null,
    issue: [f.symptoms, f.codes && `Codes: ${f.codes}`, f.details].filter(Boolean).join(" · ") || null,
    preferred: f.preferred || null,
    maps_link: mapsLink || null,
    notes: [f.directions && `Directions: ${f.directions}`, photoUrls.length ? `${photoUrls.length} photo(s) in the email` : ""].filter(Boolean).join(" · ") || null,
  };
  const jobId = await createJob(jobFields);
  // Phone alert (Pushover) with Call / Text / Map / Schedule it / On my way links.
  if (jobId) await pushNewRequest({ id: jobId, ...jobFields }, photoUrls.length).catch(() => false);

  const subject = `${down ? "🚨 DOWN" : "🔧"} ${name}${unit || f.machine ? ` · ${unit || f.machine}` : ""}${f.town ? ` (${f.town})` : ""}${photoUrls.length ? ` · ${photoUrls.length} photo${photoUrls.length > 1 ? "s" : ""}` : ""}`;
  await Promise.allSettled([
    sendEmailToWithAlert({
      to: CLIENT_EMAIL,
      subject,
      body: card,
      html: workOrderHtml({ ...f, name, phone, email, unit, mapsLink, down, photoUrls, photoNote, schedule: jobId ? scheduleLink(jobId) : "", onMyWay: jobId ? onMyWayLink(jobId) : "" }),
      replyTo: email || undefined,
      fromName: "GHN Repair Website",
      clientSlug: SLUG,
      alertContext: `🔧 GHN Repair request forward (lead ${leadId ?? "unsaved"})`,
    }),
    sendOwnerEmail({ subject: `🔧 ${LABEL} · ${name}`, body: ownerCard, clientSlug: SLUG }),
    sendOwnerAlert(`${down ? "🚨" : "🔧"} GHN Repair request\n${name} · ${phone || email}\n${f.urgency || "no priority"} · ${photoUrls.length} photo(s)`, { clientSlug: SLUG }),
  ]);

  return NextResponse.json({ ok: true, leadId, photos: photoUrls.length });
}

// ── The work order email Dalton gets (inline styles only: Gmail strips <style>) ──
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const digits = (v: string) => v.replace(/[^\d+]/g, "");

function workOrderHtml(w: {
  ticket: string; name: string; farm: string; phone: string; email: string; contact_by: string;
  machine: string; unit: string; hours: string; serial: string;
  urgency: string; symptoms: string; codes: string; details: string;
  sitting: string; gps: string; mapsLink: string; directions: string; town: string;
  down: boolean; photoUrls: string[]; photoNote: string; schedule: string; onMyWay: string;
}) {
  const row = (label: string, v: string, mono = false) =>
    v
      ? `<tr><td style="padding:7px 0;border-bottom:1px dashed #d6cfbf;width:120px;vertical-align:top;font:600 11px/1.4 Consolas,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;color:#7a7466">${label}</td><td style="padding:7px 0;border-bottom:1px dashed #d6cfbf;font:${mono ? "600 14px/1.45 Consolas,Menlo,monospace" : "15px/1.45 Arial,Helvetica,sans-serif"};color:#14160f">${esc(v).replace(/\n/g, "<br>")}</td></tr>`
      : "";
  const section = (title: string, rows: string) =>
    rows ? `<div style="margin:18px 0 4px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#3f7d1c">${title}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rows}</table>` : "";
  const btn = (href: string, label: string, dark = false) =>
    `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border-radius:8px;background:${dark ? "#14160f" : "#8fe04e"};color:${dark ? "#ece7da" : "#0b0d0a"};font:700 15px/1 Arial,Helvetica,sans-serif;text-decoration:none">${label}</a>`;
  const tel = digits(w.phone);
  const buttons = [
    tel ? btn(`tel:${tel}`, `Call ${esc(w.name.split(" ")[0])}`) : "",
    tel ? btn(`sms:${tel}`, "Text back", true) : "",
    w.email ? btn(`mailto:${w.email}?subject=${encodeURIComponent(`GHN Repair ${w.ticket || "work order"}`)}`, "Email back", true) : "",
    w.mapsLink ? btn(appleMapsLink(w.mapsLink, w.name.split(" ")[0]), "Open the pin in Maps", true) : "",
    w.schedule ? btn(w.schedule, "📅 Schedule it", true) : "",
    w.onMyWay ? btn(w.onMyWay, "🚚 On my way", true) : "",
  ].join("");
  const photos = w.photoUrls.length
    ? `<div style="margin:18px 0 6px;font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#3f7d1c">Photos (${w.photoUrls.length}) · tap to open full size</div>` +
      w.photoUrls.map((u) => `<a href="${esc(u)}"><img src="${esc(u)}" width="160" alt="Customer photo" style="width:160px;height:auto;margin:0 6px 6px 0;border-radius:6px;border:1px solid #d6cfbf"></a>`).join("")
    : "";
  return `<div style="background:#0b0d0a;padding:20px 12px">
<div style="max-width:600px;margin:0 auto">
  <div style="padding:0 4px 12px;font:800 13px/1 Arial,Helvetica,sans-serif;letter-spacing:.2em;color:#8fe04e">GHN REPAIR LLC · WORK ORDER</div>
  ${w.down ? `<div style="background:#e5483b;color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;font:800 16px/1.3 Arial,Helvetica,sans-serif;letter-spacing:.04em">🚨 DOWN IN THE FIELD. The machine is stopped.</div>` : ""}
  <div style="background:#f4efe3;border-radius:${w.down ? "0 0 10px 10px" : "10px"};padding:20px 20px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td style="font:800 22px/1.2 Arial,Helvetica,sans-serif;color:#14160f">${esc(w.name)}${w.farm ? `<div style="font:15px/1.4 Arial,Helvetica,sans-serif;color:#5a5548">${esc(w.farm)}</div>` : ""}</td>
      <td align="right" style="font:700 13px/1.3 Consolas,Menlo,monospace;color:#7a7466;white-space:nowrap">${esc(w.ticket || "")}</td>
    </tr></table>
    <div style="margin:6px 0 14px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#14160f">${[w.phone && esc(w.phone), w.email && esc(w.email), w.contact_by && `prefers ${esc(w.contact_by.toLowerCase())}`].filter(Boolean).join(" · ")}</div>
    ${buttons}
    ${section("The machine", row("Type", w.machine) + row("Unit", w.unit) + row("Hours", w.hours) + row("Serial / PIN", w.serial, true))}
    ${section("The problem", row("Priority", w.urgency) + row("Symptoms", w.symptoms) + row("Fault codes", w.codes, true) + row("Details", w.details))}
    ${section("Where it is", row("Sitting", w.sitting) + row("GPS pin", w.gps, true) + row("Directions", w.directions) + row("Nearest town", w.town))}
    ${photos}
    ${w.photoNote ? `<div style="margin-top:10px;font:14px/1.45 Arial,Helvetica,sans-serif;color:#a5331f">⚠ ${esc(w.photoNote)}</div>` : ""}
  </div>
  <div style="padding:12px 4px 0;font:12px/1.5 Arial,Helvetica,sans-serif;color:#8d8879">From the service request form on your website. Hit Reply to answer ${w.email ? "the customer directly" : "(no customer email was left, so call or text them)"}.</div>
</div></div>`;
}
