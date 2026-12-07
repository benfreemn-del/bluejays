-- Deal Hunt trade pitches waiting on Ben's review at /dashboard/review.
-- Synced from Desktop/Deal Hunt/data/outreach.json by sync-pitches.mjs.
-- Nothing is ever sent from this table automatically: approved rows go out
-- only when Ben tells Claude in chat to send them.
create table if not exists deal_hunt_pitches (
  key text primary key,
  title text not null,
  price numeric,
  url text,
  source text,
  place text,
  drive_min integer,
  kind text,
  photo_url text,
  why text,
  pitch text,
  status text not null default 'pending'
    check (status in ('pending','approved','held','vetoed','sent','replied','dead')),
  decided_at timestamptz,
  drafted_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists deal_hunt_pitches_status_idx on deal_hunt_pitches (status);
alter table deal_hunt_pitches enable row level security;
