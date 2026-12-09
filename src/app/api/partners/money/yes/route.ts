import { NextRequest, NextResponse } from "next/server";
import { getCurrentPartner } from "@/lib/partner-auth";
import { isSplitPartner, recordPartnerYes } from "@/lib/money-maker/partner";
import { rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/partners/money/yes
 * { leadId, contactName?, contactPhone?, contactEmail?, wants[], notes?, neededBy? }
 * The business said yes. Saves the deal and emails Ben right away.
 */
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const partner = await getCurrentPartner();
  if (!partner || !isSplitPartner(partner)) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  const { allowed } = rateLimit(`partner-yes:${partner.id}`, 20, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json({ error: "Too many at once. Text Ben." }, { status: 429 });

  let body: {
    leadId?: string;
    contactName?: string;
    contactPhone?: string;
    contactEmail?: string;
    wants?: string[];
    notes?: string;
    neededBy?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  if (!body.leadId || !/^[0-9a-f-]{36}$/i.test(body.leadId)) {
    return NextResponse.json({ error: "leadId required" }, { status: 400 });
  }
  try {
    const deal = await recordPartnerYes(partner, {
      leadId: body.leadId,
      contactName: body.contactName,
      contactPhone: body.contactPhone,
      contactEmail: body.contactEmail,
      wants: Array.isArray(body.wants) ? body.wants.map(String) : [],
      notes: body.notes,
      neededBy: body.neededBy,
    });
    return NextResponse.json({ ok: true, dealId: deal.id });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
