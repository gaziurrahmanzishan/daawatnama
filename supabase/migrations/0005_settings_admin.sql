-- Site settings editable from /admin (payment methods, WhatsApp support), admin stats,
-- and bKash gateway bookkeeping on orders.

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
-- No direct table access: reads go through get_public_settings, writes through admin_set_setting.

create or replace function public.get_public_settings()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
  from site_settings where key in ('payment_methods', 'support');
$$;
grant execute on function public.get_public_settings() to anon, authenticated;

create or replace function public.admin_set_setting(p_key text, p_value jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  if p_key not in ('payment_methods', 'support') then raise exception 'bad_key'; end if;
  insert into site_settings(key, value, updated_at) values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end; $$;
grant execute on function public.admin_set_setting(text, jsonb) to authenticated;

create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return jsonb_build_object(
    'orders_pending', (select count(*) from orders where status = 'pending'),
    'orders_paid', (select count(*) from orders where status = 'paid'),
    'orders_rejected', (select count(*) from orders where status = 'rejected'),
    'orders_today', (select count(*) from orders where created_at >= date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'),
    'revenue_paid', (select coalesce(sum(amount), 0) from orders where status = 'paid'),
    'revenue_month', (select coalesce(sum(amount), 0) from orders where status = 'paid' and created_at >= date_trunc('month', now())),
    'invitations', (select count(*) from invitations),
    'published', (select count(*) from invitations where status = 'published'),
    'users', (select count(*) from auth.users)
  );
end; $$;
grant execute on function public.admin_stats() to authenticated;

-- bKash gateway: remember the gateway's payment id so a payment is never counted twice.
alter table public.orders add column if not exists gateway_payment_id text;
create unique index if not exists orders_gateway_payment_id_key on public.orders(gateway_payment_id) where gateway_payment_id is not null;
