import { NextRequest, NextResponse } from "next/server";
import { assignLeads, unassignUntouched, updateDeal } from "@/lib/money-maker/partner";

/**
 * POST /api/money-maker/partners — Ben's controls for split partners.
 *   { action: "assign", partnerId, count }
 *   { action: "unassign", partnerId }
 *   { action: "deal", dealId, status?, priceDollars?, monthlyDollars?, payout?, payoutNote? }
 * Admin-only via middleware PROTECTED_PATHS.
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f-]{36}$/i;

export async function POST(request: NextRequest) {
  let b: Record<string, unknown>;
  try {
    b = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  try {
    if (b.action === "assign" && UUID.test(String(b.partnerId))) {
      const n = await assignLeads(String(b.partnerId), Number(b.count) || 20);
      return NextResponse.json({ ok: true, assigned: n });
    }
    if (b.action === "unassign" && UUID.test(String(b.partnerId))) {
      const n = await unassignUntouched(String(b.partnerId));
      return NextResponse.json({ ok: true, returned: n });
    }
    if (b.action === "deal" && UUID.test(String(b.dealId))) {
      const num = (v: unknown) => (v === undefined ? undefined : v === null || v === "" ? null : Number(v));
      const status = b.status as "yes" | "building" | "preview" | "paid" | "lost" | undefined;
      if (status && !["yes", "building", "preview", "paid", "lost"].includes(status)) {
        return NextResponse.json({ error: "Bad status" }, { status: 400 });
      }
      await updateDeal(String(b.dealId), {
        status,
        priceDollars: num(b.priceDollars) as number | null | undefined,
        monthlyDollars: num(b.monthlyDollars) as number | null | undefined,
        payout: b.payout === "paid" || b.payout === "owed" ? b.payout : undefined,
        payoutNote: typeof b.payoutNote === "string" ? b.payoutNote : undefined,
      });
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
