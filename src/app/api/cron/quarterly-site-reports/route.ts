import { NextRequest, NextResponse } from "next/server";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { sendEmailTo, sendOwnerEmail } from "@/lib/alerts";
import { logHeartbeat } from "@/lib/cron-heartbeat";
import { buildQuarterlyReport, previousQuarter, renderQuarterlyReport } from "@/lib/quarterly-site-report";

/**
 * /api/cron/quarterly-site-reports
 *
 * Quarterly website report for every website client (Ben 2026-12-12).
 * Schedule: 2nd of Jan / Apr / Jul / Oct, 16:00 UTC (8 AM PT), reporting
 * on the quarter that just ended.
 *
 * SAFE BY DEFAULT: every report goes to Ben as a preview. Reports only go
 * to clients when QUARTERLY_REPORTS_TO_CLIENTS=true is set in Vercel (Ben's
 * rule: nothing goes to a client he has not seen).
 *
 * Manual run: POST/GET with `Authorization: Bearer $CRON_SECRET`,
 * optional `?slug=meyer-electric` for one client.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Website clients who get a report. Add a client = add one line. */
const REPORT_CLIENTS: { slug: string; businessName: string }[] = [
  { slug: "zenith-sports", businessName: "Zenith Sports" },
  { slug: "elite-hardscapes-and-landscapes", businessName: "Elite Hardscapes & Landscaping" },
  { slug: "meyer-electric", businessName: "Meyer Electric" },
  { slug: "lewis-county-autism", businessName: "Lewis County Autism Coalition" },
  { slug: "hector-landscaping", businessName: "Hector Landscaping & Design" },
  { slug: "olympic-inspections", businessName: "Olympic Inspections" },
  { slug: "itc-quick-attach", businessName: "ITC Quick Attach" },
  { slug: "mt-view-landscaping", businessName: "Mountain View Landscape" },
];

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  if (req.headers.get("authorization") === `Bearer ${secret}`) return true;
  return (req.headers.get("user-agent") || "").toLowerCase().includes("vercel-cron");
}

async function ownerEmailFor(slug: string): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const { data } = await getSupabase()
    .from("client_owners")
    .select("email, role, created_at")
    .eq("client_slug", slug)
    .order("created_at", { ascending: true });
  const rows = (data ?? []) as { email: string; role: string }[];
  return (rows.find((r) => r.role === "owner") ?? rows[0])?.email ?? null;
}

export async function GET(req: NextRequest) {
  return POST(req);
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const only = new URL(req.url).searchParams.get("slug");
  const clients = only ? REPORT_CLIENTS.filter((c) => c.slug === only) : REPORT_CLIENTS;
  if (!clients.length) return NextResponse.json({ error: "unknown slug" }, { status: 400 });

  const live = process.env.QUARTERLY_REPORTS_TO_CLIENTS === "true";
  const quarter = previousQuarter();
  const ownerEmail = process.env.OWNER_EMAIL || "ben@bluejayportfolio.com";

  const results = await Promise.all(
    clients.map(async (c) => {
      try {
        const report = await buildQuarterlyReport(c.slug, c.businessName, quarter);
        const { subject, text, html } = renderQuarterlyReport(report);
        const clientEmail = await ownerEmailFor(c.slug);

        if (live && clientEmail) {
          const ok = await sendEmailTo({
            to: clientEmail,
            subject,
            body: text,
            html,
            fromName: "Ben at BlueJays",
            clientSlug: c.slug,
          });
          return { slug: c.slug, sentTo: ok ? clientEmail : null, error: ok ? null : "send failed" };
        }

        const banner = `<div style="background:#fef3c7;color:#78350f;font:600 13px/1.5 -apple-system,Segoe UI,Arial,sans-serif;padding:12px 16px;text-align:center">PREVIEW FOR BEN. ${
          clientEmail ? `This would go to ${clientEmail}.` : "No client email on file, add an owner login first."
        } Clients only get it once QUARTERLY_REPORTS_TO_CLIENTS=true.</div>`;
        const ok = await sendEmailTo({
          to: ownerEmail,
          subject: `[Preview] ${subject}`,
          body: `PREVIEW, not sent to the client. Would go to: ${clientEmail ?? "no email on file"}\n\n${text}`,
          html: html.replace(/<body([^>]*)>/, `<body$1>${banner}`),
          fromName: "BlueJays Reports",
          clientSlug: c.slug,
          category: "internal",
        });
        return { slug: c.slug, sentTo: ok ? `${ownerEmail} (preview)` : null, error: ok ? null : "send failed" };
      } catch (err) {
        return { slug: c.slug, sentTo: null, error: err instanceof Error ? err.message : String(err) };
      }
    }),
  );

  const failed = results.filter((r) => r.error);
  if (live || failed.length) {
    await sendOwnerEmail({
      subject: `Quarterly site reports (${quarter.label}): ${results.length - failed.length} sent, ${failed.length} failed`,
      body: results.map((r) => `${r.slug}: ${r.error ? `FAILED (${r.error})` : `sent to ${r.sentTo}`}`).join("\n"),
    }).catch(() => {});
  }
  await logHeartbeat("quarterly_site_reports", { quarter: quarter.label, live, results });
  return NextResponse.json({ ok: true, quarter: quarter.label, live, results });
}
