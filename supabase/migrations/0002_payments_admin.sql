create table public.admins (email text primary key);
alter table public.admins enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from admins where email = (auth.jwt()->>'email'));
$$;
grant execute on function public.is_admin() to authenticated;

-- Owners cannot mark themselves paid; publishing requires payment.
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
  if new.paid is distinct from old.paid or new.plan is distinct from old.plan then
    raise exception 'not_allowed';
  end if;
  if new.status = 'published' and not new.paid then
    raise exception 'payment_required';
  end if;
  if new.status = 'published' and old.status <> 'published' then new.published_at := now(); end if;
  new.updated_at := now();
  return new;
end; $$;
create trigger invitations_guard before insert or update on public.invitations
for each row execute function public.guard_invitation();

create or replace function public.admin_orders()
returns table(id uuid, invitation_id uuid, slug text, design text, owner_email text, amount int, method text, trx_id text, sender text, status text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  return query select o.id, o.invitation_id, i.slug, i.design, u.email::text, o.amount, o.method, o.trx_id, o.sender, o.status, o.created_at
    from orders o join invitations i on i.id = o.invitation_id join auth.users u on u.id = o.owner_id
    order by o.created_at desc limit 300;
end; $$;

create or replace function public.admin_set_order(p_order uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare v orders;
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  if p_status not in ('paid','rejected','pending') then raise exception 'bad_status'; end if;
  update orders set status = p_status where id = p_order returning * into v;
  perform set_config('dn.bypass', 'on', true);
  if p_status = 'paid' then
    update invitations set paid = true, plan = 'paid', status = 'published', published_at = coalesce(published_at, now()) where id = v.invitation_id;
  end if;
  perform set_config('dn.bypass', 'off', true);
end; $$;
grant execute on function public.admin_orders(), public.admin_set_order(uuid, text) to authenticated;

create or replace function public.admin_publish(p_invitation uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin'; end if;
  perform set_config('dn.bypass', 'on', true);
  update invitations set paid = true, plan = 'comp', status = 'published', published_at = coalesce(published_at, now()) where id = p_invitation;
  perform set_config('dn.bypass', 'off', true);
end; $$;
grant execute on function public.admin_publish(uuid) to authenticated;

-- Add the platform owner's login email here to make them an admin:
-- insert into public.admins(email) values ('you@example.com');
