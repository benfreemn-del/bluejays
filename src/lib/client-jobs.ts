import { timingSafeEqual } from "node:crypto";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

/**
 * Owner job board (first tenant: GHN Repair). Web requests land here as
 * "new" jobs; the owner adds jobs from calls/texts, schedules them, and
 * marks them done. Table: public.client_jobs (service role only).
 *
 * Auth is URL-as-secret: each tenant has a long random key in an env var
 * (GHN_JOBS_KEY for ghn-repair). The board page keeps it in localStorage
 * and sends it as the x-jobs-key header.
 */

export type JobStatus = "new" | "scheduled" | "done" | "cancelled";

export type ClientJob = {
  id: string;
  created_at: string;
  updated_at: string;
  client_slug: string;
  lead_id: string | null;
  source: string;
  status: JobStatus;
  priority: string | null;
  customer_name: string;
  phone: string | null;
  email: string | null;
  town: string | null;
  machine: string | null;
  issue: string | null;
  preferred: string | null;
  maps_link: string | null;
  scheduled_at: string | null;
  est_hours: number | null;
  notes: string | null;
  done_at: string | null;
};

const KEY_ENV: Record<string, string> = { "ghn-repair": "GHN_JOBS_KEY" };

export function jobsKeyValid(slug: string, given: string | null): boolean {
  const envName = KEY_ENV[slug];
  const want = envName ? (process.env[envName] ?? "").replace(/\\n/g, "").trim() : "";
  if (!want || !given) return false;
  const a = Buffer.from(want);
  const b = Buffer.from(given.trim());
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function createJob(row: Partial<ClientJob> & { client_slug: string; customer_name: string }): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await getSupabase().from("client_jobs").insert(row).select("id").single();
  if (error) {
    console.error("[client-jobs] insert failed:", error.message);
    return null;
  }
  return data?.id ?? null;
}

export async function listJobs(slug: string): Promise<ClientJob[]> {
  // Open work plus the last 30 days of finished jobs keeps the board quick.
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data, error } = await getSupabase()
    .from("client_jobs")
    .select("*")
    .eq("client_slug", slug)
    .or(`status.in.(new,scheduled),updated_at.gte.${since}`)
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return (data ?? []) as ClientJob[];
}

export async function getJob(slug: string, id: string): Promise<ClientJob | null> {
  const { data } = await getSupabase().from("client_jobs").select("*").eq("client_slug", slug).eq("id", id).maybeSingle();
  return (data as ClientJob) ?? null;
}

export async function updateJob(slug: string, id: string, patch: Partial<ClientJob>): Promise<ClientJob | null> {
  const { data, error } = await getSupabase()
    .from("client_jobs")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("client_slug", slug)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as ClientJob;
}
