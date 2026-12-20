-- Prophetic Intercession dashboard schema (Postgres). Run once per database.
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  role text not null default 'staff' check (role in ('super','staff')),
  permissions text[] not null default '{}',
  password_hash text,
  status text not null default 'invited' check (status in ('invited','active','suspended')),
  created_at timestamptz not null default now(),
  created_by uuid references staff(id) on delete set null,
  last_login timestamptz
);
create table if not exists sessions (
  token_hash text primary key,
  staff_id uuid not null references staff(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  ip text
);
create table if not exists login_codes (
  id bigserial primary key,
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists login_codes_email on login_codes(email, created_at desc);
create table if not exists rate_hits (key text not null, at timestamptz not null default now());
create index if not exists rate_hits_key on rate_hits(key, at);
create table if not exists prayer_requests (
  id bigserial primary key,
  name text not null, country text not null default '', email text not null default '', whatsapp text not null default '',
  contact_pref text not null default '', request text not null, is_private boolean not null default false,
  status text not null default 'new' check (status in ('new','praying','followup','answered','archived')),
  notes text not null default '', handled_by text not null default '', created_at timestamptz not null default now()
);
create table if not exists contact_messages (
  id bigserial primary key,
  name text not null, country text not null default '', email text not null default '', whatsapp text not null default '', topic text not null default 'general',
  message text not null,
  status text not null default 'new' check (status in ('new','replied','archived')),
  notes text not null default '', handled_by text not null default '', created_at timestamptz not null default now()
);
create table if not exists subscribers (
  id bigserial primary key,
  name text not null default '', country text not null default '', email text not null default '', whatsapp text not null default '', interests text not null default '',
  status text not null default 'active' check (status in ('active','unsubscribed')),
  created_at timestamptz not null default now()
);
create unique index if not exists subscribers_email on subscribers(lower(email)) where email <> '';
create table if not exists testimonies (
  id bigserial primary key,
  name text not null, place text not null default '', contact text not null default '', body text not null,
  permission boolean not null default false, anonymous boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  featured boolean not null default false, reviewed_by text not null default '', created_at timestamptz not null default now()
);
create table if not exists events (
  id bigserial primary key,
  title text not null, start_at timestamptz not null, end_at timestamptz not null,
  date_text text not null default '', time_text text not null default '', venue text not null default '', host text not null default '',
  scripture text not null default '', flyer text not null default '', description text not null default '', link text not null default '',
  published boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists posts (
  id bigserial primary key,
  slug text not null unique, title text not null, post_date date not null default current_date,
  author text not null default 'Prophetic Intercession', category text not null default 'Teaching',
  cover text not null default '', excerpt text not null default '', body text not null default '',
  published boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists gallery (
  id bigserial primary key,
  url text not null, caption text not null default '', sort int not null default 0,
  published boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  mime text not null, data bytea not null, size int not null, uploaded_by text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists settings (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
create table if not exists activity_log (
  id bigserial primary key, staff_email text not null default '', action text not null, detail text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists activity_log_at on activity_log(created_at desc);
