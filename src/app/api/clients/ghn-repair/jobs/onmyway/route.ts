import { NextRequest, NextResponse } from "next/server";
import { getJob, updateJob, type ClientJob } from "@/lib/client-jobs";
import { onMyWaySms, onMyWayTokenValid, sendOnMyWayEmail } from "@/lib/ghn-notify";

/**
 * One-tap "On my way" from Dalton's phone alert.
 *   GET  → a small page: pick how far out, then email the customer (if they
 *          left an email) or text them from his own phone.
 *   POST → sends the email and notes it on the job.
 * The link carries a per-job signed token, so it only works for that job.
 * Sending happens on POST, never on GET, so link previews can't fire it.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SLUG = "ghn-repair";
const TZ = "America/Denver";
const ETAS = [15, 30, 45, 60, 90];
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(title: string, inner: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title>
<style>
body{margin:0;background:#0b0d0a;color:#ece7da;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:480px;margin:0 auto;padding:28px 18px 48px}
h1{font-size:26px;margin:0 0 4px;color:#fff;text-transform:uppercase;letter-spacing:.01em}
p{margin:6px 0;color:#ece7dacc}
.k{font:600 12px/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;color:#8fe04e;margin:22px 0 8px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
button,a.b{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:12px;border:0;font:700 16px system-ui,sans-serif;text-decoration:none;cursor:pointer}
button{background:#8fe04e;color:#0b0d0a;width:100%}
a.b{background:#ffffff14;color:#fff;margin-top:8px}
.ok{border:1px solid #8fe04e66;background:#8fe04e14;border-radius:14px;padding:16px;margin-top:14px}
</style></head><body><main>${inner}</main></body></html>`;
  return new NextResponse(html, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

async function load(request: NextRequest): Promise<ClientJob | NextResponse> {
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const t = request.nextUrl.searchParams.get("t");
  if (!/^[0-9a-f-]{36}$/.test(id) || !onMyWayTokenValid(id, t)) return page("Link not valid", "<h1>Link not valid</h1><p>Open the job from your job board instead.</p>", 401);
  const job = await getJob(SLUG, id);
  if (!job) return page("Job not found", "<h1>Job not found</h1><p>It may have been deleted.</p>", 404);
  return job;
}

function smsButtons(job: ClientJob) {
  if (!job.phone) return "";
  return `<p class="k">OR TEXT ${esc(job.customer_name.split(/[ ·]/)[0].toUpperCase())} FROM YOUR PHONE</p>
<div class="grid">${ETAS.slice(0, 3).map((m) => `<a class="b" href="${esc(onMyWaySms(job, m))}">${m} min</a>`).join("")}</div>
<a class="b" href="${esc(onMyWaySms(job))}">Text &ldquo;on my way&rdquo;</a>`;
}

export async function GET(request: NextRequest) {
  const job = await load(request);
  if (job instanceof NextResponse) return job;
  const qs = request.nextUrl.search;
  const header = `<h1>On my way</h1><p><b>${esc(job.customer_name)}</b>${job.machine ? ` · ${esc(job.machine)}` : ""}${job.town ? `<br>📍 ${esc(job.town)}` : ""}</p>`;
  const emailPart = job.email
    ? `<p class="k">EMAIL THEM: HOW FAR OUT ARE YOU?</p>
<form method="post" action="/api/clients/ghn-repair/jobs/onmyway${esc(qs)}"><div class="grid">${ETAS.map((m) => `<button name="eta" value="${m}">${m} min</button>`).join("")}<button name="eta" value="0">Leaving now</button></div></form>`
    : `<p class="k">NO EMAIL ON THIS ONE</p><p>They didn&rsquo;t leave an email, so text them below.</p>`;
  return page("On my way", header + emailPart + smsButtons(job));
}

export async function POST(request: NextRequest) {
  const job = await load(request);
  if (job instanceof NextResponse) return job;
  const fd = await request.formData().catch(() => null);
  const eta = Math.max(0, Math.min(240, Number(fd?.get("eta") ?? 0) || 0));
  const sent = await sendOnMyWayEmail(job, eta);
  const stamp = new Date().toLocaleString("en-US", { timeZone: TZ, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (sent) {
    const note = `On-my-way email sent ${stamp}${eta ? ` (about ${eta} min)` : ""}`;
    await updateJob(SLUG, job.id, { notes: [job.notes, note].filter(Boolean).join(" · ").slice(0, 2000) }).catch(() => null);
  }
  return page(
    sent ? "Sent" : "Didn't send",
    sent
      ? `<div class="ok"><h1>Sent</h1><p>${esc(job.customer_name.split(/[ ·]/)[0])} got an email that you&rsquo;re ${eta ? `about ${eta} minutes out` : "on your way"}.</p></div>${smsButtons(job)}`
      : `<h1>Email didn&rsquo;t send</h1><p>Text them instead:</p>${smsButtons(job)}`,
  );
}
