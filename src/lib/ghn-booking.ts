import { sendEmailToWithAlert } from "@/lib/alerts";
import { updateJob, type ClientJob } from "@/lib/client-jobs";
import { GHN_TZ, firstName, mt } from "@/lib/ghn-schedule";

/** Puts a job on Dalton's schedule. Used by the board and the alert's "Schedule it" page. */

const SLUG = "ghn-repair";
const BIZ_EMAIL = "ghnrepair@gmail.com";

/** "2026-12-15" + "09:30" on Mountain wall-clock → UTC ISO string. */
function mountainToIso(date: string, time: string): string | null {
  const m = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const t = time.match(/^(\d{1,2}):(\d{2})$/);
  if (!m || !t) return null;
  const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2]);
  // Offset of Denver at that moment (handles daylight time).
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: GHN_TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(asUtc));
  const g = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const shown = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"));
  const offset = shown - asUtc; // negative for Mountain
  return new Date(asUtc - offset).toISOString();
}

async function confirmToCustomer(job: ClientJob) {
  if (!job.email || !job.scheduled_at) return false;
  const when = mt(job.scheduled_at, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
  const body = [
    `Hi ${firstName(job.customer_name) || "there"},`,
    "",
    `You're on my schedule for ${when} (Mountain time)${job.machine ? ` for the ${job.machine}` : ""}.`,
    "If that doesn't work, reply to this email or call or text me at (620) 282-9726.",
    "",
    "Dalton Richards",
    "GHN Repair LLC",
  ].join("\n");
  return sendEmailToWithAlert({
    to: job.email,
    subject: `You're on the schedule: ${when}`,
    body,
    replyTo: BIZ_EMAIL,
    fromName: "Dalton at GHN Repair",
    clientSlug: SLUG,
    alertContext: `🔧 GHN Repair schedule confirmation (job ${job.id})`,
  });
}

/** Returns null when the day or time isn't usable. Throws if the save fails. */
export async function bookJob(id: string, b: { date: string; time: string; estHours: number; emailCustomer: boolean }) {
  const iso = mountainToIso(b.date, b.time);
  if (!iso) return null;
  const job = await updateJob(SLUG, id, {
    status: "scheduled",
    scheduled_at: iso,
    est_hours: Number.isFinite(b.estHours) && b.estHours > 0 ? Math.min(b.estHours, 24) : 2,
    done_at: null,
  });
  // The booking is saved either way; a failed email is reported, not thrown.
  const emailed = b.emailCustomer && job ? await confirmToCustomer(job).catch(() => false) : false;
  return { job, emailed };
}
