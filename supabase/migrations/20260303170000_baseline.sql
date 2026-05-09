-- Baseline schema for Supabase (public)
-- Generated from current Database types. Adjust if upstream schema changes.

create extension if not exists "pgcrypto";

create type public.order_status as enum (
  'pending',
  'confirmed',
  'preparing',
  'on_the_way',
  'delivered',
  'cancelled'
);

create type public.payment_method_type as enum (
  'visa',
  'mastercard',
  'mobile_money',
  'cash',
  'wallet',
  'apple_pay',
  'klarna'
);

create type public.wallet_tx_type as enum (
  'topup',
  'order',
  'transfer_out',
  'transfer_in',
  'request'
);

create table if not exists public.profiles (
  id uuid primary key,
  full_name text,
  phone text,
  avatar_url text,
  role text not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  birth_date date,
  email text,
  loyalty_points integer not null default 0,
  loyalty_tier text not null default 'bronze'
);

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  category text not null,
  eta text not null,
  delivery_label text not null,
  rating numeric not null default 0,
  image text,
  cover_image text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  slug text not null unique,
  delivery_fee_xaf bigint not null default 0,
  delivery_time_min integer not null default 0,
  delivery_time_max integer not null default 0
);

create table if not exists public.dishes (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text,
  price_xaf bigint not null default 0,
  image text,
  popular boolean not null default false,
  is_available boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  section text not null default 'Menu',
  options_groups jsonb,
  sort_order integer not null default 0
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  full_address text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  line1 text,
  line2 text,
  city text,
  postal_code text,
  country text not null default 'CM',
  lat numeric,
  lng numeric
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  qty integer not null default 1,
  options jsonb,
  notes text,
  unit_price_xaf_snapshot bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorite_restaurants (
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, restaurant_id)
);

create table if not exists public.favorite_dishes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, dish_id)
);

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type public.payment_method_type not null,
  label text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  last4 char(4),
  brand text,
  expires_at text,
  phone_number text
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  status public.order_status not null default 'pending',
  subtotal_xaf bigint not null default 0,
  delivery_fee_xaf bigint not null default 0,
  service_fee_xaf bigint not null default 0,
  total_xaf bigint not null default 0,
  rating integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  delivery_address_id uuid references public.addresses(id) on delete set null,
  payment_method_id uuid references public.payment_methods(id) on delete set null,
  promo_code text,
  discount_xaf bigint not null default 0,
  rating_comment text,
  delivery_address_snapshot text
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  dish_id uuid not null references public.dishes(id) on delete restrict,
  dish_name_snapshot text not null,
  options_summary text,
  options jsonb,
  special_instructions text,
  unit_price_xaf_snapshot bigint not null default 0,
  qty integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.order_timeline_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_prefs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  order_updates boolean not null default true,
  promos boolean not null default false,
  app_news boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  is_read boolean not null default false,
  related_order_id uuid references public.orders(id) on delete set null,
  action_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  language text not null default 'fr',
  theme text not null default 'light',
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  amount_xaf bigint not null,
  type public.wallet_tx_type not null,
  created_at timestamptz not null default now(),
  related_order_id uuid references public.orders(id) on delete set null,
  related_user_id uuid references public.profiles(id) on delete set null
);

create or replace view public.wallet_balance as
select
  wt.user_id,
  coalesce(
    sum(
      case
        when wt.type in ('topup', 'transfer_in', 'request') then wt.amount_xaf
        else -wt.amount_xaf
      end
    ),
    0
  ) as balance_xaf,
  count(*) as transaction_count,
  max(wt.created_at) as last_transaction_at,
  'XAF'::text as currency
from public.wallet_transactions wt
group by wt.user_id;

create or replace function public.generate_slug(input text)
returns text
language sql
as $$
  select trim(both '-' from regexp_replace(lower(input), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.get_unread_notification_count(p_user_id uuid)
returns integer
language sql
as $$
  select count(*)::int from public.notifications
  where user_id = p_user_id and is_read = false;
$$;
