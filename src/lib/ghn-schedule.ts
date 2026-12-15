/**
 * GHN Repair scheduling helpers shared by the job board (browser) and the
 * one-tap "Schedule it" page (server). Pure functions only: no server imports.
 */

export const GHN_TZ = "America/Denver";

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

/**
 * The customer's GPS pin, read from the stored Google Maps link (?q=lat,lng).
 * Dalton uses Apple Maps, so his buttons open the pin there.
 */
export function pinCoords(mapsLink: string | null) {
  const m = (mapsLink ?? "").match(/[?&]q=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  return m ? { lat: m[1], lng: m[2] } : null;
}
export function appleMapsLink(mapsLink: string | null, label: string) {
  const c = pinCoords(mapsLink);
  return c ? `https://maps.apple.com/?ll=${c.lat},${c.lng}&q=${encodeURIComponent(label)}` : mapsLink ?? "";
}

/** Pre-written confirmation text from Dalton's own phone. */
export function confirmText(j: Booking) {
  if (!j.scheduled_at || !j.phone) return "#";
  const when = mt(j.scheduled_at, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const body = `Hi ${firstName(j.customer_name)}, this is Dalton with GHN Repair. You're on my schedule for ${when}${j.machine ? ` for the ${j.machine}` : ""}. Text me if that doesn't work.`;
  return `sms:${digits(j.phone)}?&body=${encodeURIComponent(body)}`;
}
