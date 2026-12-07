import { NextRequest, NextResponse } from "next/server";
import { decide } from "@/lib/money-maker/review";

/**
 * POST /api/money-maker/decide  { kind: "business" | "vehicle" | "reply", id, decision, pitch? }
 * Ben's approve / veto / hold from /dashboard/review. Admin-only (middleware).
 * Approving never contacts anyone by itself.
 */
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let b: { kind?: string; id?: string; decision?: string; pitch?: string };
  try {
    b = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  if ((b.kind !== "business" && b.kind !== "vehicle" && b.kind !== "reply") || !b.id || typeof b.decision !== "string" || b.id.length > 120) {
    return NextResponse.json({ error: "kind, id, decision required" }, { status: 400 });
  }
  try {
    await decide({ kind: b.kind, id: b.id, decision: b.decision, pitch: b.pitch });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
