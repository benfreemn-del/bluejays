import { NextRequest, NextResponse } from "next/server";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { isKnownClientSlug } from "@/lib/client-site-urls";

/**
 * /api/clients/[slug]/track
 *
 * Shared first-party page-view beacon for every client site (Ben
 * 2026-12-12: quarterly site reports need visit numbers for everyone,
 * not just Meyer + Zenith). Fired by <ClientPageBeacon /> inside
 * <ClientTrackingScripts />. One row per view into client_page_views.
 *
 * Meyer Electric and Zenith keep their own static routes (those folders
 * win over this dynamic one), so nothing double-counts.
 *
 * text/plain body (sendBeacon + JSON Blob would need a CORS preflight).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pingdom|uptime|facebookexternalhit|preview|scanner/i;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!isKnownClientSlug(slug)) return new NextResponse(null, { status: 204 });

  const ua = req.headers.get("user-agent") || "";
  if (BOT_RE.test(ua)) return new NextResponse(null, { status: 204 });

  let path = "";
  let referrer = "";
  try {
    const parsed = JSON.parse(await req.text()) as { path?: string; referrer?: string };
    path = typeof parsed.path === "string" ? parsed.path : "";
    referrer = typeof parsed.referrer === "string" ? parsed.referrer.slice(0, 500) : "";
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  if (!path.startsWith("/") || path.length > 300) {
    return new NextResponse(null, { status: 204 });
  }

  if (isSupabaseConfigured()) {
    try {
      await getSupabase().from("client_page_views").insert({
        client_slug: slug,
        path,
        referrer: referrer || null,
        user_agent: ua.slice(0, 300) || null,
      });
    } catch (err) {
      console.error(`[track:${slug}] insert failed:`, err);
    }
  }
  return new NextResponse(null, { status: 204 });
}
