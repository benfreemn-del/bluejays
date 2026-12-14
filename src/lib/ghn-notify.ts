import { createHmac, timingSafeEqual } from "node:crypto";
import { sendEmailToWithAlert } from "@/lib/alerts";
import type { ClientJob } from "@/lib/client-jobs";

/**
 * GHN Repair notifications that don't need carrier SMS registration:
 *
 *  - Pushover push to Dalton's phone for each new request (Call / Text /
 *    Map / On my way links). Needs PUSHOVER_APP_TOKEN + GHN_PUSHOVER_USER;
 *    without them this quietly does nothing. "Down in the field" goes out
 *    as an emergency push that rings through silent mode and repeats every
 *    2 minutes for up to an hour until he acknowledges it.
 *  - "On my way" email to the customer, from a signed one-tap link
 *    (ghnrepair.com/api/clients/ghn-repair/jobs/onmyway?id=..&t=..) or the board.
 */

const SITE = "https://ghnrepair.com";
const BIZ_EMAIL = "ghnrepair@gmail.com";
const BIZ_PHONE = "(620) 282-9726";
const env = (k: string) => (process.env[k] ?? "").replace(/\\n/g, "").trim();
const digits = (p: string) => p.replace(/[^\d+]/g, "");
const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const firstName = (n: string) => n.split(/[ ·]/)[0] || n;

/** Per-job token for the one-tap "On my way" link (keyed off the board key). */
export function onMyWayToken(jobId: string): string {
  return createHmac("sha256", env("GHN_JOBS_KEY") || "unset").update(`onmyway:${jobId}`).digest("base64url").slice(0, 24);
}
export function onMyWayTokenValid(jobId: string, t: string | null): boolean {
  if (!t || !env("GHN_JOBS_KEY")) return false;
  const a = Buffer.from(onMyWayToken(jobId));
  const b = Buffer.from(t);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function onMyWayLink(jobId: string) {
  return `${SITE}/api/clients/ghn-repair/jobs/onmyway?id=${jobId}&t=${onMyWayToken(jobId)}`;
}

/** Pre-written text from Dalton's own phone. */
export function onMyWaySms(job: Pick<ClientJob, "customer_name" | "phone">, etaMin?: number) {
  if (!job.phone) return "";
  const body = `Hi ${firstName(job.customer_name)}, this is Dalton with GHN Repair. I'm on my way${etaMin ? `, about ${etaMin} minutes out` : ""}.`;
  return `sms:${digits(job.phone)}?&body=${encodeURIComponent(body)}`;
}

export async function sendOnMyWayEmail(job: ClientJob, etaMin: number): Promise<boolean> {
  if (!job.email) return false;
  const first = firstName(job.customer_name);
  const eta = etaMin > 0 ? `about ${etaMin} minutes out` : "on my way now";
  const body = [
    `Hi ${first},`,
    "",
    `I'm on my way${job.machine ? ` to the ${job.machine}` : ""}, ${eta}.`,
    `If anything changes, call or text me at ${BIZ_PHONE}.`,
    "",
    "Dalton Richards",
    "GHN Repair LLC",
  ].join("\n");
  return sendEmailToWithAlert({
    to: job.email,
    subject: `Dalton's on his way (${etaMin > 0 ? `about ${etaMin} min` : "now"})`,
    body,
    replyTo: BIZ_EMAIL,
    fromName: "Dalton at GHN Repair",
    clientSlug: "ghn-repair",
    alertContext: `🔧 GHN Repair on-my-way email (job ${job.id})`,
  });
}

export function pushoverConfigured() {
  return Boolean(env("PUSHOVER_APP_TOKEN") && env("GHN_PUSHOVER_USER"));
}

/** Push one request to Dalton's phone. Returns false if not set up or it failed. */
export async function pushNewRequest(job: Pick<ClientJob, "id" | "customer_name" | "phone" | "email" | "town" | "machine" | "issue" | "preferred" | "maps_link" | "priority">, photos = 0): Promise<boolean> {
  if (!pushoverConfigured()) return false;
  const down = /down/i.test(job.priority ?? "");
  const links: string[] = [];
  if (job.phone) {
    links.push(`<a href="tel:${digits(job.phone)}">📞 Call ${esc(firstName(job.customer_name))}</a>`);
    links.push(`<a href="sms:${digits(job.phone)}">💬 Text</a>`);
  }
  if (job.maps_link) links.push(`<a href="${esc(job.maps_link)}">📍 Map pin</a>`);
  links.push(`<a href="${esc(onMyWayLink(job.id))}">🚚 On my way</a>`);
  const lines = [
    job.machine && `<b>${esc(job.machine)}</b>`,
    job.issue && esc(job.issue.slice(0, 300)),
    job.town && `📍 ${esc(job.town)}`,
    job.preferred && `🗓 Wants: ${esc(job.preferred)}`,
    job.phone && `☎ ${esc(job.phone)}`,
    photos ? `📷 ${photos} photo${photos > 1 ? "s" : ""} in the email` : "",
    "",
    links.join("  ·  "),
  ].filter((l): l is string => typeof l === "string");

  const form = new URLSearchParams({
    token: env("PUSHOVER_APP_TOKEN"),
    user: env("GHN_PUSHOVER_USER"),
    title: `${down ? "🚨 DOWN · " : "🔧 "}${job.customer_name}`.slice(0, 250),
    message: lines.join("\n").slice(0, 1024),
    html: "1",
    url: `${SITE}/jobs`,
    url_title: "Open the job board",
    priority: down ? "2" : "1",
    sound: down ? "siren" : "pushover",
  });
  if (down) {
    form.set("retry", "120");
    form.set("expire", "3600");
  }
  try {
    const res = await fetch("https://api.pushover.net/1/messages.json", { method: "POST", body: form });
    if (!res.ok) console.error("[ghn-notify] pushover failed:", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("[ghn-notify] pushover error:", e);
    return false;
  }
}
