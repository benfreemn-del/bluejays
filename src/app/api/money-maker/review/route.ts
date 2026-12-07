import { NextRequest, NextResponse } from "next/server";
import { setReview } from "@/lib/money-maker/sheet";

/**
 * POST /api/money-maker/review  { approve?: string[], veto?: string[], reset?: string[] }
 * Ben's gate on who gets called or emailed. Admin-only via middleware PROTECTED_PATHS.
 */
export const dynamic = "force-dynamic";

const ID = /^[0-9a-f-]{36}$/i;
const clean = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && ID.test(x)).slice(0, 500) : []);

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }
  try {
    const approved = await setReview(clean(body.approve), "approved");
    const vetoed = await setReview(clean(body.veto), "vetoed");
    const reset = await setReview(clean(body.reset), "pending");
    return NextResponse.json({ ok: true, approved, vetoed, reset });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
