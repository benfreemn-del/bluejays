import type { ClientJob } from "@/lib/client-jobs";
import { appleMapsLink, firstName, pinCoords } from "@/lib/ghn-schedule";

/** Calendar file for a booked job. On iPhone it opens Apple Calendar's "Add" sheet. */

// RFC 5545: escape text values, and fold lines at 75 bytes.
const text = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const bytes = (v: string) => new TextEncoder().encode(v).length;
function fold(line: string) {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (bytes(cur + ch) > 74) {
      out.push(cur);
      cur = " ";
    }
    cur += ch;
  }
  return [...out, cur].join("\r\n");
}
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export type IcsJob = Pick<ClientJob, "id" | "customer_name" | "phone" | "machine" | "issue" | "town" | "maps_link" | "notes" | "scheduled_at" | "est_hours">;

export function jobIcs(j: IcsJob): string | null {
  if (!j.scheduled_at) return null;
  const start = new Date(j.scheduled_at);
  const end = new Date(start.getTime() + (j.est_hours ?? 2) * 3600_000);
  const first = firstName(j.customer_name);
  const pin = pinCoords(j.maps_link);
  const place = j.town || (pin ? "Customer's pin" : "");
  const notes = [
    j.phone && `Phone: ${j.phone}`,
    j.machine && `Machine: ${j.machine}`,
    j.issue && `Problem: ${j.issue}`,
    j.maps_link && `Pin: ${appleMapsLink(j.maps_link, first)}`,
    j.notes && `Notes: ${j.notes}`,
    "From the GHN job board",
  ].filter(Boolean).join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GHN Repair LLC//Job Board//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${j.id}@ghnrepair.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(`${first}${j.machine ? ` · ${j.machine}` : ""}`)}`,
    place && `LOCATION:${text(place)}`,
    // Apple's own tag: puts the pin on the event so he can tap it for directions.
    pin && `X-APPLE-STRUCTURED-LOCATION;VALUE=URI;X-APPLE-RADIUS=100;X-TITLE="${place.replace(/["\r\n]/g, "")}":geo:${pin.lat},${pin.lng}`,
    `DESCRIPTION:${text(notes)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.filter((l): l is string => Boolean(l)).map(fold).join("\r\n") + "\r\n";
}
