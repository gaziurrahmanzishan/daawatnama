-- Designs & prices editable from /admin/designs (2026-12-17).
-- The admin's categories (standard / premium / vip), category prices, per-design prices and hidden flags
-- are stored in site_settings under the key "catalog". The final price of every design is also copied to
-- public.design_prices, which the TrxID auto-match and the design-upgrade guard read.

create or replace function public.get_public_settings()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
  from site_settings where key in ('payment_methods', 'support', 'catalog');
$$;

create or replace function public.admin_set_catalog(p_value jsonb, p_prices jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  if jsonb_typeof(p_value) <> 'object' or jsonb_typeof(p_prices) <> 'object' then raise exception 'bad_value'; end if;
  insert into site_settings(key, value, updated_at) values ('catalog', p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into design_prices(design, price)
  select key, least(greatest(value::int, 0), 1000000) from jsonb_each_text(p_prices) where value ~ '^\d+$'
  on conflict (design) do update set price = excluded.price;
end; $$;

revoke execute on function public.admin_set_catalog(jsonb, jsonb) from public, anon;
grant execute on function public.admin_set_catalog(jsonb, jsonb) to authenticated;
grant execute on function public.get_public_settings() to anon, authenticated;

-- RSVP: let guests bring up to 10 people by default (was 2 per personal link, 4 per invitation).
alter table public.guests alter column max_headcount set default 10;
update public.invitations set data = jsonb_set(data, '{rsvp,maxHeadcount}', '10')
where (data->'rsvp'->>'maxHeadcount') = '4';
