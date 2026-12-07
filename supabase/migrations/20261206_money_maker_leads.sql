-- Money maker: one row per local lead Ben calls himself (applied 2026-12-06 via MCP).
create table if not exists public.money_maker_leads (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null unique references public.prospects(id) on delete cascade,
  place_id text unique,
  business_name text not null,
  phone text,
  email text,
  town text not null,
  county text,
  trade text not null,
  maps_url text,
  website text,
  website_state text not null default 'unknown',
  google_rating numeric,
  review_count integer,
  audit_id uuid,
  audit_score integer,
  facts jsonb not null default '{}'::jsonb,
  hook text,
  opener text,
  voicemail text,
  give_first text,
  local_proof text,
  email_subject text,
  email_body text,
  call_window text,
  priority integer not null default 50,
  stage text not null default 'new',
  status text not null default 'new',
  attempts integer not null default 0,
  last_outcome text,
  last_called_at timestamptz,
  next_call_at timestamptz,
  call_log jsonb not null default '[]'::jsonb,
  email_draft_id uuid,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists money_maker_leads_queue_idx on public.money_maker_leads (stage, status, next_call_at, priority desc);
alter table public.money_maker_leads enable row level security;

-- Review gate (Ben 2026-12-06: "I want to see the list and veto any before we reach out").
alter table public.money_maker_leads add column if not exists review text not null default 'pending';
alter table public.money_maker_leads add column if not exists reviewed_at timestamptz;
