-- Follow-up messages in Deal Hunt conversations: when a seller answers a
-- trade pitch with anything other than a clear no, Claude drafts the next
-- message here and Ben reviews / edits it on /dashboard/review (Replies tab).
-- A clear no gets Ben's standard thank-you without review and is not stored here.
-- Nothing is sent from this table automatically: approved rows go out only
-- when Ben tells Claude in chat to send them.
create table if not exists deal_hunt_replies (
  id text primary key,                 -- <pitch key>-r<round>
  pitch_key text not null,
  title text not null,
  url text,
  source text,
  thread jsonb not null default '[]',  -- [{ "from": "ben" | "seller", "text": "...", "at": "..." }]
  note text,                           -- Claude's read on the reply, for Ben only
  draft text,                          -- the proposed next message (Ben edits)
  status text not null default 'pending'
    check (status in ('pending','approved','held','vetoed','sent')),
  decided_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists deal_hunt_replies_status_idx on deal_hunt_replies (status);
alter table deal_hunt_replies enable row level security;
