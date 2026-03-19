create extension if not exists pgcrypto;

create table if not exists resume_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  resume_payload jsonb not null,
  resume_text text not null default '',
  job_description text not null default '',
  analysis jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resume_sessions_user_id on resume_sessions(user_id);
create index if not exists idx_resume_sessions_created_at on resume_sessions(created_at desc);
