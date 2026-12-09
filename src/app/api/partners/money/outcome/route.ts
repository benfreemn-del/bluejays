import { NextRequest, NextResponse } from "next/server";
import { getCurrentPartner } from "@/lib/partner-auth";
import { isSplitPartner, recordPartnerOutcome } from "@/lib/money-maker/partner";
import { OUTCOMES, type OutcomeKey } from "@/lib/money-maker/sheet";

/**
 * POST /api/partners/money/outcome  { leadId, outcome, note?, callbackAt? }
 * A split partner logs a call on one of the leads Ben assigned them.
 */
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const partner = await getCurrentPartner();
  if (!partner || !isSplitPartner(partner)) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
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
    const res = await recordPartnerOutcome(partner, {
      leadId: body.leadId,
      outcome: body.outcome as OutcomeKey,
      note: body.note,
      callbackAt: body.callbackAt,
    });
    return NextResponse.json({ ok: true, ...res });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
