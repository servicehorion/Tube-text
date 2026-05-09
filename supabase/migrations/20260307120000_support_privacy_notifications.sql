-- Support FAQ + tickets
create table if not exists public.support_faq (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

-- Privacy settings
create table if not exists public.user_privacy_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  personalization boolean not null default true,
  analytics boolean not null default true,
  marketing boolean not null default false,
  visibility text not null default 'all',
  updated_at timestamptz not null default now()
);

-- Notification prefs extensions
alter table public.notification_prefs
  add column if not exists delivery_tracking boolean not null default true,
  add column if not exists newsletter boolean not null default false;

-- RLS
alter table public.support_faq enable row level security;
alter table public.support_tickets enable row level security;
alter table public.user_privacy_settings enable row level security;

-- Policies
drop policy if exists "support_faq_read" on public.support_faq;
create policy "support_faq_read" on public.support_faq
  for select using (true);

drop policy if exists "support_tickets_insert" on public.support_tickets;
create policy "support_tickets_insert" on public.support_tickets
  for insert with check (auth.uid() = user_id);

drop policy if exists "support_tickets_read" on public.support_tickets;
create policy "support_tickets_read" on public.support_tickets
  for select using (auth.uid() = user_id);

drop policy if exists "privacy_settings_read" on public.user_privacy_settings;
create policy "privacy_settings_read" on public.user_privacy_settings
  for select using (auth.uid() = user_id);

drop policy if exists "privacy_settings_upsert" on public.user_privacy_settings;
create policy "privacy_settings_upsert" on public.user_privacy_settings
  for insert with check (auth.uid() = user_id);

drop policy if exists "privacy_settings_update" on public.user_privacy_settings;
create policy "privacy_settings_update" on public.user_privacy_settings
  for update using (auth.uid() = user_id);
