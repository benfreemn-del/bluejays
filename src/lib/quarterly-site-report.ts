/**
 * Quarterly site report (Ben 2026-12-12: "a quarterly report of how the
 * site's performing ... done automatically by AI"). One per client every
 * quarter: visits, where visitors came from, leads, is the site up, mobile
 * speed score, and a short plain-English note written by Claude.
 *
 * Data: client_page_views (first-party beacon), client_leads (forms).
 * renderQuarterlyReport is pure so it can be previewed without a database.
 */
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { clientSiteAbsoluteUrl } from "@/lib/client-site-urls";

export type QuarterRange = { start: Date; end: Date; label: string };

export type QuarterlyReport = {
  slug: string;
  businessName: string;
  siteUrl: string | null;
  quarter: QuarterRange;
  views: number | null; // null = no tracking data at all yet
  viewsPrev: number | null;
  topPages: { path: string; views: number }[];
  sources: { source: string; views: number }[];
  leads: number;
  leadsPrev: number;
  leadTopics: { topic: string; count: number }[];
  siteUp: { ok: boolean; status: number | null; ms: number | null } | null;
  mobileSpeed: number | null; // 0-100 Google PageSpeed (mobile)
  note: string; // plain-English summary + one suggestion
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The full calendar quarter before `now` (UTC). */
export function previousQuarter(now = new Date()): QuarterRange {
  const q = Math.floor(now.getUTCMonth() / 3);
  const start = new Date(Date.UTC(now.getUTCFullYear(), (q - 1) * 3, 1));
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 3, 1));
  const sm = start.getUTCMonth();
  return {
    start,
    end,
    label: `${MONTHS[sm]} to ${MONTHS[sm + 2]} ${start.getUTCFullYear()}`,
  };
}

/** Bucket a referrer into a name an owner understands. */
export function sourceOf(referrer: string | null, ownHosts: string[]): string {
  if (!referrer) return "Typed in or saved link";
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "Other websites";
  }
  if (ownHosts.some((h) => host === h || host.endsWith(`.${h}`))) return "Typed in or saved link";
  if (/(^|\.)google\./.test(host)) return "Google";
  if (/bing\.com|duckduckgo|yahoo\./.test(host)) return "Bing and other search";
  if (/facebook\.com|fb\.com|instagram\.com|messenger/.test(host)) return "Facebook and Instagram";
  if (/yelp\./.test(host)) return "Yelp";
  if (/nextdoor/.test(host)) return "Nextdoor";
  if (/chatgpt|openai|perplexity|claude\.ai|gemini/.test(host)) return "AI assistants";
  return "Other websites";
}

async function countRows(table: "client_page_views" | "client_leads", slug: string, r: QuarterRange) {
  const { count } = await getSupabase()
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("client_slug", slug)
    .gte("created_at", r.start.toISOString())
    .lt("created_at", r.end.toISOString());
  return count ?? 0;
}

function topN(items: string[], n: number): { key: string; n: number }[] {
  const m = new Map<string, number>();
  for (const it of items) m.set(it, (m.get(it) ?? 0) + 1);
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([key, v]) => ({ key, n: v }));
}

async function checkSiteUp(url: string): Promise<QuarterlyReport["siteUp"]> {
  const t0 = Date.now();
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    return { ok: res.ok, status: res.status, ms: Date.now() - t0 };
  } catch {
    return { ok: false, status: null, ms: null };
  }
}

async function mobileSpeedScore(url: string): Promise<number | null> {
  try {
    const key = process.env.PAGESPEED_API_KEY ? `&key=${process.env.PAGESPEED_API_KEY}` : "";
    const res = await fetch(
      `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=performance${key}`,
      { signal: AbortSignal.timeout(60000) },
    );
    if (!res.ok) return null;
    const j = (await res.json()) as {
      lighthouseResult?: { categories?: { performance?: { score?: number } } };
    };
    const s = j.lighthouseResult?.categories?.performance?.score;
    return typeof s === "number" ? Math.round(s * 100) : null;
  } catch {
    return null;
  }
}

function pctChange(now: number, prev: number): string | null {
  if (!prev) return null;
  const d = Math.round(((now - prev) / prev) * 100);
  return `${d >= 0 ? "up" : "down"} ${Math.abs(d)}%`;
}

type ReportData = Omit<QuarterlyReport, "note">;

/** Template note, used when the AI call is unavailable. */
export function fallbackNote(r: ReportData): string {
  const parts: string[] = [];
  if (r.views !== null) {
    const c = pctChange(r.views, r.viewsPrev ?? 0);
    parts.push(
      `Your site had ${r.views.toLocaleString()} page views this quarter${c ? `, ${c} from last quarter` : ""}.`,
    );
  }
  const lc = pctChange(r.leads, r.leadsPrev);
  parts.push(
    `${r.leads} ${r.leads === 1 ? "person" : "people"} reached out through the site${lc ? ` (${lc})` : ""}.`,
  );
  if (r.sources[0]) parts.push(`Most visitors found you through ${r.sources[0].source}.`);
  if (r.mobileSpeed !== null && r.mobileSpeed < 70) {
    parts.push("Next step: we will tighten up page speed on phones, since most visitors browse on mobile.");
  } else if (!r.sources.some((s) => s.source === "Google")) {
    parts.push("Next step: a few more Google reviews and a fresh Google Business post would bring in more search traffic.");
  } else {
    parts.push("Next step: ask happy customers for a Google review. It is the cheapest way to get more calls.");
  }
  return parts.join(" ");
}

/** 3-4 sentence owner-friendly note from Claude; falls back to the template. */
async function aiNote(r: ReportData): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fallbackNote(r);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 300,
        system:
          "You write the short note at the top of a small business's quarterly website report from their web designer, Ben at BlueJays. Write 3 or 4 plain sentences to the owner: what happened this quarter, one thing that went well, and one concrete next step they or we can take to get more customers. Use only the numbers given and never invent any. If page_views is null, say visit tracking just started. No em dashes, no hype, no bullet points, no greeting, no sign-off.",
        messages: [
          {
            role: "user",
            content: JSON.stringify({
              business: r.businessName,
              quarter: r.quarter.label,
              page_views: r.views,
              page_views_last_quarter: r.viewsPrev,
              top_pages: r.topPages,
              visitor_sources: r.sources,
              leads: r.leads,
              leads_last_quarter: r.leadsPrev,
              lead_topics: r.leadTopics,
              site_up: r.siteUp?.ok ?? null,
              mobile_speed_score_0_to_100: r.mobileSpeed,
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });
    if (!res.ok) return fallbackNote(r);
    const j = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = j.content?.find((c) => c.type === "text")?.text?.trim();
    return text ? text.replace(/\s*[—–]\s*/g, ", ") : fallbackNote(r);
  } catch {
    return fallbackNote(r);
  }
}

export async function buildQuarterlyReport(
  slug: string,
  businessName: string,
  quarter: QuarterRange = previousQuarter(),
): Promise<QuarterlyReport> {
  const siteUrl = clientSiteAbsoluteUrl(slug);
  const prev = previousQuarter(quarter.start);
  const data: ReportData = {
    slug,
    businessName,
    siteUrl,
    quarter,
    views: null,
    viewsPrev: null,
    topPages: [],
    sources: [],
    leads: 0,
    leadsPrev: 0,
    leadTopics: [],
    siteUp: null,
    mobileSpeed: null,
  };

  if (isSupabaseConfigured()) {
    const sb = getSupabase();
    const [v, vp, l, lp] = await Promise.all([
      countRows("client_page_views", slug, quarter),
      countRows("client_page_views", slug, prev),
      countRows("client_leads", slug, quarter),
      countRows("client_leads", slug, prev),
    ]);
    const { count: everTracked } = await sb
      .from("client_page_views")
      .select("id", { count: "exact", head: true })
      .eq("client_slug", slug)
      .lt("created_at", quarter.end.toISOString());
    if ((everTracked ?? 0) > 0) {
      data.views = v;
      data.viewsPrev = vp;
    }
    data.leads = l;
    data.leadsPrev = lp;

    if (v) {
      const { data: rows } = await sb
        .from("client_page_views")
        .select("path, referrer")
        .eq("client_slug", slug)
        .gte("created_at", quarter.start.toISOString())
        .lt("created_at", quarter.end.toISOString())
        .limit(20000);
      const list = (rows ?? []) as { path: string; referrer: string | null }[];
      const ownHosts = ["bluejayportfolio.com"];
      if (siteUrl) {
        try {
          ownHosts.push(new URL(siteUrl).hostname.replace(/^www\./, ""));
        } catch {
          /* ignore */
        }
      }
      const prefix = `/clients/${slug}`;
      data.topPages = topN(
        list.map((r) => (r.path.startsWith(prefix) ? r.path.slice(prefix.length) || "/" : r.path)),
        5,
      ).map((x) => ({ path: x.key, views: x.n }));
      data.sources = topN(
        list.map((r) => sourceOf(r.referrer, ownHosts)),
        5,
      ).map((x) => ({ source: x.key, views: x.n }));
    }

    if (l) {
      const { data: rows } = await sb
        .from("client_leads")
        .select("intent")
        .eq("client_slug", slug)
        .gte("created_at", quarter.start.toISOString())
        .lt("created_at", quarter.end.toISOString())
        .limit(5000);
      data.leadTopics = topN(
        ((rows ?? []) as { intent: string | null }[]).map((r) => (r.intent || "General inquiry").slice(0, 60)),
        4,
      ).map((x) => ({ topic: x.key, count: x.n }));
    }
  }

  if (siteUrl) {
    const [up, speed] = await Promise.all([checkSiteUp(siteUrl), mobileSpeedScore(siteUrl)]);
    data.siteUp = up;
    data.mobileSpeed = speed;
  }

  return { ...data, note: await aiNote(data) };
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function changeBadge(now: number | null, prev: number | null): string {
  if (now === null || !prev) return "";
  const d = Math.round(((now - prev) / prev) * 100);
  const color = d >= 0 ? "#15803d" : "#b91c1c";
  return `<div style="font-size:13px;font-weight:600;color:${color};margin-top:4px">${d >= 0 ? "&#9650;" : "&#9660;"} ${Math.abs(d)}% vs last quarter</div>`;
}

export function renderQuarterlyReport(r: QuarterlyReport): { subject: string; text: string; html: string } {
  const subject = `${r.businessName}: your website report for ${r.quarter.label}`;
  const speedLabel =
    r.mobileSpeed === null ? "not measured" : r.mobileSpeed >= 90 ? "fast" : r.mobileSpeed >= 50 ? "OK" : "slow";
  const upText = r.siteUp === null ? "Not checked" : r.siteUp.ok ? "Online" : "Problem found";
  const upColor = r.siteUp === null ? "#64748b" : r.siteUp.ok ? "#15803d" : "#b91c1c";

  const stat = (label: string, value: string, extra = "") =>
    `<td style="width:33%;padding:6px" valign="top"><div style="background:#f4f7fb;border-radius:12px;padding:16px 14px;min-height:92px">
<div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b">${label}</div>
<div style="font-size:28px;font-weight:800;color:#0f172a;margin-top:6px;line-height:1.1">${value}</div>${extra}</div></td>`;

  const table = (title: string, rows: [string, string][]) =>
    rows.length
      ? `<h3 style="font-size:15px;color:#0f172a;margin:26px 0 6px">${title}</h3>
<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">${rows
          .map(
            ([a, b]) =>
              `<tr><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;color:#334155">${esc(a)}</td><td style="padding:9px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a">${esc(b)}</td></tr>`,
          )
          .join("")}</table>`
      : "";

  const viewsValue = r.views === null ? "New" : r.views.toLocaleString();
  const viewsExtra =
    r.views === null
      ? `<div style="font-size:12px;color:#64748b;margin-top:4px">Visit tracking is on now</div>`
      : changeBadge(r.views, r.viewsPrev);

  const html = `<!DOCTYPE html><html><body style="margin:0;background:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f7;padding:24px 12px"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0b1f44;padding:28px 28px 24px;color:#ffffff">
<div style="font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#93c5fd">Quarterly website report</div>
<div style="font-size:26px;font-weight:800;margin-top:8px">${esc(r.businessName)}</div>
<div style="font-size:15px;color:#cbd5e1;margin-top:4px">${esc(r.quarter.label)}</div>
</td></tr>
<tr><td style="padding:24px 28px 8px"><p style="font-size:15px;line-height:1.6;color:#1e293b;margin:0">${esc(r.note)}</p></td></tr>
<tr><td style="padding:12px 22px 0"><table width="100%" cellpadding="0" cellspacing="0"><tr>
${stat("Page views", viewsValue, viewsExtra)}
${stat("Leads from the site", String(r.leads), changeBadge(r.leads, r.leadsPrev))}
${stat("Site status", `<span style="color:${upColor};font-size:22px">${upText}</span>`, `<div style="font-size:12px;color:#64748b;margin-top:4px">On phones: ${speedLabel}${r.mobileSpeed !== null ? ` (${r.mobileSpeed}/100)` : ""}</div>`)}
</tr></table></td></tr>
<tr><td style="padding:0 28px 8px">
${table("Where visitors came from", r.sources.map((s) => [s.source, s.views.toLocaleString()]))}
${table("Most visited pages", r.topPages.map((p) => [p.path === "/" ? "Home page" : p.path, p.views.toLocaleString()]))}
${table("What people asked about", r.leadTopics.map((t) => [t.topic, String(t.count)]))}
</td></tr>
<tr><td style="padding:22px 28px 28px">
<div style="background:#fff7ed;border-radius:12px;padding:16px 18px;font-size:14px;line-height:1.55;color:#7c2d12">Included in your care plan: hosting, security, domain renewal and small updates. Want something changed, a new page, or new photos? Just reply to this email.</div>
${r.siteUrl ? `<p style="text-align:center;margin:22px 0 0"><a href="${esc(r.siteUrl)}" style="display:inline-block;background:#1e6fd9;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">View your site</a></p>` : ""}
<p style="font-size:13px;color:#64748b;text-align:center;margin:22px 0 0">Ben at BlueJays &middot; bluejayportfolio.com</p>
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `${r.businessName}: website report, ${r.quarter.label}`,
    "",
    r.note,
    "",
    `Page views: ${r.views === null ? "tracking just started" : r.views}`,
    `Leads from the site: ${r.leads}`,
    `Site status: ${upText}. On phones: ${speedLabel}${r.mobileSpeed !== null ? ` (${r.mobileSpeed}/100)` : ""}`,
    ...(r.sources.length ? ["", "Where visitors came from:", ...r.sources.map((s) => `  ${s.source}: ${s.views}`)] : []),
    ...(r.topPages.length ? ["", "Most visited pages:", ...r.topPages.map((p) => `  ${p.path}: ${p.views}`)] : []),
    "",
    "Included in your care plan: hosting, security, domain renewal and small updates. Reply to this email for any changes.",
    ...(r.siteUrl ? [`Your site: ${r.siteUrl}`] : []),
    "",
    "Ben at BlueJays",
  ].join("\n");

  return { subject, text, html };
}
