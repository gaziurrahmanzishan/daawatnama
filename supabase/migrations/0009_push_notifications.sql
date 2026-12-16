-- Browser push notifications for invitation owners (2026-12-17).
-- The owner taps "turn on notifications" in the dashboard; the browser's subscription is saved here.
-- When a guest sends an RSVP or a wish, the server looks up the owner's subscriptions (with the same
-- private secret as notify_info) and sends a push to each.

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 or length(p_p256dh) > 200 or length(p_auth) > 100 then raise exception 'bad_subscription'; end if;
  if (select count(*) from push_subscriptions where owner_id = auth.uid()) >= 20 then
    delete from push_subscriptions where endpoint = (select endpoint from push_subscriptions where owner_id = auth.uid() order by created_at limit 1);
  end if;
  insert into push_subscriptions(endpoint, owner_id, p256dh, auth) values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set owner_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
end; $$;

create or replace function public.delete_push_subscription(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint and owner_id = auth.uid();
$$;

create or replace function public.push_targets(p_invitation uuid, p_secret text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if p_secret is null or not exists (select 1 from app_secrets where name = 'email_hook' and value = p_secret) then
    raise exception 'forbidden';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'keys', jsonb_build_object('p256dh', s.p256dh, 'auth', s.auth)))
    from push_subscriptions s join invitations i on i.owner_id = s.owner_id where i.id = p_invitation), '[]'::jsonb);
end; $$;

create or replace function public.push_forget(p_endpoint text, p_secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_secret is null or not exists (select 1 from app_secrets where name = 'email_hook' and value = p_secret) then
    raise exception 'forbidden';
  end if;
  delete from push_subscriptions where endpoint = p_endpoint;
end; $$;

revoke execute on function public.save_push_subscription(text, text, text), public.delete_push_subscription(text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text), public.delete_push_subscription(text) to authenticated;
grant execute on function public.push_targets(uuid, text), public.push_forget(text, text) to anon, authenticated;
