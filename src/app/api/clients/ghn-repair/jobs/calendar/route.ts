import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/client-jobs";
import { jobIcs } from "@/lib/ghn-ics";
import { calendarTokenValid } from "@/lib/ghn-notify";
import { tapPage } from "@/lib/ghn-tap-page";

/**
 * Calendar file for one booked job. Served inline as text/calendar, so an
 * iPhone opens Apple Calendar's "Add" sheet. Signed per job like the other
 * alert links. ?demo=1 returns a made-up event for the board preview.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SLUG = "ghn-repair";

function sampleIcs() {
  const d = new Date(Date.now() + 86_400_000);
  d.setUTCHours(15, 0, 0, 0); // 8 AM Mountain in winter
  return jobIcs({
    id: "sample", customer_name: "Sample", phone: "6205550104", machine: "John Deere 1770NT planter", issue: "Row unit monitor errors",
    town: "Sharon Springs", maps_link: "https://www.google.com/maps?q=38.8978,-101.7521", notes: "Just a sample. Delete it any time.",
    scheduled_at: d.toISOString(), est_hours: 3,
  });
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  let ics: string | null;
  if (q.get("demo") === "1") ics = sampleIcs();
  else {
    const id = q.get("id") ?? "";
    if (!/^[0-9a-f-]{36}$/.test(id) || !calendarTokenValid(id, q.get("t")))
      return tapPage("Link not valid", "<h1>Link not valid</h1><p>Open the job from your job board instead.</p>", 401);
    const job = await getJob(SLUG, id);
    if (!job) return tapPage("Job not found", "<h1>Job not found</h1><p>It may have been deleted.</p>", 404);
    ics = jobIcs(job);
  }
  if (!ics) return tapPage("Not booked yet", "<h1>Not booked yet</h1><p>Pick a day and time for this job first.</p>", 409);
  return new NextResponse(ics, {
    headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": 'inline; filename="ghn-job.ics"', "cache-control": "no-store" },
  });
}
