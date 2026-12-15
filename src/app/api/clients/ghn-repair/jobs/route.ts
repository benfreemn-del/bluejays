import { NextRequest, NextResponse } from "next/server";
import { createJob, getJob, jobsKeyValid, listJobs, updateJob, type ClientJob } from "@/lib/client-jobs";
import { isSupabaseConfigured } from "@/lib/supabase";
import { bookJob } from "@/lib/ghn-booking";
import { calendarPath, sendOnMyWayEmail } from "@/lib/ghn-notify";

/**
 * Dalton's job board API (ghnrepair.com/jobs).
 *   GET    → open jobs + the last 30 days of finished ones
 *   POST   → add a job by hand (from a call or text)
 *   PATCH  → { id, action: "schedule" | "unschedule" | "done" | "reopen" | "cancel" | "notes", ... }
 * Every call needs the board key in the x-jobs-key header.
 *
 * Times: Dalton works on Mountain time (Sharon Springs, Wallace County).
 * The board sends a wall-clock date + time; bookJob converts from America/Denver.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SLUG = "ghn-repair";
const TZ = "America/Denver";

/** The board can't sign links itself, so each job carries its calendar link. */
const forBoard = (j: ClientJob) => ({ ...j, calendar_url: calendarPath(j.id) });

function denied() {
  return NextResponse.json({ ok: false, error: "This link isn't valid. Ask Ben for the job board link." }, { status: 401 });
}

export async function GET(request: NextRequest) {
  if (!jobsKeyValid(SLUG, request.headers.get("x-jobs-key"))) return denied();
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: false, error: "Storage isn't set up." }, { status: 503 });
  try {
    return NextResponse.json({ ok: true, jobs: (await listJobs(SLUG)).map(forBoard) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Couldn't load jobs." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!jobsKeyValid(SLUG, request.headers.get("x-jobs-key"))) return denied();
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const s = (k: string, max = 500) => String(b[k] ?? "").trim().slice(0, max);
  const name = s("customer_name", 120);
  if (!name) return NextResponse.json({ ok: false, error: "Who's the customer?" }, { status: 400 });
  const id = await createJob({
    client_slug: SLUG,
    source: ["call", "text", "other"].includes(s("source")) ? s("source") : "call",
    priority: s("priority", 60) || null,
    customer_name: name,
    phone: s("phone", 40) || null,
    email: s("email", 200).toLowerCase() || null,
    town: s("town", 80) || null,
    machine: s("machine", 120) || null,
    issue: s("issue", 1000) || null,
    preferred: s("preferred", 300) || null,
    notes: s("notes", 1000) || null,
  });
  if (!id) return NextResponse.json({ ok: false, error: "That didn't save. Try again." }, { status: 500 });
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(request: NextRequest) {
  if (!jobsKeyValid(SLUG, request.headers.get("x-jobs-key"))) return denied();
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(b.id ?? "");
  const action = String(b.action ?? "");
  const job = id ? await getJob(SLUG, id) : null;
  if (!job) return NextResponse.json({ ok: false, error: "Job not found." }, { status: 404 });

  try {
    let updated: ClientJob | null = null;
    let emailed = false;
    if (action === "schedule") {
      const booked = await bookJob(id, {
        date: String(b.date ?? ""),
        time: String(b.time ?? ""),
        estHours: Number(b.est_hours),
        emailCustomer: b.email_customer === true,
      });
      if (!booked) return NextResponse.json({ ok: false, error: "Pick a day and a time." }, { status: 400 });
      ({ job: updated, emailed } = booked);
    } else if (action === "unschedule") {
      updated = await updateJob(SLUG, id, { status: "new", scheduled_at: null });
    } else if (action === "done") {
      updated = await updateJob(SLUG, id, { status: "done", done_at: new Date().toISOString() });
    } else if (action === "reopen") {
      updated = await updateJob(SLUG, id, { status: job.scheduled_at ? "scheduled" : "new", done_at: null });
    } else if (action === "cancel") {
      updated = await updateJob(SLUG, id, { status: "cancelled" });
    } else if (action === "onmyway") {
      const eta = Math.max(0, Math.min(240, Number(b.eta) || 0));
      emailed = await sendOnMyWayEmail(job, eta);
      if (!emailed) return NextResponse.json({ ok: false, error: "The email didn't send. Text them instead." }, { status: 502 });
      const stamp = new Date().toLocaleString("en-US", { timeZone: TZ, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
      updated = await updateJob(SLUG, id, { notes: [job.notes, `On-my-way email sent ${stamp}${eta ? ` (about ${eta} min)` : ""}`].filter(Boolean).join(" · ").slice(0, 2000) });
    } else if (action === "notes") {
      updated = await updateJob(SLUG, id, { notes: String(b.notes ?? "").slice(0, 2000) || null });
    } else {
      return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
    }
    return NextResponse.json({ ok: true, job: updated && forBoard(updated), emailed });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : "Update failed." }, { status: 500 });
  }
}
