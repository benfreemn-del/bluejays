import { NextRequest, NextResponse } from "next/server";
import { getJob, type ClientJob } from "@/lib/client-jobs";
import { bookJob } from "@/lib/ghn-booking";
import { scheduleTokenValid } from "@/lib/ghn-notify";
import { GCAL_APP_URL, JOB_HOURS, START_TIMES, confirmText, dayKey, firstName, gcalLink, hm12, mt, nextWorkday, timeKey } from "@/lib/ghn-schedule";
import { esc, tapPage } from "@/lib/ghn-tap-page";

/**
 * One-tap "Schedule it" from Dalton's phone alert or work order email.
 *   GET  → pick a day, time and length. Once booked, shows "Add to Google
 *          Calendar" and a pre-written confirmation text.
 *   POST → saves it to the job board, then redirects back to GET so a
 *          refresh can't book (or email the customer) twice.
 * The link carries a per-job signed token, so it only works for that job.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SLUG = "ghn-repair";
const PATH = "/api/clients/ghn-repair/jobs/schedule";

async function load(request: NextRequest): Promise<ClientJob | NextResponse> {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/.test(id) || !scheduleTokenValid(id, request.nextUrl.searchParams.get("t")))
    return tapPage("Link not valid", "<h1>Link not valid</h1><p>Open the job from your job board instead.</p>", 401);
  const job = await getJob(SLUG, id);
  if (!job) return tapPage("Job not found", "<h1>Job not found</h1><p>It may have been deleted.</p>", 404);
  if (job.status === "done" || job.status === "cancelled")
    return tapPage("Job closed", `<h1>Already ${job.status === "done" ? "done" : "cancelled"}</h1><p><b>${esc(job.customer_name)}</b></p><p>To book it again, tap Reopen on your job board first.</p>`);
  return job;
}

const self = (request: NextRequest, extra = "") => {
  const q = new URLSearchParams({ id: request.nextUrl.searchParams.get("id") ?? "", t: request.nextUrl.searchParams.get("t") ?? "" });
  return `${PATH}?${q}${extra}`;
};

function who(job: ClientJob) {
  return `<p><b>${esc(job.customer_name)}</b>${job.machine ? ` · ${esc(job.machine)}` : ""}${job.town ? `<br>📍 ${esc(job.town)}` : ""}${job.preferred ? `<br>🗓 Wants: ${esc(job.preferred)}` : ""}</p>`;
}

function form(request: NextRequest, job: ClientJob) {
  const date = job.scheduled_at ? dayKey(job.scheduled_at) : nextWorkday();
  const time = job.scheduled_at ? timeKey(job.scheduled_at) : "08:00";
  const est = String(job.est_hours ?? 2);
  const opt = (v: string, label: string, sel: string) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(label)}</option>`;
  const times = START_TIMES.includes(time) ? START_TIMES : [time, ...START_TIMES];
  const hours = JOB_HOURS.includes(est) ? JOB_HOURS : [est, ...JOB_HOURS];
  return `<form method="post" action="${esc(self(request))}">
<label>Day<input type="date" name="date" value="${date}" required></label>
<div class="two"><label>Start (Mountain)<select name="time">${times.map((t) => opt(t, hm12(t), time)).join("")}</select></label>
<label>About how long<select name="est">${hours.map((h) => opt(h, `${h} hr${h === "1" ? "" : "s"}`, est)).join("")}</select></label></div>
${job.email ? `<label class="c"><input type="checkbox" name="email" value="1" checked>Email ${esc(firstName(job.customer_name))} the day and time</label>` : ""}
<button>${job.scheduled_at ? "Save the new time" : "Put it on the schedule"}</button></form>`;
}

export async function GET(request: NextRequest) {
  const job = await load(request);
  if (job instanceof NextResponse) return job;

  if (job.status !== "scheduled" || !job.scheduled_at)
    return tapPage("Schedule it", `<h1>Schedule it</h1>${who(job)}<p class="k">PICK A DAY AND TIME</p>${form(request, job)}`);

  const first = firstName(job.customer_name);
  const emailed = request.nextUrl.searchParams.get("emailed");
  const when = mt(job.scheduled_at, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return tapPage(
    "On the schedule",
    `<div class="ok"><h1>On the schedule</h1>${who(job)}<p class="when">${esc(when)} · ~${job.est_hours ?? 2}&nbsp;hr</p>
${emailed === "1" ? `<p>${esc(first)} got an email with the day and time.</p>` : emailed === "0" ? `<p class="warn">It&rsquo;s booked, but the email to ${esc(first)} didn&rsquo;t send. Text them instead.</p>` : ""}</div>
<a class="b main" href="${esc(gcalLink(job))}">Add to Google Calendar</a>
<p>Don&rsquo;t have the app? <a class="t" href="${GCAL_APP_URL}">Get Google Calendar</a>, then come back and tap the button.</p>
${job.phone ? `<a class="b" href="${esc(confirmText(job))}">Text ${esc(first)} the time</a>` : ""}
<details><summary>Change the day or time</summary>${form(request, job)}<p>If it&rsquo;s already on your Google Calendar, move it there too.</p></details>`,
  );
}

export async function POST(request: NextRequest) {
  const job = await load(request);
  if (job instanceof NextResponse) return job;
  const fd = await request.formData().catch(() => null);
  const s = (k: string) => String(fd?.get(k) ?? "");
  const wantsEmail = s("email") === "1" && Boolean(job.email);
  let booked: Awaited<ReturnType<typeof bookJob>>;
  try {
    booked = await bookJob(job.id, { date: s("date"), time: s("time"), estHours: Number(s("est")), emailCustomer: wantsEmail });
  } catch (e) {
    console.error("[ghn-schedule] save failed:", e);
    return tapPage("Didn't save", `<h1>That didn&rsquo;t save</h1><p>Try it again.</p>${form(request, job)}`, 500);
  }
  if (!booked) return tapPage("Pick a day and time", `<h1>Pick a day and time</h1>${who(job)}${form(request, job)}`, 400);
  // Relative on purpose: behind the domain rewrite the request URL isn't always his domain.
  return new NextResponse(null, { status: 303, headers: { location: self(request, wantsEmail ? `&emailed=${booked.emailed ? 1 : 0}` : "") } });
}
