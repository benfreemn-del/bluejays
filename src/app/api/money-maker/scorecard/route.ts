import { NextRequest, NextResponse } from "next/server";
import { buildScorecard, sendScorecard } from "@/lib/money-maker/scorecard";

/** Weekly read-only scorecard email to Ben. Cron: Mondays 7 AM PT. ?dry=1 returns it without emailing. */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

async function handle(request: NextRequest) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  const ok = secret ? auth === `Bearer ${secret}` : process.env.NODE_ENV !== "production" && auth === "Bearer dev";
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const dry = request.nextUrl.searchParams.get("dry") === "1";
  return NextResponse.json(dry ? await buildScorecard() : await sendScorecard());
}

export const GET = handle;
export const POST = handle;
