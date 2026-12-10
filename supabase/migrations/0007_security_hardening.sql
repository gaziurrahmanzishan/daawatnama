-- Security hardening (2026-12-10)
-- 1. Admin check uses the signed-in user's own confirmed email from auth.users, not a JWT claim.
-- 2. Anonymous visitors get no direct table access at all (guest pages only use the RPCs).
-- 3. Private tables (admins, app_secrets, site_settings, design_prices, payment_receipts) are closed to signed-in users too.
-- 4. Admin and owner-only functions can no longer be called anonymously.
-- 5. Owners can only insert the order columns they should set; status/flag/gateway id stay server-side.
-- 6. A paid invitation cannot be switched to a pricier design without paying the difference.
-- 7. Spam caps on wishes, RSVPs, opens and orders, enforced in the database so the public API key cannot bypass them.
-- 8. The media bucket accepts only images, audio and video (no SVG/HTML that could run scripts).

-- 1 ---------------------------------------------------------------------------------------------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from auth.users u join admins a on lower(a.email) = lower(u.email)
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

-- 2, 3 ------------------------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke truncate, references, trigger on all tables in schema public from authenticated;
revoke all on public.admins, public.app_secrets, public.site_settings, public.design_prices, public.payment_receipts from authenticated;
revoke insert, update, delete on public.views from authenticated;

-- 5 ---------------------------------------------------------------------------------------------
revoke insert, update, delete on public.orders from authenticated;
grant insert (invitation_id, amount, method, trx_id, sender) on public.orders to authenticated;

-- 4 ---------------------------------------------------------------------------------------------
revoke execute on function
  public.admin_add_receipts(jsonb), public.admin_delete_receipt(uuid), public.admin_orders(), public.admin_publish(uuid),
  public.admin_receipts(), public.admin_set_order(uuid, text), public.admin_set_setting(text, jsonb), public.admin_stats(),
  public.is_admin(), public.match_my_order(uuid), public.owns_invitation(uuid), public.guard_invitation()
  from public, anon;
grant execute on function
  public.admin_add_receipts(jsonb), public.admin_delete_receipt(uuid), public.admin_orders(), public.admin_publish(uuid),
  public.admin_receipts(), public.admin_set_order(uuid, text), public.admin_set_setting(text, jsonb), public.admin_stats(),
  public.is_admin(), public.match_my_order(uuid), public.owns_invitation(uuid)
  to authenticated;
-- New functions are not callable by everyone unless a migration grants it explicitly.
alter default privileges in schema public revoke execute on functions from public;

-- 6 ---------------------------------------------------------------------------------------------
create or replace function public.guard_invitation() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if current_setting('dn.bypass', true) = 'on' or auth.role() = 'service_role' or auth.uid() is null and current_user in ('postgres','supabase_admin') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.paid := false; new.plan := 'free'; new.status := 'draft'; new.published_at := null;
    return new;
  end if;
  if new.paid is distinct from old.paid or new.plan is distinct from old.plan or new.owner_id is distinct from old.owner_id then
    raise exception 'not_allowed';
  end if;
  if old.paid and old.plan = 'paid' and new.design is distinct from old.design
     and coalesce((select price from design_prices where design = new.design), 1000000)
       > coalesce((select price from design_prices where design = old.design), 0) then
    raise exception 'upgrade_required';
  end if;
  if new.status = 'published' and not new.paid then
    raise exception 'payment_required';
  end if;
  if new.status = 'published' and old.status <> 'published' then new.published_at := now(); end if;
  new.updated_at := now();
  return new;
end; $$;
revoke execute on function public.guard_invitation() from public, anon, authenticated;

-- 7 ---------------------------------------------------------------------------------------------
create or replace function public.dn_throttle() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if auth.role() = 'service_role' then return new; end if;
  if tg_table_name = 'wishes' then
    select count(*) into n from wishes where invitation_id = new.invitation_id and created_at > now() - interval '10 minutes';
    if n >= 60 then raise exception 'slow_down'; end if;
    select count(*) into n from wishes where invitation_id = new.invitation_id;
    if n >= 3000 then raise exception 'limit_reached'; end if;
  elsif tg_table_name = 'rsvps' then
    select count(*) into n from rsvps where invitation_id = new.invitation_id and created_at > now() - interval '10 minutes';
    if n >= 600 then raise exception 'slow_down'; end if;
    select count(*) into n from rsvps where invitation_id = new.invitation_id;
    if n >= 20000 then raise exception 'limit_reached'; end if;
  elsif tg_table_name = 'views' then
    select count(*) into n from views where invitation_id = new.invitation_id and created_at > now() - interval '1 minute';
    if n >= 300 then return null; end if; -- quietly stop counting a flood of fake opens
  elsif tg_table_name = 'orders' then
    if new.amount is null or new.amount < 0 or new.amount > 1000000 then raise exception 'bad_amount'; end if;
    select count(*) into n from orders where invitation_id = new.invitation_id and created_at > now() - interval '1 day';
    if n >= 8 then raise exception 'too_many_orders'; end if;
  end if;
  return new;
end; $$;
revoke execute on function public.dn_throttle() from public, anon, authenticated;

create index if not exists wishes_inv_created on public.wishes(invitation_id, created_at);
create index if not exists rsvps_inv_created on public.rsvps(invitation_id, created_at);
create index if not exists views_inv_created on public.views(invitation_id, created_at);
create index if not exists orders_inv_created on public.orders(invitation_id, created_at);

drop trigger if exists wishes_throttle on public.wishes;
create trigger wishes_throttle before insert on public.wishes for each row execute function public.dn_throttle();
drop trigger if exists rsvps_throttle on public.rsvps;
create trigger rsvps_throttle before insert on public.rsvps for each row execute function public.dn_throttle();
drop trigger if exists views_throttle on public.views;
create trigger views_throttle before insert on public.views for each row execute function public.dn_throttle();
drop trigger if exists orders_throttle on public.orders;
create trigger orders_throttle before insert on public.orders for each row execute function public.dn_throttle();

-- 8 ---------------------------------------------------------------------------------------------
update storage.buckets set allowed_mime_types = array[
  'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
  'audio/mpeg','audio/mp3','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/x-m4a','audio/webm',
  'video/mp4','video/webm'
] where id = 'media';
