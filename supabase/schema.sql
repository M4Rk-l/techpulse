-- TechPulse database. Run once in Supabase: SQL Editor > New query > Run.
create table stories (
  id bigint generated always as identity primary key,
  url text not null unique,
  title text not null,
  description text,
  source text not null,
  category text not null,
  popularity integer,
  published_at timestamptz not null,
  first_seen_at timestamptz not null default now()
);
create index stories_first_seen_idx on stories (first_seen_at);
create index stories_published_idx on stories (published_at);

create table bot_state (
  id text primary key default 'me',
  last_success_at timestamptz,
  last_update_id bigint
);
insert into bot_state (id) values ('me');

-- Required on current Supabase projects: new tables are not reachable
-- through the API until access is granted. Only the server role gets it.
grant select, insert, update, delete
  on table public.stories, public.bot_state to service_role;

-- No public policies: only the server (secret key) can read or write.
alter table stories enable row level security;
alter table bot_state enable row level security;
