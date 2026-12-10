-- TrxID auto-match: the admin pastes TrxIDs (or whole bKash SMS) they received; a customer's
-- pending order whose TrxID matches one of them, with enough money, is approved automatically.
-- Works whichever side is entered first.

create table if not exists public.design_prices (design text primary key, price int not null);
alter table public.design_prices enable row level security;
insert into public.design_prices(design, price) values
  ('genda', 690), ('rongdhonu', 690), ('kagoj', 690),
  ('nakshi', 1290), ('shapla', 1290),
  ('jamdani', 2190), ('noor', 2190)
on conflict (design) do update set price = excluded.price;

create table if not exists public.payment_receipts (
  id uuid primary key default gen_random_uuid(),
  trx_id text not null,
  amount int,
  sender text,
  raw text,
  matched_order uuid references public.orders(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists payment_receipts_trx_key on public.payment_receipts (upper(trx_id));
alter table public.payment_receipts enable row level security;

-- Why an order could not be auto-approved: amount_low | trx_used
alter table public.orders add column if not exists flag text;

-- Core matcher. p_order limits it to one order; returns the orders it approved.
create or replace function public.dn_match_orders(p_order uuid default null)
returns setof uuid language plpgsql security definer set search_path = public as $$
declare o record; r payment_receipts; v_expected int;
begin
  for o in
    select ord.*, i.design from orders ord join invitations i on i.id = ord.invitation_id
    where ord.status = 'pending' and coalesce(ord.trx_id, '') <> '' and (p_order is null or ord.id = p_order)
  loop
    -- The same TrxID already paid for another order: never approve twice.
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
    select greatest(o.amount, coalesce((select price from design_prices where design = o.design), 0)) into v_expected;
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

-- Customer: try to match the order they just submitted. Returns true if it was approved.
create or replace function public.match_my_order(p_order uuid)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from orders where id = p_order and owner_id = auth.uid()) then raise exception 'not_found'; end if;
  return exists (select 1 from dn_match_orders(p_order));
end; $$;
grant execute on function public.match_my_order(uuid) to authenticated;

-- Admin: add received payments [{trx, amount, sender, raw}] and match. Returns counts + approved orders.
create or replace function public.admin_add_receipts(p_items jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare it jsonb; v_added int := 0; v_dup int := 0; v_ids uuid[];
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  for it in select * from jsonb_array_elements(coalesce(p_items, '[]'::jsonb)) loop
    if coalesce(it->>'trx', '') = '' then continue; end if;
    insert into payment_receipts(trx_id, amount, sender, raw)
    values (upper(left(it->>'trx', 40)), nullif(it->>'amount', '')::numeric::int, left(it->>'sender', 20), left(it->>'raw', 500))
    on conflict do nothing;
    if found then v_added := v_added + 1; else v_dup := v_dup + 1; end if;
  end loop;
  select coalesce(array_agg(id), '{}') into v_ids from dn_match_orders(null) as id;
  return jsonb_build_object('added', v_added, 'duplicates', v_dup, 'approved', (
    select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'invitation_id', o.invitation_id, 'slug', i.slug, 'amount', o.amount, 'trx_id', o.trx_id, 'owner_email', u.email)), '[]'::jsonb)
    from orders o join invitations i on i.id = o.invitation_id join auth.users u on u.id = o.owner_id where o.id = any(v_ids)));
end; $$;
grant execute on function public.admin_add_receipts(jsonb) to authenticated;

create or replace function public.admin_receipts()
returns table(id uuid, trx_id text, amount int, sender text, matched_slug text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return query select r.id, r.trx_id, r.amount, r.sender, i.slug, r.created_at
    from payment_receipts r left join orders o on o.id = r.matched_order left join invitations i on i.id = o.invitation_id
    order by r.created_at desc limit 100;
end; $$;
grant execute on function public.admin_receipts() to authenticated;

create or replace function public.admin_delete_receipt(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  delete from payment_receipts where id = p_id and matched_order is null;
end; $$;
grant execute on function public.admin_delete_receipt(uuid) to authenticated;

-- admin_orders now also returns the flag.
drop function if exists public.admin_orders();
create function public.admin_orders()
returns table(id uuid, invitation_id uuid, slug text, design text, owner_email text, amount int, method text, trx_id text, sender text, status text, flag text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return query select o.id, o.invitation_id, i.slug, i.design, u.email::text, o.amount, o.method, o.trx_id, o.sender, o.status, o.flag, o.created_at
    from orders o join invitations i on i.id = o.invitation_id join auth.users u on u.id = o.owner_id
    order by o.created_at desc limit 300;
end; $$;
grant execute on function public.admin_orders() to authenticated;
