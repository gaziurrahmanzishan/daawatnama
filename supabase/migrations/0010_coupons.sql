-- Coupon codes (2026-12-17). The admin makes codes at /admin/coupons; a customer types one on the publish page.
-- A coupon takes a percent or a flat amount off the design's current price (public.design_prices, the offer price
-- when an offer is on). It can expire, have a use limit, and be limited to some designs.
-- The database decides the coupon price itself when an order is inserted, so a customer can't name their own price.

create table if not exists public.coupons (
  code text primary key check (code ~ '^[A-Z0-9_-]{3,24}$'),
  kind text not null default 'percent' check (kind in ('percent', 'flat')),
  value int not null check (value > 0 and value <= 1000000),
  active boolean not null default true,
  expires_at timestamptz,
  max_uses int check (max_uses is null or max_uses > 0),
  designs text[],            -- null or empty: every design
  note text,
  created_at timestamptz not null default now()
);
alter table public.coupons enable row level security;
revoke all on public.coupons from anon, authenticated;

alter table public.orders add column if not exists coupon text;
alter table public.orders add column if not exists coupon_price int;
grant insert (coupon) on public.orders to authenticated;

-- Price after the coupon, or null when the code can't be used for this design right now.
create or replace function public.dn_coupon_price(p_code text, p_design text, p_ignore_order uuid default null)
returns int language plpgsql stable security definer set search_path = public as $$
declare c coupons; v_price int; v_used int;
begin
  select * into c from coupons where code = upper(trim(coalesce(p_code, '')));
  if not found or not c.active then return null; end if;
  if c.expires_at is not null and c.expires_at < now() then return null; end if;
  if coalesce(array_length(c.designs, 1), 0) > 0 and not (p_design = any(c.designs)) then return null; end if;
  if c.max_uses is not null then
    select count(*) into v_used from orders where coupon = c.code and status <> 'rejected' and id is distinct from p_ignore_order;
    if v_used >= c.max_uses then return null; end if;
  end if;
  select price into v_price from design_prices where design = p_design;
  if v_price is null then return null; end if;
  if c.kind = 'percent' then return greatest(round(v_price * (100 - least(c.value, 100)) / 100.0)::int, 0); end if;
  return greatest(v_price - c.value, 0);
end; $$;
revoke all on function public.dn_coupon_price(text, text, uuid) from public, anon, authenticated;
grant execute on function public.dn_coupon_price(text, text, uuid) to service_role; -- bKash gateway callback

-- For the publish page: does this code work for this invitation, and what is the new price?
create or replace function public.check_coupon(p_code text, p_invitation uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_design text; v_price int; v_full int;
begin
  select design into v_design from invitations where id = p_invitation and owner_id = auth.uid();
  if v_design is null then return jsonb_build_object('ok', false); end if;
  v_price := dn_coupon_price(p_code, v_design);
  select price into v_full from design_prices where design = v_design;
  if v_price is null then return jsonb_build_object('ok', false); end if;
  return jsonb_build_object('ok', true, 'code', upper(trim(p_code)), 'price', v_price, 'full', v_full);
end; $$;
revoke all on function public.check_coupon(text, uuid) from public, anon;
grant execute on function public.check_coupon(text, uuid) to authenticated;

-- On every new order: a coupon must be valid, and the database fills in the price it gives.
create or replace function public.dn_order_coupon() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_design text;
begin
  new.coupon_price := null;
  if coalesce(trim(new.coupon), '') = '' then new.coupon := null; return new; end if;
  new.coupon := upper(trim(new.coupon));
  select design into v_design from invitations where id = new.invitation_id;
  new.coupon_price := dn_coupon_price(new.coupon, v_design);
  if new.coupon_price is null then raise exception 'bad_coupon'; end if;
  return new;
end; $$;
revoke execute on function public.dn_order_coupon() from public, anon, authenticated;
drop trigger if exists orders_coupon on public.orders;
create trigger orders_coupon before insert on public.orders for each row execute function public.dn_order_coupon();

-- TrxID auto-match: an order with a coupon needs at least the coupon price, others the design price.
create or replace function public.dn_match_orders(p_order uuid default null)
returns setof uuid language plpgsql security definer set search_path = public as $$
declare o record; r payment_receipts; v_expected int;
begin
  for o in
    select ord.*, i.design from orders ord join invitations i on i.id = ord.invitation_id
    where ord.status = 'pending' and coalesce(ord.trx_id, '') <> '' and (p_order is null or ord.id = p_order)
  loop
    if exists (select 1 from orders x where x.id <> o.id and x.status = 'paid' and upper(x.trx_id) = upper(o.trx_id)) then
      update orders set flag = 'trx_used' where id = o.id;
      continue;
    end if;
    select * into r from payment_receipts where upper(trx_id) = upper(o.trx_id);
    if not found then continue; end if;
    if r.matched_order is not null and r.matched_order <> o.id then
      update orders set flag = 'trx_used' where id = o.id;
      continue;
    end if;
    v_expected := greatest(o.amount, coalesce(o.coupon_price, (select price from design_prices where design = o.design), 0));
    if r.amount is not null and r.amount < v_expected then
      update orders set flag = 'amount_low' where id = o.id;
      continue;
    end if;
    update orders set status = 'paid', flag = null where id = o.id;
    update payment_receipts set matched_order = o.id where id = r.id;
    perform set_config('dn.bypass', 'on', true);
    update invitations set paid = true, plan = 'paid', status = 'published', published_at = coalesce(published_at, now()) where id = o.invitation_id;
    perform set_config('dn.bypass', 'off', true);
    return next o.id;
  end loop;
end; $$;
revoke all on function public.dn_match_orders(uuid) from public, anon, authenticated;

-- Admin: orders list now also returns the coupon.
drop function if exists public.admin_orders();
create function public.admin_orders()
returns table(id uuid, invitation_id uuid, slug text, design text, owner_email text, amount int, method text, trx_id text, sender text, status text, flag text, coupon text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return query select o.id, o.invitation_id, i.slug, i.design, u.email::text, o.amount, o.method, o.trx_id, o.sender, o.status, o.flag, o.coupon, o.created_at
    from orders o join invitations i on i.id = o.invitation_id join auth.users u on u.id = o.owner_id
    order by o.created_at desc limit 300;
end; $$;
revoke all on function public.admin_orders() from public, anon;
grant execute on function public.admin_orders() to authenticated;

-- Admin: list, save and delete coupons.
create or replace function public.admin_coupons()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return coalesce((
    select jsonb_agg(to_jsonb(c) || jsonb_build_object(
      'used', (select count(*) from orders o where o.coupon = c.code and o.status = 'paid'),
      'pending', (select count(*) from orders o where o.coupon = c.code and o.status = 'pending')) order by c.created_at desc)
    from coupons c), '[]'::jsonb);
end; $$;
revoke all on function public.admin_coupons() from public, anon;
grant execute on function public.admin_coupons() to authenticated;

create or replace function public.admin_save_coupon(p jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  insert into coupons(code, kind, value, active, expires_at, max_uses, designs, note)
  values (upper(trim(p->>'code')), coalesce(p->>'kind', 'percent'), (p->>'value')::int, coalesce((p->>'active')::boolean, true),
          nullif(p->>'expires_at', '')::timestamptz, nullif(p->>'max_uses', '')::int,
          case when jsonb_typeof(p->'designs') = 'array' then array(select jsonb_array_elements_text(p->'designs')) end,
          left(p->>'note', 140))
  on conflict (code) do update set kind = excluded.kind, value = excluded.value, active = excluded.active,
    expires_at = excluded.expires_at, max_uses = excluded.max_uses, designs = excluded.designs, note = excluded.note;
end; $$;
revoke all on function public.admin_save_coupon(jsonb) from public, anon;
grant execute on function public.admin_save_coupon(jsonb) to authenticated;

create or replace function public.admin_set_coupons(p_codes text[], p_op text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  if p_op = 'delete' then delete from coupons where code = any(p_codes);
  elsif p_op = 'on' then update coupons set active = true where code = any(p_codes);
  elsif p_op = 'off' then update coupons set active = false where code = any(p_codes);
  end if;
end; $$;
revoke all on function public.admin_set_coupons(text[], text) from public, anon;
grant execute on function public.admin_set_coupons(text[], text) to authenticated;
