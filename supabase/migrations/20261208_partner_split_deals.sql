-- Split partners (David, 2026-12-08): a partner calls money-maker leads Ben
-- approved and assigned to them, logs every call, and hits YES when a
-- business wants a site. Ben gets an email, builds it, and the deal
-- ledger tracks price, client payment, and the partner's share.

alter table public.partners
  add column if not exists split_pct integer,          -- partner's % of the first sale (null = old referral partner)
  add column if not exists recurring_pct integer,      -- partner's % of the monthly plan
  add column if not exists recurring_months integer;   -- how many months the recurring cut lasts

alter table public.money_maker_leads
  add column if not exists assigned_partner_id uuid references public.partners(id) on delete set null,
  add column if not exists assigned_at timestamptz;

create index if not exists money_maker_leads_partner_idx
  on public.money_maker_leads (assigned_partner_id, status, next_call_at);

create table if not exists public.partner_deals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete cascade,
  lead_id uuid references public.money_maker_leads(id) on delete set null,
  prospect_id uuid,
  business_name text not null,
  contact_name text,
  contact_phone text,
  contact_email text,
  wants text[] not null default '{}',     -- website / logo / license / other
  notes text,
  needed_by text,
  -- yes        - partner logged a YES, Ben has not started
  -- building   - Ben is building the preview
  -- preview    - preview sent to the client
  -- paid       - client paid (partner share becomes owed)
  -- lost       - client backed out
  status text not null default 'yes',
  price_cents integer,                    -- what the client pays for the build
  monthly_cents integer,                  -- monthly plan, if they took it
  split_pct integer not null default 50,  -- snapshot of the partner's split at YES time
  recurring_pct integer,
  partner_share_cents integer,            -- set when paid
  payout_status text not null default 'not_due', -- not_due / owed / paid
  paid_at timestamptz,                    -- client paid
  payout_at timestamptz,                  -- partner paid
  payout_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partner_deals_partner_idx on public.partner_deals (partner_id, created_at desc);
alter table public.partner_deals enable row level security;
