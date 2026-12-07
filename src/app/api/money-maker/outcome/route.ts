import { NextRequest, NextResponse } from "next/server";
import { recordOutcome, OUTCOMES, type OutcomeKey } from "@/lib/money-maker/sheet";

/**
 * POST /api/money-maker/outcome  { leadId, outcome, note?, callbackAt? }
 * Ben logs what happened on a call. Admin-only via middleware PROTECTED_PATHS.
 */
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: { leadId?: string; outcome?: string; note?: string; callbackAt?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  if (!body.leadId || !/^[0-9a-f-]{36}$/i.test(body.leadId)) {
    return NextResponse.json({ error: "leadId required" }, { status: 400 });
  }
  if (!body.outcome || !(body.outcome in OUTCOMES)) {
    return NextResponse.json({ error: "Unknown outcome" }, { status: 400 });
  }
  try {
    const res = await recordOutcome({
      leadId: body.leadId,
      outcome: body.outcome as OutcomeKey,
      note: body.note,
      callbackAt: body.callbackAt,
    });
    return NextResponse.json({ ok: true, ...res });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
