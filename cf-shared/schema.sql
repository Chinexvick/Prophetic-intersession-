-- Prophetic Intercession dashboard schema for Cloudflare D1 (SQLite). Times are stored as ISO-8601 text (UTC).
create table if not exists staff (
  id text primary key default (lower(hex(randomblob(16)))),
  email text not null unique,
  name text not null default '',
  role text not null default 'staff' check (role in ('super','staff')),
  permissions text not null default '[]',
  password_hash text,
  status text not null default 'invited' check (status in ('invited','active','suspended')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  created_by text references staff(id) on delete set null,
  last_login text
);
create table if not exists sessions (
  token_hash text primary key,
  staff_id text not null references staff(id) on delete cascade,
  expires_at text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  ip text
);
create table if not exists login_codes (
  id integer primary key autoincrement,
  email text not null,
  code_hash text not null,
  expires_at text not null,
  attempts integer not null default 0,
  used integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists login_codes_email on login_codes(email, created_at);
create table if not exists rate_hits (key text not null, at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create index if not exists rate_hits_key on rate_hits(key, at);
create table if not exists prayer_requests (
  id integer primary key autoincrement,
  name text not null, country text not null default '', email text not null default '', whatsapp text not null default '',
  contact_pref text not null default '', request text not null, is_private integer not null default 0,
  status text not null default 'new' check (status in ('new','praying','followup','answered','archived')),
  notes text not null default '', handled_by text not null default '', created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists contact_messages (
  id integer primary key autoincrement,
  name text not null, country text not null default '', email text not null default '', whatsapp text not null default '', topic text not null default 'general',
  message text not null,
  status text not null default 'new' check (status in ('new','replied','archived')),
  notes text not null default '', handled_by text not null default '', created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists subscribers (
  id integer primary key autoincrement,
  name text not null default '', country text not null default '', email text not null default '', whatsapp text not null default '', interests text not null default '',
  status text not null default 'active' check (status in ('active','unsubscribed')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create unique index if not exists subscribers_email on subscribers(lower(email)) where email <> '';
create table if not exists testimonies (
  id integer primary key autoincrement,
  name text not null, place text not null default '', contact text not null default '', body text not null,
  permission integer not null default 0, anonymous integer not null default 0,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  featured integer not null default 0, reviewed_by text not null default '', created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists events (
  id integer primary key autoincrement,
  title text not null, start_at text not null, end_at text not null,
  date_text text not null default '', time_text text not null default '', venue text not null default '', host text not null default '',
  scripture text not null default '', flyer text not null default '', description text not null default '', link text not null default '',
  published integer not null default 1, created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists posts (
  id integer primary key autoincrement,
  slug text not null unique, title text not null, post_date text not null default (date('now')),
  author text not null default 'Prophetic Intercession', category text not null default 'Teaching',
  cover text not null default '', excerpt text not null default '', body text not null default '',
  published integer not null default 1, created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists gallery (
  id integer primary key autoincrement,
  url text not null, caption text not null default '', sort integer not null default 0,
  published integer not null default 1, created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists media (
  id text primary key default (lower(hex(randomblob(16)))),
  mime text not null, data text not null, size integer not null, uploaded_by text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists settings (key text primary key, value text not null, updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')));
create table if not exists activity_log (
  id integer primary key autoincrement, staff_email text not null default '', action text not null, detail text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists activity_log_at on activity_log(created_at);
insert or ignore into staff(email, name, role, status) values ('propheticandintercession@gmail.com', '', 'super', 'invited');
