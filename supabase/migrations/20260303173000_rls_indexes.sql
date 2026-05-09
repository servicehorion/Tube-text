-- RLS policies and performance indexes

-- Enable RLS
alter table if exists public.profiles enable row level security;
alter table if exists public.addresses enable row level security;
alter table if exists public.cart_items enable row level security;
alter table if exists public.favorite_restaurants enable row level security;
alter table if exists public.favorite_dishes enable row level security;
alter table if exists public.payment_methods enable row level security;
alter table if exists public.orders enable row level security;
alter table if exists public.order_items enable row level security;
alter table if exists public.order_timeline_events enable row level security;
alter table if exists public.notification_prefs enable row level security;
alter table if exists public.notifications enable row level security;
alter table if exists public.user_settings enable row level security;
alter table if exists public.wallet_transactions enable row level security;

-- Public read for catalog
alter table if exists public.restaurants enable row level security;
alter table if exists public.dishes enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
using (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
with check (id = auth.uid());

-- Addresses
drop policy if exists "addresses_select_own" on public.addresses;
create policy "addresses_select_own"
on public.addresses
for select
using (user_id = auth.uid());

drop policy if exists "addresses_modify_own" on public.addresses;
create policy "addresses_modify_own"
on public.addresses
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Cart
drop policy if exists "cart_items_select_own" on public.cart_items;
create policy "cart_items_select_own"
on public.cart_items
for select
using (user_id = auth.uid());

drop policy if exists "cart_items_modify_own" on public.cart_items;
create policy "cart_items_modify_own"
on public.cart_items
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Favorites
drop policy if exists "favorite_restaurants_select_own" on public.favorite_restaurants;
create policy "favorite_restaurants_select_own"
on public.favorite_restaurants
for select
using (user_id = auth.uid());

drop policy if exists "favorite_restaurants_modify_own" on public.favorite_restaurants;
create policy "favorite_restaurants_modify_own"
on public.favorite_restaurants
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "favorite_dishes_select_own" on public.favorite_dishes;
create policy "favorite_dishes_select_own"
on public.favorite_dishes
for select
using (user_id = auth.uid());

drop policy if exists "favorite_dishes_modify_own" on public.favorite_dishes;
create policy "favorite_dishes_modify_own"
on public.favorite_dishes
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Payments
drop policy if exists "payment_methods_select_own" on public.payment_methods;
create policy "payment_methods_select_own"
on public.payment_methods
for select
using (user_id = auth.uid());

drop policy if exists "payment_methods_modify_own" on public.payment_methods;
create policy "payment_methods_modify_own"
on public.payment_methods
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Orders
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own"
on public.orders
for select
using (user_id = auth.uid());

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own"
on public.orders
for insert
with check (user_id = auth.uid());

drop policy if exists "orders_update_own" on public.orders;
create policy "orders_update_own"
on public.orders
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Order items
drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own"
on public.order_items
for select
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
);

drop policy if exists "order_items_insert_own" on public.order_items;
create policy "order_items_insert_own"
on public.order_items
for insert
with check (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
);

drop policy if exists "order_items_update_own" on public.order_items;
create policy "order_items_update_own"
on public.order_items
for update
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and orders.user_id = auth.uid()
  )
);

-- Order timeline events (read-only for users)
drop policy if exists "order_timeline_select_own" on public.order_timeline_events;
create policy "order_timeline_select_own"
on public.order_timeline_events
for select
using (
  exists (
    select 1 from public.orders
    where orders.id = order_timeline_events.order_id
      and orders.user_id = auth.uid()
  )
);

-- Notifications
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own"
on public.notifications
for select
using (user_id = auth.uid());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own"
on public.notifications
for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Notification prefs
drop policy if exists "notification_prefs_select_own" on public.notification_prefs;
create policy "notification_prefs_select_own"
on public.notification_prefs
for select
using (user_id = auth.uid());

drop policy if exists "notification_prefs_modify_own" on public.notification_prefs;
create policy "notification_prefs_modify_own"
on public.notification_prefs
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- User settings
drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own"
on public.user_settings
for select
using (user_id = auth.uid());

drop policy if exists "user_settings_modify_own" on public.user_settings;
create policy "user_settings_modify_own"
on public.user_settings
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Wallet
drop policy if exists "wallet_transactions_select_own" on public.wallet_transactions;
create policy "wallet_transactions_select_own"
on public.wallet_transactions
for select
using (user_id = auth.uid());

drop policy if exists "wallet_transactions_insert_own" on public.wallet_transactions;
create policy "wallet_transactions_insert_own"
on public.wallet_transactions
for insert
with check (user_id = auth.uid());

-- Public catalog read
drop policy if exists "restaurants_select_public" on public.restaurants;
create policy "restaurants_select_public"
on public.restaurants
for select
using (true);

drop policy if exists "dishes_select_public" on public.dishes;
create policy "dishes_select_public"
on public.dishes
for select
using (true);

-- Owner write for restaurants/dishes
drop policy if exists "restaurants_owner_write" on public.restaurants;
create policy "restaurants_owner_write"
on public.restaurants
for all
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "dishes_owner_write" on public.dishes;
create policy "dishes_owner_write"
on public.dishes
for all
using (
  exists (
    select 1 from public.restaurants
    where restaurants.id = dishes.restaurant_id
      and restaurants.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.restaurants
    where restaurants.id = dishes.restaurant_id
      and restaurants.owner_id = auth.uid()
  )
);

-- Indexes for performance
create index if not exists addresses_user_id_idx on public.addresses(user_id);
create index if not exists cart_items_user_id_idx on public.cart_items(user_id);
create index if not exists cart_items_restaurant_id_idx on public.cart_items(restaurant_id);
create index if not exists cart_items_dish_id_idx on public.cart_items(dish_id);
create index if not exists favorite_restaurants_user_id_idx on public.favorite_restaurants(user_id);
create index if not exists favorite_dishes_user_id_idx on public.favorite_dishes(user_id);
create index if not exists payment_methods_user_id_idx on public.payment_methods(user_id);
create index if not exists orders_user_id_idx on public.orders(user_id);
create index if not exists orders_restaurant_id_idx on public.orders(restaurant_id);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists order_items_dish_id_idx on public.order_items(dish_id);
create index if not exists order_timeline_order_id_idx on public.order_timeline_events(order_id);
create index if not exists notifications_user_id_idx on public.notifications(user_id);
create index if not exists wallet_transactions_user_id_idx on public.wallet_transactions(user_id);
create index if not exists restaurants_slug_idx on public.restaurants(slug);
