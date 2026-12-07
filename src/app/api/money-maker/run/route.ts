import { NextRequest, NextResponse } from "next/server";
import { runMoneyMaker } from "@/lib/money-maker/pipeline";

/**
 * GET/POST /api/money-maker/run  (Vercel cron, a few times each morning)
 *
 * Scouts new local leads, audits their sites and writes Ben's call notes.
 * Never calls, texts or emails anyone. Gated by CRON_SECRET; "Bearer dev"
 * works only on a local machine with no secret set.
 *
 * Query: ?stages=scout,audit,copy (default all)
 */
export const maxDuration = 300;
export const dynamic = "force-dynamic";

async function handle(request: NextRequest) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  const ok = secret
    ? auth === `Bearer ${secret}`
    : process.env.NODE_ENV !== "production" && auth === "Bearer dev";
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stages = (request.nextUrl.searchParams.get("stages") || "scout,audit,copy").split(",");
  const result = await runMoneyMaker({
    scout: stages.includes("scout"),
    audit: stages.includes("audit"),
    copy: stages.includes("copy"),
  });
  return NextResponse.json(result);
}

export const GET = handle;
export const POST = handle;
