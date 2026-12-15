/**
 * GHN Repair scheduling helpers shared by the job board (browser) and the
 * one-tap "Schedule it" page (server). Pure functions only: no server imports.
 */

export const GHN_TZ = "America/Denver";

/**
 * Google Calendar on the App Store. The calendar link below is a universal
 * link (Google lists /calendar/render for its iPhone app), so iOS opens the
 * app when it's installed and the website when it isn't. A web page can't
 * tell which, so we show this link next to the button instead of guessing.
 */
export const GCAL_APP_URL = "https://apps.apple.com/us/app/google-calendar-get-organized/id909319292";

type Booking = {
  customer_name: string;
  phone: string | null;
  machine: string | null;
  issue: string | null;
  town: string | null;
  maps_link: string | null;
  notes: string | null;
  scheduled_at: string | null;
  est_hours: number | null;
};

/** 07:00 to 17:30 in half hours: his regular weekday hours. */
export const START_TIMES = Array.from({ length: 22 }, (_, i) => `${String(7 + Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
export const JOB_HOURS = ["1", "2", "3", "4", "6", "8", "10"];

export const digits = (p: string) => p.replace(/[^\d+]/g, "");
export const firstName = (n: string) => n.split(/[ ·]/)[0] || n;

export function mt(iso: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(iso).toLocaleString("en-US", { timeZone: GHN_TZ, ...opts });
}
/** Mountain calendar day of a moment, as YYYY-MM-DD. */
export function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", { timeZone: GHN_TZ });
}
/** Mountain start time of a moment, as HH:MM (24 hour). */
export function timeKey(iso: string) {
  return mt(iso, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
}
export function hm12(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
/** Next weekday in Mountain time, as YYYY-MM-DD. */
export function nextWorkday() {
  const d = new Date(new Date().toLocaleString("en-US", { timeZone: GHN_TZ }));
  do d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Pre-filled Google Calendar event for a booked job. */
export function gcalLink(j: Booking) {
  if (!j.scheduled_at) return "#";
  const start = new Date(j.scheduled_at);
  const end = new Date(start.getTime() + (j.est_hours ?? 2) * 3600_000);
  const z = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const details = [
    j.phone && `Phone: ${j.phone}`,
    j.machine && `Machine: ${j.machine}`,
    j.issue && `Problem: ${j.issue}`,
    j.maps_link && `Pin: ${j.maps_link}`,
    j.notes && `Notes: ${j.notes}`,
    "From the GHN job board",
  ].filter(Boolean).join("\n");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${firstName(j.customer_name)}${j.machine ? ` · ${j.machine}` : ""}`,
    dates: `${z(start)}/${z(end)}`,
    details,
    location: j.town ?? "",
    ctz: GHN_TZ,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

/** Pre-written confirmation text from Dalton's own phone. */
export function confirmText(j: Booking) {
  if (!j.scheduled_at || !j.phone) return "#";
  const when = mt(j.scheduled_at, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const body = `Hi ${firstName(j.customer_name)}, this is Dalton with GHN Repair. You're on my schedule for ${when}${j.machine ? ` for the ${j.machine}` : ""}. Text me if that doesn't work.`;
  return `sms:${digits(j.phone)}?&body=${encodeURIComponent(body)}`;
}
