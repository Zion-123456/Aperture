-- ─────────────────────────────────────────────────────────────────────────────
-- Aperture – Supabase Postgres Schema Migration
-- Run this in the Supabase SQL editor to bootstrap the production schema.
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- Users (managed by Supabase Auth – this table mirrors auth.users)
create table if not exists public.user_profiles (
  user_id      text primary key,
  name         text not null,
  country      text not null default 'Unknown',
  budget_range text not null default '$10,000 - $50,000',
  investment_goals  text[]  not null default '{}',
  time_horizon text not null default '5 - 10 years',
  risk_tolerance   text not null default 'medium' check (risk_tolerance in ('low','medium','high')),
  preferred_assets text[] not null default '{}',
  watchlist_tickers text[] not null default '{}',
  portfolio_summary text,
  updated_at   timestamptz not null default now()
);

-- Assets (seed via API or migration)
create table if not exists public.assets (
  ticker       text primary key,
  name         text not null,
  sector       text not null default 'General',
  price        numeric(12,4) not null default 0,
  change       numeric(8,4)  not null default 0,
  raw_signals  text
);

-- Daily Briefs
create table if not exists public.daily_briefs (
  id                    text primary key,
  date                  date not null,
  market_summary        text not null,
  top_recommended_action text not null,
  rationale             text not null,
  confidence_level      int  not null default 75,
  risk_flags            text[] not null default '{}',
  source_citations      text[] not null default '{}',
  created_at            timestamptz not null default now()
);

-- Lens Outputs
create table if not exists public.lens_outputs (
  id             text primary key,
  brief_id       text not null references public.daily_briefs(id) on delete cascade,
  lens_id        text not null,
  lens_name      text not null,
  analysis_text  text not null,
  sentiment      text not null default 'neutral' check (sentiment in ('bullish','bearish','neutral'))
);

-- Recommendations
create table if not exists public.recommendations (
  id           text primary key,
  brief_id     text not null references public.daily_briefs(id) on delete cascade,
  asset_id     text not null,
  asset_name   text not null,
  action_type  text not null check (action_type in ('buy','watch','avoid','hold','wait')),
  rationale    text not null
);

-- Watchlists (denormalized for fast lookup)
create table if not exists public.watchlists (
  id        uuid primary key default gen_random_uuid(),
  user_id   text not null,
  asset_id  text not null,
  unique (user_id, asset_id)
);

-- Audit Logs
create table if not exists public.audit_logs (
  id              text primary key,
  timestamp       timestamptz not null default now(),
  action          text not null,
  prompt_version  text not null,
  raw_input       text not null,
  raw_output      text not null,
  status          text not null default 'success' check (status in ('success','warning','flagged')),
  reviewer_notes  text
);

-- Feedback
create table if not exists public.feedback (
  id         text primary key,
  brief_id   text not null,
  user_id    text not null,
  useful     boolean not null,
  comment    text,
  created_at timestamptz not null default now()
);

-- Notifications
create table if not exists public.notifications (
  id          text primary key,
  user_id     text not null,
  title       text not null,
  message     text not null,
  read_status boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ── Row Level Security (basic) ────────────────────────────────────────────────
alter table public.user_profiles  enable row level security;
alter table public.watchlists      enable row level security;
alter table public.notifications   enable row level security;
alter table public.feedback        enable row level security;

-- Policies: users can only see/edit their own data
create policy "Users view own profile"  on public.user_profiles  for select using (auth.uid()::text = user_id);
create policy "Users update own profile" on public.user_profiles for update using (auth.uid()::text = user_id);
create policy "Users upsert own profile" on public.user_profiles for insert with check (auth.uid()::text = user_id);

create policy "Users view own watchlist" on public.watchlists for all using (auth.uid()::text = user_id);
create policy "Users view own notifications" on public.notifications for all using (auth.uid()::text = user_id);
create policy "Users submit own feedback" on public.feedback for insert with check (auth.uid()::text = user_id);

-- Seed sample assets (safe to re-run – conflicts are ignored)
insert into public.assets (ticker, name, sector, price, change, raw_signals) values
  ('AAPL',  'Apple Inc.',              'Technology',    189.84, 1.2,  'Strong iPhone sales in premium segments; steady service revenue growth.'),
  ('TSLA',  'Tesla Inc.',              'Automotive',    175.34, -2.4, 'EV price reductions hitting margins; Autopilot regulatory scrutiny.'),
  ('NVDA',  'NVIDIA Corp.',            'Semiconductors',875.12, 4.8,  'AI GPU demand outstrips supply; data center revenues at record highs.'),
  ('JMIA',  'Jumia Technologies AG',   'E-commerce',    5.67,   8.5,  'Operating loss narrowing; expansion in secondary African cities.'),
  ('MSFT',  'Microsoft Corp.',         'Technology',    421.90, 0.8,  'Azure growth solid; Copilot integration driving commercial renewals.'),
  ('MTNOY', 'MTN Group Ltd.',          'Telecoms',      4.85,  -1.5, 'Currency devaluations in Nigeria; strong mobile money growth.')
on conflict (ticker) do nothing;
